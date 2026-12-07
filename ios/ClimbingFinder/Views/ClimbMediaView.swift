import SwiftUI
import SwiftData
import Photos
import PhotosUI
import AVKit

struct AttemptCountField: View {
    @Binding var count: Int?

    var body: some View {
        LabeledContent("Attempts") {
            TextField("Optional", text: Binding(
                get: { count.map { String($0) } ?? "" },
                set: { text in
                    if text.isEmpty { count = nil }
                    else if let value = Int32(text), value > 0 { count = Int(value) }
                }
            ))
            .keyboardType(.numberPad)
            .multilineTextAlignment(.trailing)
            .accessibilityLabel("Attempts (optional)")
        }
    }
}

@MainActor
struct ClimbMediaRow: View {
    @Environment(AppModel.self) private var model
    let climb: Climb
    var body: some View {
        // One line: outcome icon, colour dot and the grade that counts, outcome, media, time.
        HStack(spacing: 8) {
            Image(systemName: climb.result.icon)
                .foregroundStyle(climb.result == .flash ? Color.amber : climb.result == .send ? Color.brand : .secondary)
                .frame(width: 22)
            ClimbGradeLabel(climb: climb)
            VStack(alignment: .leading) {
                Text(climb.result.title)
                if let count = climb.attemptCount {
                    Text("\(count) \(count == 1 ? "attempt" : "attempts")").font(.caption)
                }
            }
            .foregroundStyle(.secondary)
            if climb.isComp { Pill(text: "Comp", color: .amber) }
            Spacer(minLength: 8)
            if climb.routePhotoAssetID != nil {
                Image(systemName: "photo").foregroundStyle(.secondary).accessibilityLabel("Route photo linked")
            }
            if climb.videoAssetID != nil {
                Image(systemName: "video").foregroundStyle(.secondary).accessibilityLabel("Video linked")
            }
            Text(climb.loggedAt.formatted(.dateTime.hour().minute(), in: model.timeZone(climb.session?.gymID ?? "")))
                .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
        }
        .lineLimit(1)
    }
}

/// A colour dot (for colour climbs) and the grade that counts: "● V1–V3", "● V2 felt" or "V4".
struct ClimbGradeLabel: View {
    let climb: Climb
    var font: Font = .body

    var body: some View {
        HStack(spacing: 6) {
            if let colour = climb.colour { ColourSwatch(name: colour, size: 14) }
            if !climb.listGrade.isEmpty {
                Text(climb.listGrade).font(font.weight(.semibold).monospacedDigit())
            }
            if climb.listGradeIsFelt {
                Text("felt").font(.caption).foregroundStyle(.secondary)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([climb.colour, climb.listGrade, climb.listGradeIsFelt ? "felt" : nil]
            .compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " "))
    }
}

@MainActor
struct ClimbMediaView: View {
    @Environment(AppModel.self) private var model
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Bindable var climb: Climb
    /// Opened by tapping a video in Highlights: play it full screen, muted, straight away.
    var playVideo = false
    /// The Highlights videos to swipe between in full screen, and how to show another one's climb.
    var videos: [Climb] = []
    var showClimb: ((Climb) -> Void)?
    @State private var playedVideo = false
    @State private var photoMedia = LinkedMediaLoader()
    @State private var videoMedia = LinkedMediaLoader()
    @State private var fullScreen: LinkedMediaKind?
    @State private var photoLink = MediaLinkState()
    @State private var videoLink = MediaLinkState()

    private var zone: TimeZone { model.timeZone(climb.session?.gymID ?? "") }

    /// Boulders and ropes only matter where the gym has ropes, or the climb is already a rope.
    private var showsDiscipline: Bool {
        climb.gymGrade == nil && (climb.discipline == .rope || climb.session.flatMap { model.gym($0.gymID) }?.type.contains("ropes") == true)
    }

    /// The gym's colours, with this climb's own colour (as logged) in place of the chart's
    /// if the chart has changed since, so picking it again changes nothing.
    private var colourChoices: [ColourGrade] {
        let chart = climb.session.map { model.colourScale($0.gymID) } ?? []
        guard let mine = climb.colourGrade else { return chart }
        return chart.contains { $0.name == mine.name } ? chart.map { $0.name == mine.name ? mine : $0 } : chart + [mine]
    }

