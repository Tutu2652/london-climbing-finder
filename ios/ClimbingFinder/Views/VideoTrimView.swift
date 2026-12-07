import AVKit
import Photos
import SwiftUI

/// Photos supplies the original when we can reconstruct our edit, or the current
/// rendered movie when another editor's adjustments need to be preserved.
struct VideoTrimEdit {
    struct Bounds: Codable {
        var start: Double
        var end: Double
        let basedOnOriginal: Bool

        static let identifier = "io.github.tutu2652.climbingfinder.video-trim"

        static func read(_ data: PHAdjustmentData?) -> Self? {
            guard let data, data.formatIdentifier == identifier, data.formatVersion == "1",
                  let bounds = try? JSONDecoder().decode(Self.self, from: data.data),
                  bounds.start.isFinite, bounds.end.isFinite, bounds.start >= 0, bounds.end > bounds.start
            else { return nil }
            return bounds
        }
    }

    let asset: PHAsset
    let input: PHContentEditingInput
    let movie: AVAsset
    let duration: Double
    let bounds: Bounds

    enum EditError: LocalizedError {
        case unavailable, changed, export
        var errorDescription: String? {
            switch self {
            case .unavailable: "This video isn’t available for editing. Check Photos access and your iCloud connection."
            case .changed: "The video changed in Photos. Close the editor and reopen it to use the latest version."
            case .export: "Couldn’t save this trim. Check available storage and try again."
            }
        }
    }

    static func open(_ id: String) async throws -> Self {
        guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject,
              asset.mediaType == .video, asset.canPerform(.content) else { throw EditError.unavailable }
        let options = PHContentEditingInputRequestOptions()
        options.isNetworkAccessAllowed = true
        options.canHandleAdjustmentData = { Bounds.read($0)?.basedOnOriginal == true }
        let input: PHContentEditingInput = try await withCheckedThrowingContinuation { continuation in
            asset.requestContentEditingInput(with: options) { input, info in
                if let input { continuation.resume(returning: input) }
                else { continuation.resume(throwing: info[PHContentEditingInputErrorKey] as? Error ?? EditError.unavailable) }
            }
        }
        try Task.checkCancellation()
        guard let movie = input.audiovisualAsset else { throw EditError.unavailable }
        let duration = try await movie.load(.duration).seconds
        guard duration.isFinite, duration > 0 else { throw EditError.unavailable }
        let prior = Bounds.read(input.adjustmentData)
        let bounds = prior.flatMap { $0.basedOnOriginal && $0.start < duration ? $0 : nil }
            ?? Bounds(start: 0, end: duration, basedOnOriginal: !asset.hasAdjustments)
        return Self(asset: asset, input: input, movie: movie, duration: duration,
                    bounds: Bounds(start: bounds.start, end: min(bounds.end, duration), basedOnOriginal: bounds.basedOnOriginal))
    }

    private func currentAsset() throws -> PHAsset {
        guard let current = PHAsset.fetchAssets(withLocalIdentifiers: [asset.localIdentifier], options: nil).firstObject,
              current.canPerform(.content) else { throw EditError.unavailable }
        guard current.modificationDate == asset.modificationDate else { throw EditError.changed }
        return current
    }

    func save(start: Double, end: Double) async throws {
        guard start >= 0, end <= duration, end > start else { throw EditError.export }
        let output = PHContentEditingOutput(contentEditingInput: input)
        let selection = Bounds(start: start, end: end, basedOnOriginal: bounds.basedOnOriginal)
        output.adjustmentData = PHAdjustmentData(formatIdentifier: Bounds.identifier, formatVersion: "1",
                                                 data: try JSONEncoder().encode(selection))
        guard let exporter = AVAssetExportSession(asset: movie, presetName: AVAssetExportPresetPassthrough),
              exporter.supportedFileTypes.contains(.mov) else { throw EditError.export }
        exporter.outputURL = output.renderedContentURL
        exporter.outputFileType = .mov
        exporter.timeRange = CMTimeRange(start: CMTime(seconds: start, preferredTimescale: 60000),
                                         end: CMTime(seconds: end, preferredTimescale: 60000))
        await exporter.export()
        guard exporter.status == .completed else { throw exporter.error ?? EditError.export }
        let current = try currentAsset()
        try await PHPhotoLibrary.shared().performChanges {
            PHAssetChangeRequest(for: current).contentEditingOutput = output
        }
    }