    var body: some View {
        List {
            Section {
                Picker("Outcome", selection: $climb.resultRaw) {
                    ForEach(ClimbResult.allCases) { Label($0.title, systemImage: $0.icon).tag($0.rawValue) }
                }
                .pickerStyle(.segmented)
                .onChange(of: climb.resultRaw) { if climb.result != .send { climb.attemptCount = nil } }
                if climb.result == .send { AttemptCountField(count: $climb.attemptCount) }
                LabeledContent(climb.videoAssetID == nil ? "Logged" : "Filmed",
                               value: climb.loggedAt.formatted(.dateTime.day().month().year().hour().minute(), in: zone))
                if showsDiscipline {
                    Picker("Discipline", selection: Binding(get: { climb.discipline }, set: { climb.setDiscipline($0) })) {
                        ForEach(Discipline.allCases) { Text($0.title).tag($0) }
                    }
                }
                if climb.gymGrade == nil && climb.discipline == .boulder && !colourChoices.isEmpty {
                    Picker("Colour", selection: Binding(get: { climb.colourGrade }, set: { climb.setColour($0) })) {
                        Text("None (V grade)").tag(ColourGrade?.none)
                        ForEach(colourChoices) { c in
                            Label { Text(c.name) } icon: { ColourSwatch(name: c.name) }.tag(ColourGrade?.some(c))
                        }
                    }
                }
                if let c = climb.colourGrade {
                    LabeledContent("Range", value: c.hasRange ? c.range : "No V grade")
                    Picker("Felt grade", selection: $climb.feltGrade) {
                        Text("Not set").tag(Int?.none)
                        ForEach(climb.discipline.grades.indices, id: \.self) { Text(climb.discipline.grades[$0]).tag(Int?.some($0)) }
                    }
                } else if let loggedGrade = climb.gymGrade {
                    SwitchRow(isOn: $climb.isComp) { Text("Comp route") }
                    let grades = climb.session.map { model.alternateGrades($0.gymID, climb.discipline) } ?? []
                    let choices = grades.contains(loggedGrade) ? grades : [loggedGrade] + grades
                    Picker("Grade", selection: $climb.gymGrade) {
                        ForEach(choices, id: \.self) { Text($0).tag(String?.some($0)) }
                    }
                } else {
                    SwitchRow(isOn: $climb.isComp) { Text("Comp route") }
                        .disabled(climb.isComp && !climb.isGraded)
                    Picker(climb.isComp ? "Felt grade" : "Grade", selection: $climb.grade) {
                        if climb.isComp { Text("No grade").tag(Climb.ungraded) }
                        ForEach(climb.discipline.grades.indices, id: \.self) { Text(climb.discipline.grades[$0]).tag($0) }
                    }
                    // Logged by V grade at a gym with its own numbers (Castle's 1–8): switch it over.
                    let own = climb.session.map { model.alternateGrades($0.gymID, climb.discipline) } ?? []
                    if !own.isEmpty {
                        Picker("Gym grade", selection: Binding(get: { climb.gymGrade }, set: { label in
                            guard let label else { return }
                            climb.gymGrade = label
                            climb.grade = Climb.ungraded
                        })) {
                            Text("Not set").tag(String?.none)
                            ForEach(own, id: \.self) { Text($0).tag(String?.some($0)) }
                        }
                    }
                }
            } footer: {
                if let c = climb.colourGrade {
                    if c.low != nil {
                        Text(climb.feltGrade != nil
                             ? "Stats count this climb as \(climb.gradeLabel), the grade you said it felt."
                             : "Stats count this climb as \(climb.gradeLabel), the bottom of the range. Set a felt grade if it felt different.")
                    } else {
                        Text(climb.isGraded
                             ? "This gym's colours have no V grades. Stats count this climb as \(climb.gradeLabel), the grade you said it felt."
                             : "This gym's colours have no V grades, so this climb counts as a send but not in grade stats. Set a felt grade to count it.")
                    }
                } else if climb.isComp && !climb.isGraded {
                    Text("Add a grade to count this climb in grade stats, or to untag it as comp.")
                }
            }
            LinkedMediaSection(assetID: $climb.routePhotoAssetID, kind: .photo, media: photoMedia, link: photoLink) {
                fullScreen = .photo
            }
            LinkedMediaSection(assetID: $climb.videoAssetID, kind: .video, media: videoMedia, link: videoLink,
                               linked: { asset in
                                   // Log the climb at the time the video was filmed.
                                   if let date = asset.creationDate { climb.session?.place(climb, filmedAt: date) }
                                   try? context.save()
                               }) {
                fullScreen = .video
            }
            Section {
                Text("Only links are saved here. Originals stay in Photos. iCloud items may download for viewing. If you delete an original or remove Photos access, its link becomes unavailable. Links may need replacing after moving to another phone.")
                    .font(.footnote).foregroundStyle(.secondary)
            }
        }
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button("Delete climb", systemImage: "trash", role: .destructive) {
                    context.delete(climb)
                    dismiss()
                }
            }
        }
        .navigationTitle(climb.label + " · " + climb.result.title)
        .inlineTitle()
        .background(MediaPickerHost(link: photoLink, kind: .photo))
        .background(MediaPickerHost(link: videoLink, kind: .video))
        // Present from the stable screen, not a lazily managed List section.
        .fullScreenCover(item: $fullScreen, onDismiss: {
            photoMedia.player?.pause()
            videoMedia.player?.pause()
        }) { kind in
            let media = kind == .photo ? photoMedia : videoMedia
            let paging = kind == .video
            FullScreenClimbMedia(media: media, title: kind.title, subtitle: paging ? videoPosition : nil,
                                 posterID: paging ? climb.videoAssetID : nil,
                                 previous: paging ? swipeTarget(-1) : nil,
                                 next: paging ? swipeTarget(1) : nil) {
                media.load(kind == .photo ? climb.routePhotoAssetID : climb.videoAssetID, kind: kind)
            }
        }
        .task {
            guard playVideo, !playedVideo, climb.videoAssetID != nil else { return }
            playedVideo = true
            videoMedia.playVideo(climb.videoAssetID, muted: true)
            fullScreen = .video
        }
        .onChange(of: climb.persistentModelID) {
            // Swiped to another climb's video: this screen now shows that climb.
            photoLink.message = nil
            videoLink.message = nil
            photoMedia.load(climb.routePhotoAssetID, kind: .photo)
        }
        .onDisappear {
            // Covering this screen must not tear down the viewer's media.
            if fullScreen == nil && !videoMedia.inSystemFullScreen && !photoLink.picking && !videoLink.picking && !photoLink.managingAccess && !videoLink.managingAccess {
                photoMedia.stop()
                videoMedia.stop()
            }
        }
    }
}