    func revert() async throws {
        let current = try currentAsset()
        try await PHPhotoLibrary.shared().performChanges {
            PHAssetChangeRequest(for: current).revertAssetContentToOriginal()
        }
    }
}

@MainActor
struct VideoTrimButton: View {
    let assetID: String
    let player: AVPlayer?
    let saved: () -> Void
    @State private var editing = false

    var body: some View {
        Button {
            player?.pause()
            editing = true
        } label: { Label("Trim video", systemImage: "scissors") }
            .sheet(isPresented: $editing) { VideoTrimView(assetID: assetID, saved: saved) }
    }
}

@MainActor
private struct VideoTrimView: View {
    @Environment(\.dismiss) private var dismiss
    let assetID: String
    let saved: () -> Void
    @State private var edit: VideoTrimEdit?
    @State private var media = LinkedMediaLoader()
    @State private var start = 0.0
    @State private var end = 0.0
    @State private var saving = false
    @State private var confirmingRevert = false
    @State private var error: String?

    var body: some View {
        NavigationStack {
            Form {
                if let edit {
                    if let player = media.player {
                        VideoPlayer(player: player).frame(minHeight: 220)
                    }
                    Section {
                        endpoint("Start", value: $start, bounds: 0...max(0, end - min(0.1, edit.duration)))
                        endpoint("End", value: $end, bounds: min(edit.duration, start + min(0.1, edit.duration))...edit.duration)
                        Button("Play selection", systemImage: "play") {
                            guard let player = media.player else { return }
                            player.currentItem?.forwardPlaybackEndTime = time(end)
                            player.seek(to: time(start), toleranceBefore: .zero, toleranceAfter: .zero)
                            player.play()
                        }
                    } footer: {
                        Text("Saving changes this video in Photos and every climb linked to it.")
                    }
                    if edit.asset.hasAdjustments {
                        Button("Revert to original", role: .destructive) { confirmingRevert = true }
                    }
                } else if error == nil {
                    ProgressView("Loading video from Photos…")
                }
                if saving { ProgressView("Updating Photos…") }
                if let error { Text(error).foregroundStyle(.secondary) }
            }
            .disabled(saving)
            .navigationTitle("Trim video")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() }.disabled(saving) }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save to Photos") { commit(revert: false) }
                        .disabled(saving || edit == nil || (start == edit?.bounds.start && end == edit?.bounds.end))
                }
            }
            .confirmationDialog("Revert this video in Photos?", isPresented: $confirmingRevert) {
                Button("Revert to original", role: .destructive) { commit(revert: true) }
            } message: { Text("This restores the original recording and removes all Photos edits, including earlier crops, filters and trims.") }
        }
        .interactiveDismissDisabled(saving)
        .task(id: assetID) {
            do {
                let loaded = try await VideoTrimEdit.open(assetID)
                try Task.checkCancellation()
                start = loaded.bounds.start
                end = loaded.bounds.end
                edit = loaded
                media.preview(AVPlayerItem(asset: loaded.movie))
                _ = await media.player?.seek(to: time(start), toleranceBefore: .zero, toleranceAfter: .zero)
            } catch {
                if !Task.isCancelled { self.error = error.localizedDescription }
            }
        }
        .onDisappear { media.stop() }
    }

    private func time(_ seconds: Double) -> CMTime { CMTime(seconds: seconds, preferredTimescale: 60000) }

    private func endpoint(_ label: String, value: Binding<Double>, bounds: ClosedRange<Double>) -> some View {
        VStack(alignment: .leading) {
            LabeledContent(label, value: Duration.seconds(value.wrappedValue).formatted(.time(pattern: .minuteSecond(padMinuteToLength: 1, fractionalSecondsLength: 1))))
            if bounds.lowerBound < bounds.upperBound {
                Slider(value: Binding(get: { value.wrappedValue }, set: { seconds in
                    value.wrappedValue = seconds
                    media.player?.pause()
                    media.player?.currentItem?.forwardPlaybackEndTime = .invalid
                    media.player?.seek(to: time(seconds), toleranceBefore: .zero, toleranceAfter: .zero)
                }), in: bounds)
                .accessibilityLabel(label)
            }
        }
    }

    private func commit(revert: Bool) {
        guard let edit, !saving else { return }
        saving = true
        error = nil
        media.player?.pause()
        Task {
            do {
                if revert { try await edit.revert() } else { try await edit.save(start: start, end: end) }
                saved()
                dismiss()
            } catch {
                self.error = error.localizedDescription
                saving = false
            }
        }
    }
}