extension ClimbMediaView {
    /// The swipeable videos, minus any deleted or unlinked since Highlights was opened.
    private var swipeableVideos: [Climb] {
        videos.filter { $0.modelContext != nil && !$0.isDeleted && $0.videoAssetID != nil }
    }

    private func videoNeighbour(_ step: Int) -> Climb? {
        let list = swipeableVideos
        guard let i = list.firstIndex(where: { $0.persistentModelID == climb.persistentModelID }),
              list.indices.contains(i + step) else { return nil }
        return list[i + step]
    }

    private func swipeTarget(_ step: Int) -> SwipeTarget? {
        guard let other = videoNeighbour(step), let id = other.videoAssetID else { return nil }
        return SwipeTarget(assetID: id) { showVideo(of: other) }
    }

    /// For example "V2 · Mile End · 2 of 5", while there are others to swipe to.
    private var videoPosition: String? {
        let list = swipeableVideos
        guard list.count > 1, let i = list.firstIndex(where: { $0.persistentModelID == climb.persistentModelID })
        else { return nil }
        let gym = climb.session.flatMap { model.gym($0.gymID) }?.shortName
        return [climb.label, gym, "\(i + 1) of \(list.count)"].compactMap { $0 }.joined(separator: " · ")
    }

    /// Plays the other climb's video, with sound if this one had it, and shows that climb underneath.
    private func showVideo(of other: Climb) {
        videoMedia.playVideo(other.videoAssetID, muted: videoMedia.videoMuted)
        showClimb?(other)
    }
}

private enum LinkedMediaKind: Identifiable {
    var id: Self { self }
    case photo, video
    var title: String { self == .photo ? "Route photo" : "Climb video" }
    var filter: PHPickerFilter { self == .photo ? .images : .videos }
    var mediaType: PHAssetMediaType { self == .photo ? .image : .video }
}

@MainActor
@Observable
private final class MediaLinkState {
    var selection: PhotosPickerItem?
    var picking = false
    var managingAccess = false
    var message: String?
    var pendingID: String?
    var authorization = PHPhotoLibrary.authorizationStatus(for: .readWrite)
    var accessRevision = 0
    var libraryRevision = 0
    @ObservationIgnored private var watcher: LibraryWatcher?

    /// iOS's own "Select More Photos…" prompt changes the allowed items without
    /// backgrounding the app, so watch the library to retry a pending link.
    func watchLibrary() {
        guard watcher == nil else { return }
        watcher = LibraryWatcher { [weak self] in self?.libraryRevision += 1 }
    }
}

final class LibraryWatcher: NSObject, PHPhotoLibraryChangeObserver {
    private let changed: @MainActor () -> Void
    init(changed: @escaping @MainActor () -> Void) {
        self.changed = changed
        super.init()
        PHPhotoLibrary.shared().register(self)
    }
    deinit { PHPhotoLibrary.shared().unregisterChangeObserver(self) }
    func photoLibraryDidChange(_ changeInstance: PHChange) {
        Task { @MainActor in changed() }
    }
}

/// Stable presentation host outside the lazy List rows.
@MainActor
private struct MediaPickerHost: View {
    @Bindable var link: MediaLinkState
    let kind: LinkedMediaKind
    var body: some View {
        Color.clear.frame(width: 0, height: 0)
            .photosPicker(isPresented: $link.picking, selection: $link.selection,
                          matching: kind.filter, photoLibrary: .shared())
            .sheet(isPresented: $link.managingAccess, onDismiss: { link.accessRevision += 1 }) {
                LimitedPhotosAccessPicker { link.managingAccess = false }
            }
    }
}

@MainActor
private struct LinkedMediaSection: View {
    @Environment(\.modelContext) private var context
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.openURL) private var openURL
    @Binding var assetID: String?
    let kind: LinkedMediaKind
    let media: LinkedMediaLoader
    @Bindable var link: MediaLinkState
    /// Called once an item from Photos is linked.
    var linked: ((PHAsset) -> Void)? = nil
    let showFullScreen: () -> Void

    var body: some View {
        Section {
            if let image = media.image {
                Button(action: showFullScreen) {
                    Image(uiImage: image).resizable().scaledToFit()
                        .frame(maxWidth: .infinity, maxHeight: 360)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("View route photo full screen")
            }
            if let player = media.player {
                // Tap it for the controls, which include iOS's own full-screen button.
                InlineVideoPlayer(player: player, media: media).frame(height: 260)
                if let assetID {
                    VideoTrimButton(assetID: assetID, player: player, saved: reload)
                }
            }
            if media.image != nil || media.player != nil {
                Button(kind == .video ? "Full screen & zoom" : "Full screen", systemImage: "arrow.up.left.and.arrow.down.right") {
                    showFullScreen()
                }
            }
            if media.loading {
                ProgressView("Loading from Photos…")
                Button("Cancel loading") { media.stop() }
            }
            if let error = media.error {
                Text(error).font(.callout).foregroundStyle(.secondary)
            }
            if let message = link.message { Text(message).font(.callout).foregroundStyle(.secondary) }
            Button(assetID == nil ? "Link from Photos" : "Replace link", systemImage: "photo.on.rectangle") {
                Task { await choose() }
            }
            if assetID != nil {
                Button("Reload", systemImage: "arrow.clockwise") { reload() }
                Button("Remove link", systemImage: "link.badge.plus", role: .destructive) {
                    save(nil)
                }
            }
            if link.authorization == .limited {
                Button("Manage allowed photos & videos") { link.managingAccess = true }
            }
            if link.authorization == .denied || link.authorization == .restricted {
                Button("Open Photos access settings") {
                    if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
                }
            }
        } header: {
            Text(kind.title)
        } footer: {
            if link.authorization == .limited {
                Text("Allow access to the item first using Manage allowed photos & videos, then link it here.")
            }
        }
        .onChange(of: link.selection) { _, item in
            guard let item else { return }
            guard let id = item.itemIdentifier else {
                link.message = "This item has no Photos link. Choose an item saved in your Photos library."
                return
            }
            link.pendingID = id
            linkSelection()
        }
        .onChange(of: link.accessRevision) {
            link.authorization = PHPhotoLibrary.authorizationStatus(for: .readWrite)
            if link.pendingID != nil { linkSelection() } else { reload() }
        }
        .onChange(of: link.libraryRevision) {
            // Only retry; reloading here would restart a playing video on every iCloud sync.
            link.authorization = PHPhotoLibrary.authorizationStatus(for: .readWrite)
            if link.pendingID != nil { linkSelection() }
        }
        .task(id: assetID) {
            if media.image == nil && media.player == nil && !media.loading { reload() }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active {
                let current = PHPhotoLibrary.authorizationStatus(for: .readWrite)
                let accessChanged = current != link.authorization
                link.authorization = current
                if link.pendingID != nil {
                    linkSelection()
                } else if accessChanged || (media.image == nil && media.player == nil) {
                    reload()
                }
            } else if phase == .background {
                media.stop()
            }
        }
    }

    private func choose() async {
        link.authorization = PHPhotoLibrary.authorizationStatus(for: .readWrite)
        if link.authorization == .notDetermined {
            link.authorization = await PHPhotoLibrary.requestAuthorization(for: .readWrite)
        }
        guard link.authorization == .authorized || link.authorization == .limited else {
            link.message = "Photos access is needed to keep a link to the original. You can change access in Settings."
            return
        }
        link.watchLibrary()
        link.message = nil
        link.pendingID = nil
        link.selection = nil
        link.picking = true
    }

    private func linkSelection() {
        guard let id = link.pendingID else { return }
        guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject,
              asset.mediaType == kind.mediaType else {
            link.message = "This item isn't accessible. Allow it using Manage allowed photos & videos, or choose another item."
            return
        }
        save(id)
        link.pendingID = nil
        if assetID == id { linked?(asset) }
    }

    private func save(_ id: String?) {
        let previous = assetID
        assetID = id
        do {
            try context.save()
            link.message = nil
            link.pendingID = nil
            reload()
        } catch {
            assetID = previous
            link.message = "Couldn't save this link. Please try again."
        }
    }

    private func reload() {
        media.load(assetID, kind: kind)
    }
}

/// Reuses the loaded media and player, retaining the video's playback position.
@MainActor
private struct FullScreenClimbMedia: View {
    @Environment(\.dismiss) private var dismiss
    let media: LinkedMediaLoader
    let title: String
    var subtitle: String?
    /// The video's Photos ID, for a still of it while it loads and as it slides in.
    var posterID: String?
    /// The previous and next videos, when there are some to swipe to.
    var previous: SwipeTarget?
    var next: SwipeTarget?
    let reload: () -> Void

    private enum DragMode { case close, page, ignore }
    @State private var dragMode: DragMode?
    @State private var videoZoomed = false
    @State private var resetZoom = 0
    /// How far the video has been pulled down; past a threshold, letting go closes the viewer.
    @State private var pull: CGFloat = 0
    /// How far it has been pulled sideways, towards the previous or next video.
    @State private var slide: CGFloat = 0
    @State private var size = CGSize.zero
    @State private var posters = VideoPosters()
    /// Space between videos as they slide, as in Photos.
    private let gap: CGFloat = 20

    var body: some View {
        ZStack {
            Color.black.opacity(1 - min(pull / 600, 0.6)).ignoresSafeArea()
            if let image = media.image {
                ZoomableClimbMedia(image: image)
                    .accessibilityLabel("Route photo. Pinch to zoom or double-tap to zoom in and out.")
            } else {
                ZStack {
                    current.offset(x: slide)
                    // The neighbour's still slides in beside it, like the next page.
                    if slide < 0, let next { poster(next.assetID).offset(x: slide + size.width + gap) }
                    if slide > 0, let previous { poster(previous.assetID).offset(x: slide - size.width - gap) }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .contentShape(Rectangle())
                .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
                .offset(y: pull)
                .scaleEffect(1 - min(pull / 2000, 0.15))
                .simultaneousGesture(swipe)
                .accessibilityActions {
                    if let previous { Button("Previous video", action: previous.show) }
                    if let next { Button("Next video", action: next.show) }
                }
            }
        }
        .safeAreaInset(edge: .top, spacing: 0) {
            HStack {
                VStack(alignment: .leading, spacing: 1) {
                    Text(title).font(.headline)
                    if let subtitle {
                        Text(subtitle).font(.caption).foregroundStyle(.white.opacity(0.7))
                    }
                }
                Spacer()
                if let posterID, let player = media.player {
                    VideoTrimButton(assetID: posterID, player: player, saved: reload)
                        .labelStyle(.iconOnly)
                }
                if videoZoomed {
                    Button("Fit") { videoZoomed = false; resetZoom += 1 }
                        .accessibilityLabel("Reset video zoom")
                }
                Button { dismiss() } label: {
                    Image(systemName: "xmark").font(.headline)
                        .frame(width: 44, height: 44)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("Close full-screen viewer")
            }
            .foregroundStyle(.white).padding(.horizontal)
            .background(.black)
        }
        .safeAreaInset(edge: .bottom, spacing: 0) {
            if let player = media.player { VideoTransportControls(player: player).id(ObjectIdentifier(player)) }
        }
        .preferredColorScheme(.dark)
        .onChange(of: posterID) { videoZoomed = false }
        .task(id: [posterID, previous?.assetID, next?.assetID]) {
            posters.load([posterID, previous?.assetID, next?.assetID].compactMap { $0 })
        }
    }

    /// The video, with its still over it until it starts playing, so a swipe never shows a
    /// spinner or a black frame.
    @ViewBuilder private var current: some View {
        if let player = media.player {
            ZoomableClimbMedia(player: player, resetZoom: resetZoom, zoomChanged: { videoZoomed = $0 })
                .accessibilityHint("Pinch to zoom, then drag to pan.")
                .overlay {
                    if media.awaitingFirstPlay, let posterID { poster(posterID).allowsHitTesting(false) }
                }
        } else if media.loading, let posterID, posters.images[posterID] != nil {
            poster(posterID)
        } else if media.loading {
            ProgressView("Loading from Photos…").tint(.white).foregroundStyle(.white)
        } else {
            VStack(spacing: 16) {
                Text(media.error ?? "Media unavailable.").multilineTextAlignment(.center)
                Button("Reload", action: reload).buttonStyle(.bordered)
            }
            .foregroundStyle(.white).padding()
        }
    }

    /// Laid out like the player lays out the video: fitted and centred.
    private func poster(_ id: String) -> some View {
        ZStack {
            Color.black
            if let image = posters.images[id] { Image(uiImage: image).resizable().scaledToFit() }
        }
        .frame(width: size.width, height: size.height)
    }

    /// Down closes the viewer, like Photos; left and right move to the next and previous
    /// video. Sideways drags along the bottom are left to the player's timeline.
    private var swipe: some Gesture {
        DragGesture(minimumDistance: 20)
            .onChanged { drag in
                guard !videoZoomed else { dragMode = .ignore; pull = 0; slide = 0; return }
                let t = drag.translation
                if dragMode == nil {
                    if abs(t.height) > abs(t.width) {
                        dragMode = t.height > 0 ? .close : .ignore
                    } else {
                        let onTimeline = drag.startLocation.y > size.height - 120
                        dragMode = (previous == nil && next == nil) || onTimeline ? .ignore : .page
                    }
                }
                switch dragMode {
                case .close: pull = max(t.height, 0)
                // Resist at either end, where there's nothing to move to.
                case .page: slide = (t.width > 0 ? previous : next) == nil ? t.width / 4 : t.width
                default: break
                }
            }
            .onEnded { drag in
                let mode = dragMode
                dragMode = nil
                switch mode {
                case .close:
                    if pull > 120 || drag.predictedEndTranslation.height > 400 {
                        dismiss()
                    } else {
                        withAnimation(.spring(duration: 0.25)) { pull = 0 }
                    }
                case .page:
                    let w = drag.translation.width, flung = drag.predictedEndTranslation.width
                    if w < -80 || flung < -300, let next {
                        turn(to: next, by: -(size.width + gap), velocity: drag.velocity.width)
                    } else if w > 80 || flung > 300, let previous {
                        turn(to: previous, by: size.width + gap, velocity: drag.velocity.width)
                    } else {
                        withAnimation(.spring(duration: 0.3)) { slide = 0 }
                    }
                default: break
                }
            }
    }

    /// Carries on from the finger's speed until the neighbour's still fills the screen, then
    /// swaps it in as the current video (showing the same still) without any visible jump.
    private func turn(to target: SwipeTarget, by distance: CGFloat, velocity: CGFloat) {
        let remaining = distance - slide
        let speed = remaining == 0 ? 0 : max(velocity / remaining, 0)
        withAnimation(.interpolatingSpring(mass: 1, stiffness: 260, damping: 33, initialVelocity: speed)) {
            slide = distance
        } completion: {
            var swap = Transaction()
            swap.disablesAnimations = true
            withTransaction(swap) {
                target.show()
                slide = 0
            }
        }
    }
}

/// Another video to swipe to: its Photos ID, for its still, and how to show it.
private struct SwipeTarget {
    let assetID: String
    let show: () -> Void
}

/// Stills of the current video and its neighbours, from Photos' cache, for swiping.
@MainActor
@Observable
private final class VideoPosters {
    private(set) var images: [String: UIImage] = [:]
    @ObservationIgnored private var requests: [String: PHImageRequestID] = [:]

    /// Keeps only these, loading any not yet asked for.
    func load(_ ids: [String]) {
        for (id, request) in requests where !ids.contains(id) {
            PHImageManager.default().cancelImageRequest(request)
            requests[id] = nil
            images[id] = nil
        }
        let options = PHImageRequestOptions()
        options.deliveryMode = .opportunistic
        options.resizeMode = .fast
        options.isNetworkAccessAllowed = true
        for id in ids where requests[id] == nil {
            guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject else { continue }
            requests[id] = PHImageManager.default().requestImage(
                for: asset, targetSize: CGSize(width: 1080, height: 1920), contentMode: .aspectFit, options: options
            ) { [weak self] image, _ in
                guard let image else { return }
                Task { @MainActor in
                    guard let self, self.requests[id] != nil else { return }
                    self.images[id] = image
                }
            }
        }
    }
}

/// The system player, unlike SwiftUI's VideoPlayer, shows a full-screen button with its controls.
private struct InlineVideoPlayer: UIViewControllerRepresentable {
    let player: AVPlayer
    let media: LinkedMediaLoader

    func makeCoordinator() -> Coordinator { Coordinator(media: media) }

    func makeUIViewController(context: Context) -> AVPlayerViewController {
        let controller = AVPlayerViewController()
        controller.player = player
        controller.videoGravity = .resizeAspect
        controller.delegate = context.coordinator
        return controller
    }

    func updateUIViewController(_ controller: AVPlayerViewController, context: Context) {
        if controller.player !== player { controller.player = player }
    }

    /// Notes when the system's full screen covers the climb, so leaving the climb doesn't stop the video then.
    final class Coordinator: NSObject, AVPlayerViewControllerDelegate {
        let media: LinkedMediaLoader
        init(media: LinkedMediaLoader) { self.media = media }

        func playerViewController(_ controller: AVPlayerViewController,
                                  willBeginFullScreenPresentationWithAnimationCoordinator coordinator: UIViewControllerTransitionCoordinator) {
            Task { @MainActor in media.inSystemFullScreen = true }
        }

        func playerViewController(_ controller: AVPlayerViewController,
                                  willEndFullScreenPresentationWithAnimationCoordinator coordinator: UIViewControllerTransitionCoordinator) {
            // A swipe to close can be called off halfway.
            coordinator.animate(alongsideTransition: nil) { [media] context in
                guard !context.isCancelled else { return }
                Task { @MainActor in media.inSystemFullScreen = false }
            }
        }
    }
}

private struct VideoTransportControls: View {
    let player: AVPlayer
    @State private var playing = false
    @State private var muted = false
    @State private var position = 0.0
    @State private var duration = 0.0
    @State private var scrubbing = false
    @State private var observer: Any?

    var body: some View {
        HStack(spacing: 12) {
            Button {
                if playing {
                    player.pause()
                } else {
                    if duration > 0 && player.currentTime().seconds >= duration - 0.05 { player.seek(to: .zero) }
                    player.play()
                }
            } label: { Image(systemName: playing ? "pause.fill" : "play.fill").frame(width: 32, height: 44) }
            .accessibilityLabel(playing ? "Pause" : "Play")
            Text(Duration.seconds(position).formatted(.time(pattern: .minuteSecond)))
                .font(.caption.monospacedDigit())
            Slider(value: $position, in: 0...max(duration, 0.01)) { editing in
                scrubbing = editing
                if !editing { player.seek(to: CMTime(seconds: position, preferredTimescale: 60000)) }
            }
            .disabled(duration <= 0)
            .accessibilityLabel("Video position")
            Button { player.isMuted.toggle() } label: {
                Image(systemName: muted ? "speaker.slash.fill" : "speaker.wave.2.fill").frame(width: 32, height: 44)
            }
            .accessibilityLabel(muted ? "Unmute video" : "Mute video")
        }
        .padding(.horizontal).foregroundStyle(.white).background(.black)
        .onReceive(player.publisher(for: \.rate)) { playing = $0 != 0 }
        .onReceive(player.publisher(for: \.isMuted)) { muted = $0 }
        .onAppear {
            guard observer == nil else { return }
            observer = player.addPeriodicTimeObserver(forInterval: CMTime(value: 1, timescale: 4), queue: .main) { time in
                guard let length = player.currentItem?.duration.seconds, length.isFinite, length > 0 else { return }
                duration = length
                if !scrubbing, time.seconds.isFinite { position = min(max(time.seconds, 0), length) }
            }
        }
        .onDisappear {
            if let observer { player.removeTimeObserver(observer); self.observer = nil }
        }
    }
}

private final class VideoSurface: UIView {
    override class var layerClass: AnyClass { AVPlayerLayer.self }
    var playerLayer: AVPlayerLayer { layer as! AVPlayerLayer }
}

/// UIScrollView provides bounded pinch zoom and panning, plus double-tap zoom.
private struct ZoomableClimbMedia: UIViewControllerRepresentable {
    var image: UIImage?
    var player: AVPlayer?
    var resetZoom = 0
    var zoomChanged: (Bool) -> Void = { _ in }

    func makeUIViewController(context: Context) -> Controller {
        let controller = Controller()
        controller.image = image
        controller.player = player
        controller.zoomChanged = zoomChanged
        return controller
    }

    func updateUIViewController(_ controller: Controller, context: Context) {
        if controller.image !== image || controller.player !== player || controller.resetZoom != resetZoom {
            controller.resetZoom = resetZoom
            controller.player = player
            controller.image = image
            controller.resetLayout()
        }
    }

    final class Controller: UIViewController, UIScrollViewDelegate {
        var image: UIImage? {
            didSet { imageView.image = image }
        }
        var player: AVPlayer? { didSet { videoSurface.playerLayer.player = player } }
        var zoomChanged: (Bool) -> Void = { _ in }
        var resetZoom = 0
        private let videoSurface = VideoSurface()
        private var zoomContent: UIView { player == nil ? imageView : videoSurface }
        private var enlarged = false
        private let scrollView = UIScrollView()
        private let imageView = UIImageView()
        private var lastSize = CGSize.zero

        override func viewDidLoad() {
            super.viewDidLoad()
            view.backgroundColor = .black
            scrollView.delegate = self
            scrollView.minimumZoomScale = 1
            scrollView.maximumZoomScale = 6
            scrollView.showsHorizontalScrollIndicator = false
            scrollView.showsVerticalScrollIndicator = false
            scrollView.contentInsetAdjustmentBehavior = .never
            scrollView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            scrollView.frame = view.bounds
            imageView.contentMode = .scaleAspectFit
            view.addSubview(scrollView)
            scrollView.addSubview(zoomContent)
            if player != nil {
                videoSurface.playerLayer.videoGravity = .resizeAspect
                scrollView.bouncesZoom = false
                scrollView.panGestureRecognizer.isEnabled = false
            }
            let doubleTap = UITapGestureRecognizer(target: self, action: #selector(toggleZoom(_:)))
            doubleTap.numberOfTapsRequired = 2
            scrollView.addGestureRecognizer(doubleTap)
        }

        override func viewDidLayoutSubviews() {
            super.viewDidLayoutSubviews()
            guard view.bounds.size != lastSize else { return }
            resetLayout()
        }

        func resetLayout() {
            guard isViewLoaded, view.bounds.width > 0, view.bounds.height > 0 else { return }
            let videoSize = player?.currentItem?.presentationSize ?? .zero
            let size = image?.size ?? (videoSize.width > 0 && videoSize.height > 0 ? videoSize : view.bounds.size)
            guard size.width > 0, size.height > 0 else { return }
            lastSize = view.bounds.size
            scrollView.setZoomScale(1, animated: false)
            let fit = min(view.bounds.width / size.width, view.bounds.height / size.height)
            zoomContent.frame = CGRect(origin: .zero, size: CGSize(width: size.width * fit, height: size.height * fit))
            scrollView.contentSize = zoomContent.bounds.size
            centerImage()
        }

        func viewForZooming(in scrollView: UIScrollView) -> UIView? { zoomContent }
        func scrollViewDidZoom(_ scrollView: UIScrollView) {
            centerImage()
            guard player != nil else { return }
            let enlarged = scrollView.zoomScale > 1.01
            if enlarged != self.enlarged {
                self.enlarged = enlarged
                scrollView.panGestureRecognizer.isEnabled = enlarged
                // A reset can come from SwiftUI layout. Publish it after this view update.
                Task { @MainActor [weak self] in
                    guard let self, self.enlarged == enlarged else { return }
                    self.zoomChanged(enlarged)
                }
            }
        }

        private func centerImage() {
            let horizontal = max(0, (scrollView.bounds.width - scrollView.contentSize.width) / 2)
            let vertical = max(0, (scrollView.bounds.height - scrollView.contentSize.height) / 2)
            scrollView.contentInset = UIEdgeInsets(top: vertical, left: horizontal, bottom: vertical, right: horizontal)
        }

        @objc private func toggleZoom(_ gesture: UITapGestureRecognizer) {
            if scrollView.zoomScale > 1.01 {
                scrollView.setZoomScale(1, animated: true)
            } else {
                let point = gesture.location(in: zoomContent)
                let size = CGSize(width: scrollView.bounds.width / 3, height: scrollView.bounds.height / 3)
                scrollView.zoom(to: CGRect(x: point.x - size.width / 2, y: point.y - size.height / 2,
                                          width: size.width, height: size.height), animated: true)
            }
        }
    }
}

/// Fetches playback/display representations without exporting files into the app.
@MainActor
@Observable
final class LinkedMediaLoader {
    var image: UIImage?
    var player: AVPlayer?
    var loading = false
    var error: String?
    private var requestID: PHImageRequestID = PHInvalidImageRequestID
    private var generation = UUID()
    private var playbackObservation: NSKeyValueObservation?
    private var statusObservation: NSKeyValueObservation?
    private var muteObservation: NSKeyValueObservation?
    private var volumeObservation: NSKeyValueObservation?
    // The audio session is shared by every player in the app. Only its current owner releases it.
    private static weak var audioOwner: LinkedMediaLoader?
    /// The inline player's own full screen is showing.
    var inSystemFullScreen = false
    /// Start the next video playing. Muted, it mixes with other audio rather than stopping it.
    private var autoplay = Autoplay.off
    private enum Autoplay { case off, muted, withSound }
    // During a Photos download the next swipe still inherits the requested sound setting.
    var videoMuted: Bool { player?.isMuted ?? (autoplay == .muted) }
    /// Autoplay was asked for and the first frames aren't playing yet; the viewer shows a still until then.
    var awaitingFirstPlay = false

    func stop() {
        generation = UUID()
        if requestID != PHInvalidImageRequestID {
            PHImageManager.default().cancelImageRequest(requestID)
            requestID = PHInvalidImageRequestID
        }
        playbackObservation?.invalidate()
        playbackObservation = nil
        statusObservation?.invalidate()
        statusObservation = nil
        muteObservation?.invalidate()
        muteObservation = nil
        volumeObservation?.invalidate()
        volumeObservation = nil
        player?.pause()
        player?.replaceCurrentItem(with: nil)
        if Self.audioOwner === self {
            try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
            Self.audioOwner = nil
        }
        player = nil
        image = nil
        loading = false
        awaitingFirstPlay = false
    }

    func preview(_ item: AVPlayerItem) {
        stop()
        autoplay = .off
        preparePlayer(item)
    }

    private func preparePlayer(_ item: AVPlayerItem) {
        let autoplay = self.autoplay
        self.autoplay = .off
        let muted = autoplay == .muted
        let player = AVPlayer(playerItem: item)
        player.isMuted = muted
        player.volume = 1
        let token = generation
        // Activate only on playback with sound, so opening a route photo or a muted video doesn't interrupt music.
        playbackObservation = player.observe(\.rate, options: [.new]) { [weak self] _, _ in
            Task { @MainActor in
                guard let self, self.generation == token else { return }
                self.activateAudioIfPlayingWithSound()
            }
        }
        // Unmuting in the player's controls switches to normal video audio.
        muteObservation = player.observe(\.isMuted, options: [.new]) { [weak self] observed, _ in
            Task { @MainActor in
                guard let self, self.generation == token else { return }
                if observed.isMuted {
                    if Self.audioOwner === self { self.activateAudio(muted: true) }
                } else {
                    self.activateAudioIfPlayingWithSound()
                }
            }
        }
        if autoplay != .off {
            awaitingFirstPlay = true
            statusObservation = player.observe(\.timeControlStatus, options: [.new]) { [weak self] observed, _ in
                Task { @MainActor in
                    guard let self, self.generation == token, self.awaitingFirstPlay,
                          observed.timeControlStatus == .playing else { return }
                    withAnimation(.easeOut(duration: 0.15)) { self.awaitingFirstPlay = false }
                }
            }
        }
        self.player = player
        if muted { watchVolumeButtons(token: token) }
        if autoplay != .off { player.play() }
    }

    /// Pressing volume up turns the sound on, as in Photos. iOS only reports the volume
    /// while the audio session is active, so activate it: muted, it's ambient, so music keeps playing.
    private func watchVolumeButtons(token: UUID) {
        let session = AVAudioSession.sharedInstance()
        guard activateAudio(muted: true) else { return }
        volumeObservation = session.observe(\.outputVolume, options: [.old, .new]) { [weak self] _, change in
            guard let old = change.oldValue, let new = change.newValue, new > old else { return }
            Task { @MainActor in
                guard let self, self.generation == token, let player = self.player, player.isMuted else { return }
                player.isMuted = false
            }
        }
    }

    @discardableResult
    private func activateAudio(muted: Bool) -> Bool {
        let session = AVAudioSession.sharedInstance()
        let category: AVAudioSession.Category = muted ? .ambient : .playback
        let mode: AVAudioSession.Mode = muted ? .default : .moviePlayback
        do {
            if session.category != category || session.mode != mode {
                try session.setCategory(category, mode: mode)
            }
            try session.setActive(true)
            Self.audioOwner = self
            return true
        } catch {
            self.error = "Couldn't activate video audio. Pause other audio or calls, then try again."
            return false
        }
    }

    private func activateAudioIfPlayingWithSound() {
        guard let player, player.rate > 0, !player.isMuted else { return }
        activateAudio(muted: false)
    }

    func playVideo(_ id: String?, muted: Bool) {
        load(id, kind: .video, autoplay: muted ? .muted : .withSound)
    }

    fileprivate func load(_ id: String?, kind: LinkedMediaKind) {
        load(id, kind: kind, autoplay: .off)
    }

    private func load(_ id: String?, kind: LinkedMediaKind, autoplay: Autoplay) {
        stop()
        self.autoplay = autoplay
        error = nil
        guard let id else { return }
        let status = PHPhotoLibrary.authorizationStatus(for: .readWrite)
        guard status == .authorized || status == .limited else {
            error = "Photos access is unavailable. Use Replace link to allow access, or update access in Settings."
            return
        }
        guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject,
              asset.mediaType == kind.mediaType else {
            error = "Original unavailable. It may have been deleted, moved to another library, or excluded from Photos access. You can replace or remove this link."
            return
        }
        loading = true
        let token = generation
        if kind == .video {
            let options = PHVideoRequestOptions()
            options.isNetworkAccessAllowed = true
            requestID = PHImageManager.default().requestPlayerItem(forVideo: asset, options: options) { [weak self] item, _ in
                Task { @MainActor in
                    guard let self, self.generation == token else { return }
                    self.loading = false
                    self.requestID = PHInvalidImageRequestID
                    if let item { self.preparePlayer(item) }
                    else { self.error = "Couldn't load the video. Check your connection if it's in iCloud, then tap Reload." }
                }
            }
        } else {
            let options = PHImageRequestOptions()
            options.isNetworkAccessAllowed = true
            options.deliveryMode = .highQualityFormat
            options.resizeMode = .fast
            requestID = PHImageManager.default().requestImage(for: asset, targetSize: CGSize(width: 1600, height: 1600), contentMode: .aspectFit, options: options) { [weak self] image, info in
                let degraded = (info?[PHImageResultIsDegradedKey] as? Bool) == true
                Task { @MainActor in
                    guard let self, self.generation == token, !degraded else { return }
                    self.loading = false
                    self.requestID = PHInvalidImageRequestID
                    self.image = image
                    if image == nil { self.error = "Couldn't load the photo. Check your connection if it's in iCloud, then tap Reload." }
                }
            }
        }
    }
}

/// Uses a real presenting controller so limited access can be updated in-app.
struct LimitedPhotosAccessPicker: UIViewControllerRepresentable {
    let finished: () -> Void
    func makeUIViewController(context: Context) -> Controller {
        let controller = Controller()
        controller.finished = finished
        return controller
    }
    func updateUIViewController(_ controller: Controller, context: Context) {}
    final class Controller: UIViewController {
        var finished: (() -> Void)?
        private var presented = false
        override func viewDidAppear(_ animated: Bool) {
            super.viewDidAppear(animated)
            guard !presented else { return }
            presented = true
            PHPhotoLibrary.shared().presentLimitedLibraryPicker(from: self) { [weak self] _ in
                Task { @MainActor in self?.finished?() }
            }
        }
    }
}
