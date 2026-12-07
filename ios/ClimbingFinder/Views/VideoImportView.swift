import SwiftUI
import SwiftData
import Photos
import PhotosUI
import AVKit
import CoreLocation

// Logging climbs from videos: pick several videos in Photos, label each with its grade and
// outcome, and add them as climbs at the time each was filmed. From a session it adds them
// there; from the logbook it also works out the sessions, from when and where the videos
// were filmed, for you to check and change before anything is saved.

// MARK: - Photos

enum VideoLibrary {
    static var canRead: Bool {
        let s = PHPhotoLibrary.authorizationStatus(for: .readWrite)
        return s == .authorized || s == .limited
    }

    /// The videos this app can read, in the order given, and the ids it can't (deleted, or
    /// not allowed under limited access).
    static func videos(_ ids: [String]) -> (found: [PickedVideo], missing: [String]) {
        guard canRead, !ids.isEmpty else { return ([], ids) }
        var assets: [String: PHAsset] = [:]
        PHAsset.fetchAssets(withLocalIdentifiers: ids, options: nil).enumerateObjects { a, _, _ in
            assets[a.localIdentifier] = a
        }
        var found: [PickedVideo] = [], missing: [String] = []
        for id in ids {
            guard let a = assets[id], a.mediaType == .video, let date = a.creationDate else { missing.append(id); continue }
            found.append(PickedVideo(id: id, date: date, lat: a.location?.coordinate.latitude,
                                     lng: a.location?.coordinate.longitude, duration: a.duration))
        }
        return (found, missing)
    }

    /// Moves every climb with a linked video to the time the video was filmed (if it's from
    /// the same visit). Never asks for Photos access. Returns how many climbs moved.
    @MainActor @discardableResult
    static func syncLinkedVideoTimes(_ sessions: [ClimbSession]) -> Int {
        guard canRead else { return 0 }
        let climbs = sessions.flatMap(\.climbs).filter { $0.videoAssetID != nil }
        let dates = Dictionary(videos(Array(Set(climbs.compactMap(\.videoAssetID)))).found.map { ($0.id, $0.date) },
                               uniquingKeysWith: { a, _ in a })
        var moved = 0
        for c in climbs {
            guard let id = c.videoAssetID, let date = dates[id], let s = c.session,
                  abs(c.loggedAt.timeIntervalSince(date)) >= 1 else { continue }
            if s.place(c, filmedAt: date) { moved += 1 }
        }
        return moved
    }
}

// MARK: - Grades

/// A grade to label a video with, in the gym's own system.
enum ImportGrade: Hashable {
    /// An index into the discipline's V or French grades.
    case standard(Int)
    case colour(ColourGrade)
    /// The gym's own label, such as Castle's "5" or "3級".
    case label(String)

    func title(_ d: Discipline) -> String {
        switch self {
        case .standard(let i): return d.grades.indices.contains(i) ? d.grades[i] : "?"
        case .colour(let c): return c.range.isEmpty ? c.name : c.name + " · " + c.range
        case .label(let l): return l
        }
    }

    func climb(_ d: Discipline, _ result: ClimbResult, at: Date) -> Climb {
        switch self {
        case .standard(let i): return Climb(discipline: d, grade: i, result: result, at: at)
        case .colour(let c): return Climb(colour: c, result: result, at: at)
        case .label(let l): return Climb(discipline: d, grade: Climb.ungraded, result: result, at: at, gymGrade: l)
        }
    }
}

extension AppModel {
    /// The grades a climb at this gym can be labelled with, as the session screen offers them:
    /// the gym's own labels, else its colours (for boulders) followed by V or French grades.
    func importGrades(_ gymID: String, _ d: Discipline) -> [ImportGrade] {
        let own = alternateGrades(gymID, d)
        if !own.isEmpty { return own.map(ImportGrade.label) }
        let colours = d == .boulder && addedGym(gymID)?.boulderGrading != .v ? colourScale(gymID) : []
        return colours.map(ImportGrade.colour) + d.grades.indices.map(ImportGrade.standard)
    }
}

// MARK: - Drafts

/// One picked video and how you've labelled it.
private struct VideoDraft: Identifiable {
    let video: PickedVideo
    var id: String { video.id }
    var include = true
    var discipline = Discipline.boulder
    var grade: ImportGrade?
    var result = ClimbResult.send
    var attemptCount: Int?
    /// Already linked to a climb in the logbook; left out unless you tick it.
    var alreadyLogged = false

    var willAdd: Bool { include && grade != nil }
}

/// A session to add the videos to: one already in the logbook, or a new one.
private struct SessionDraft: Identifiable {
    let id = UUID()
    var gymID: String
    /// A logbook session at this gym that the videos' times overlap.
    var existing: ClimbSession?
    /// Log a new session even though `existing` overlaps.
    var keepSeparate = false
    var start: Date
    var end: Date
    var onPass = false
    var price: Double?
    var videos: [VideoDraft]
    var skip = false
    /// The time zone where the videos were filmed, looked up while no gym is chosen.
    var placeZone: TimeZone?

    var target: ClimbSession? { keepSeparate ? nil : existing }
    /// Where the videos were filmed, when that's known but no stored gym is near it: most
    /// likely a gym you haven't added yet.
    var unknownPlace: (lat: Double, lng: Double)? {
        guard gymID.isEmpty else { return nil }
        return videos.lazy.compactMap { v in v.video.lat.flatMap { lat in v.video.lng.map { (lat, $0) } } }.first
    }
    var adding: Int { skip ? 0 : videos.filter(\.willAdd).count }
}

private struct PreviewVideo: Identifiable { let id: String }

/// Moves a draft to another gym: finds a session already logged there at those times, prices
/// the entry, and keeps only the labels that still mean something at the new gym.
@MainActor
private func applyGym(_ id: String, to draft: inout SessionDraft, model: AppModel, sessions: [ClimbSession]) {
    draft.gymID = id
    draft.keepSeparate = false
    draft.existing = VideoSessions.existingSession(gymID: id, start: draft.start, end: draft.end, in: sessions)
    if let g = model.gym(id) { draft.price = model.pricer.applicable(g, Moment(draft.start), conc: model.concession).price }
    let ropes = model.gym(id)?.type.contains("ropes") == true
    let boulders = model.gym(id)?.type != "ropes"
    for i in draft.videos.indices {
        if !ropes { draft.videos[i].discipline = .boulder } else if !boulders { draft.videos[i].discipline = .rope }
        if let g = draft.videos[i].grade, !model.importGrades(id, draft.videos[i].discipline).contains(g) {
            draft.videos[i].grade = nil
        }
    }
}

// MARK: - Screen

@MainActor
struct VideoImportView: View {
    enum Target {
        /// Add the videos to this session.
        case session(ClimbSession)
        /// Work out sessions from the videos.
        case newSessions
    }

    @Environment(AppModel.self) private var model
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openURL
    @Query(sort: \ClimbSession.start, order: .reverse) private var sessions: [ClimbSession]
    let target: Target
    /// Called with the session to open after saving (the first one added to).
    var onDone: (ClimbSession?) -> Void = { _ in }

    @State private var picking = false
    @State private var selection: [PhotosPickerItem] = []
    @State private var drafts: [SessionDraft] = []
    @State private var missingIDs: [String] = []
    @State private var managingAccess = false
    @State private var accessDenied = false
    @State private var preview: PreviewVideo?
    @State private var started = false
    /// The session whose videos are at a gym you're adding.
    @State private var addingGymFor: UUID?

    private var forSession: Bool { if case .session = target { return true } else { return false } }
    private var adding: Int { drafts.map(\.adding).reduce(0, +) }
    private var unlabelled: Int {
        drafts.filter { !$0.skip }.flatMap(\.videos).filter { $0.include && $0.grade == nil }.count
    }
    private var canSave: Bool {
        adding > 0 && drafts.allSatisfy { $0.adding == 0 || model.gym($0.gymID) != nil }
    }

    var body: some View {
        NavigationStack {
            List {
                if drafts.isEmpty {
                    Section {
                        Button("Choose videos", systemImage: "video.badge.plus") { Task { await pick() } }
                    } footer: {
                        Text(forSession
                             ? "Pick the videos you filmed at this session. Each becomes a climb at the time it was filmed; you label its grade before adding."
                             : "Pick videos from one or more visits. They're grouped into sessions by when and where they were filmed, and you can check and change everything before it's saved.")
                    }
                }
                if accessDenied {
                    Section {
                        Text("Photos access is needed to read when and where each video was filmed.")
                        Button("Open Photos access settings") {
                            if let url = URL(string: UIApplication.openSettingsURLString) { openURL(url) }
                        }
                    }
                }
                if !missingIDs.isEmpty {
                    Section {
                        Text("\(missingIDs.count) video\(missingIDs.count == 1 ? " isn't" : "s aren't") available to this app.")
                        if PHPhotoLibrary.authorizationStatus(for: .readWrite) == .limited {
                            Button("Manage allowed photos & videos") { managingAccess = true }
                        }
                    }
                }
                ForEach($drafts) { $draft in
                    DraftSection(draft: $draft, editable: !forSession, multiple: drafts.count > 1,
                                 sessions: sessions, preview: { preview = PreviewVideo(id: $0) },
                                 addGym: { addingGymFor = draft.id })
                }
                if !drafts.isEmpty {
                    Section {
                        Button("Add more videos", systemImage: "plus") { Task { await pick() } }
                    } footer: {
                        if unlabelled > 0 {
                            Text("\(unlabelled) ticked video\(unlabelled == 1 ? " has" : "s have") no grade yet and won't be added until you label \(unlabelled == 1 ? "it" : "them").")
                        }
                    }
                }
            }
            .navigationTitle(forSession ? "Add climbs from videos" : "Log from videos")
            .inlineTitle()
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(adding == 0 ? "Add" : "Add \(adding)") { save() }.disabled(!canSave)
                }
            }
            .photosPicker(isPresented: $picking, selection: $selection, maxSelectionCount: nil,
                          selectionBehavior: .ordered, matching: .videos, photoLibrary: .shared())
            .onChange(of: selection) { _, items in
                guard !items.isEmpty else { return }
                add(items.compactMap(\.itemIdentifier))
                selection = []
            }
            .sheet(isPresented: $managingAccess, onDismiss: { add(missingIDs) }) {
                LimitedPhotosAccessPicker { managingAccess = false }
            }
            .sheet(item: $preview) { VideoPreview(assetID: $0.id) }
            // Presented from the screen, not from inside a List section, which can tear it down.
            .sheet(isPresented: Binding(get: { addingGymFor != nil }, set: { if !$0 { addingGymFor = nil } })) {
                let i = drafts.firstIndex { $0.id == addingGymFor }
                AddGymView(pinAt: i.flatMap { drafts[$0].unknownPlace }.map { CLLocationCoordinate2D(latitude: $0.lat, longitude: $0.lng) }) { id in
                    if let i { applyGym(id, to: &drafts[i], model: model, sessions: sessions) }
                }
            }
            // A gym added from one session may be where other unmatched videos were filmed too.
            .onChange(of: model.data.gyms.count) { matchNewGyms() }
            .task {
                guard !started else { return }
                started = true
                await pick()
            }
        }
    }

    private func pick() async {
        if PHPhotoLibrary.authorizationStatus(for: .readWrite) == .notDetermined {
            _ = await PHPhotoLibrary.requestAuthorization(for: .readWrite)
        }
        accessDenied = !VideoLibrary.canRead
        if !accessDenied { picking = true }
    }

    /// Adds newly picked videos, keeping everything already labelled or changed.
    private func add(_ ids: [String]) {
        let have = Set(drafts.flatMap { $0.videos.map(\.id) })
        var seen = Set<String>()
        let new = ids.filter { !have.contains($0) && seen.insert($0).inserted }
        let (found, missing) = VideoLibrary.videos(new)
        missingIDs = missing
        guard !found.isEmpty else { return }
        let logged = Set(sessions.flatMap(\.climbs).compactMap(\.videoAssetID))
        func rows(_ videos: [PickedVideo], at gymID: String) -> [VideoDraft] {
            videos.map { v in
                VideoDraft(video: v, include: !logged.contains(v.id),
                           discipline: model.gym(gymID)?.type == "ropes" ? .rope : .boulder,
                           alreadyLogged: logged.contains(v.id))
            }
        }
        switch target {
        case .session(let s):
            if drafts.isEmpty {
                drafts = [SessionDraft(gymID: s.gymID, existing: s, start: s.start, end: s.end ?? .now, videos: [])]
            }
            drafts[0].videos = (drafts[0].videos + rows(found, at: s.gymID)).sorted { $0.video.date < $1.video.date }
        case .newSessions:
            for p in VideoSessions.plan(found, gyms: model.data.gyms) {
                // Videos from a visit already shown join it, and can tell it which gym it was.
                if let i = drafts.firstIndex(where: { d in
                    (p.gymID == nil || d.gymID.isEmpty || d.gymID == p.gymID)
                        && d.start <= p.end.addingTimeInterval(VideoSessions.gap)
                        && d.end >= p.start.addingTimeInterval(-VideoSessions.gap)
                }) {
                    if drafts[i].gymID.isEmpty, let gymID = p.gymID {
                        drafts[i].gymID = gymID
                        drafts[i].existing = VideoSessions.existingSession(gymID: gymID, start: drafts[i].start,
                                                                          end: drafts[i].end, in: sessions)
                        drafts[i].price = entryPrice(gymID, drafts[i].start)
                    }
                    drafts[i].videos = (drafts[i].videos + rows(p.videos, at: drafts[i].gymID)).sorted { $0.video.date < $1.video.date }
                    drafts[i].start = min(drafts[i].start, p.start)
                    drafts[i].end = max(drafts[i].end, p.end)
                } else {
                    let gymID = p.gymID ?? ""
                    var d = SessionDraft(gymID: gymID, start: p.start, end: p.end, videos: rows(p.videos, at: gymID))
                    d.existing = gymID.isEmpty ? nil : VideoSessions.existingSession(gymID: gymID, start: p.start, end: p.end, in: sessions)
                    d.price = entryPrice(gymID, p.start)
                    drafts.append(d)
                }
            }
            drafts.sort { $0.start < $1.start }
        }
    }

    private func matchNewGyms() {
        for i in drafts.indices where drafts[i].gymID.isEmpty {
            let near = drafts[i].videos.compactMap { VideoSessions.gym(for: $0.video, in: model.data.gyms) }
            guard let gymID = near.first else { continue }
            applyGym(gymID, to: &drafts[i], model: model, sessions: sessions)
        }
    }

    private func entryPrice(_ gymID: String, _ at: Date) -> Double? {
        guard let g = model.gym(gymID) else { return nil }
        return model.pricer.applicable(g, Moment(at), conc: model.concession).price
    }

    private func save() {
        var first: ClimbSession?
        for d in drafts where d.adding > 0 && model.gym(d.gymID) != nil {
            let session: ClimbSession
            if let existing = d.target {
                session = existing
            } else {
                session = ClimbSession(gymID: d.gymID, start: min(d.start, d.end), end: max(d.start, d.end),
                                       price: d.onPass ? nil : d.price)
                context.insert(session)
            }
            for v in d.videos where v.willAdd {
                let date = v.video.date
                // A video from another day goes at the end of the session rather than moving it.
                let sameVisit = session.isSameVisit(date)
                let climb = v.grade!.climb(v.discipline, v.result, at: sameVisit ? date : session.nextLogTime())
                climb.attemptCount = v.result == .send ? v.attemptCount : nil
                climb.videoAssetID = v.id
                context.insert(climb)
                climb.session = session
                if sameVisit { session.place(climb, filmedAt: date) }
            }
            first = first ?? session
        }
        try? context.save()
        dismiss()
        onDone(first)
    }
}

// MARK: - Sections and rows

@MainActor
private struct DraftSection: View {
    @Environment(AppModel.self) private var model
    @Binding var draft: SessionDraft
    /// The gym, times and price can be changed (a new session, not "Add climbs from videos").
    let editable: Bool
    let multiple: Bool
    let sessions: [ClimbSession]
    let preview: (String) -> Void
    /// Opens Add a gym with the pin where the videos were filmed.
    let addGym: () -> Void

    var body: some View {
        // Local time where they were filmed: the gym's, or the place's until a gym is chosen.
        let zone = draft.gymID.isEmpty ? draft.placeZone ?? model.timeZone(draft.gymID) : model.timeZone(draft.gymID)
        let gym = model.gym(draft.gymID)
        Section {
            if editable {
                if multiple {
                    SwitchRow(isOn: Binding(get: { !draft.skip }, set: { draft.skip = !$0 })) { Text("Log this session") }
                }
                if !draft.skip {
                    if draft.unknownPlace != nil {
                        Button("Add a new gym here", systemImage: "plus.circle.fill", action: addGym)
                    }
                    NavigationLink {
                        SessionGymPicker(selection: Binding(get: { draft.gymID }, set: { changeGym($0) }))
                    } label: {
                        HStack(spacing: 10) {
                            if let gym { GymLogo(gym: gym, size: 28) }
                            LabeledContent("Gym") {
                                Text(gym?.name ?? "Choose a gym").foregroundStyle(gym == nil ? Color.warn : .secondary)
                            }
                        }
                    }
                    if let existing = draft.existing {
                        SwitchRow(isOn: Binding(get: { !draft.keepSeparate }, set: { draft.keepSeparate = !$0 })) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Add to the session already logged")
                                Text(existing.start.formatted(.dateTime.weekday().day().month().hour().minute(), in: zone))
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                    }
                    if draft.target == nil {
                        DatePicker("Started", selection: $draft.start, in: ...draft.end)
                        DatePicker("Finished", selection: $draft.end, in: draft.start...max(draft.start, .now))
                        SwitchRow(isOn: $draft.onPass) { Text("Membership or pass") }
                        if !draft.onPass {
                            LabeledContent("Entry price") {
                                TextField("£", value: $draft.price, format: .currency(code: "GBP"))
                                    .keyboardType(.decimalPad).multilineTextAlignment(.trailing)
                            }
                        }
                    }
                }
            }
            if !draft.skip {
                ForEach($draft.videos) { $video in
                    VideoDraftRow(video: $video, gymID: draft.gymID, zone: zone, session: draft.target, preview: preview)
                }
            }
        } header: {
            Text(draft.start.formatted(.dateTime.weekday(.wide).day().month(), in: zone)
                 + " · \(draft.videos.count) video\(draft.videos.count == 1 ? "" : "s")")
        } footer: {
            if editable && !draft.skip {
                if gym == nil && draft.unknownPlace != nil {
                    Text("No gym you have is near where these videos were filmed, so it's probably a new one. Add it with the pin where they were filmed, or choose a gym.")
                } else if gym == nil {
                    Text("These videos have no location. Choose where you climbed.")
                } else if draft.target == nil {
                    Text("Times are taken from the videos: from 10 minutes before the first to 10 minutes after the last" +
                         (zone.identifier == TimeZone.current.identifier ? "." : ", in the gym's local time."))
                }
            }
        }
        .environment(\.timeZone, zone)
        .task(id: draft.unknownPlace.map { "\($0.lat),\($0.lng)" }) {
            guard let p = draft.unknownPlace, draft.placeZone == nil else { return }
            let marks = try? await CLGeocoder().reverseGeocodeLocation(CLLocation(latitude: p.lat, longitude: p.lng))
            if let tz = marks?.first?.timeZone { draft.placeZone = tz }
        }
    }

    private func changeGym(_ id: String) {
        applyGym(id, to: &draft, model: model, sessions: sessions)
    }
}

@MainActor
private struct VideoDraftRow: View {
    @Environment(AppModel.self) private var model
    @Binding var video: VideoDraft
    let gymID: String
    let zone: TimeZone
    let session: ClimbSession?
    let preview: (String) -> Void

    var body: some View {
        let options = model.importGrades(gymID, video.discipline)
        let gym = model.gym(gymID)
        HStack(spacing: 10) {
            Button { preview(video.id) } label: {
                VideoThumbnail(assetID: video.id)
                    .frame(width: 56, height: 64)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
            }
            .accessibilityLabel("Play video filmed at " + video.video.date.formatted(.dateTime.hour().minute(), in: zone))
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 6) {
                    Text(video.video.date.formatted(.dateTime.hour().minute(), in: zone))
                        .font(.subheadline.weight(.semibold).monospacedDigit())
                    Text(Duration.seconds(video.video.duration.rounded()).formatted(.time(pattern: .minuteSecond)))
                        .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
                    if video.alreadyLogged { Pill(text: "Already logged", color: .secondary) }
                }
                if let session, !session.isSameVisit(video.video.date) {
                    Text("Filmed " + video.video.date.formatted(.dateTime.day().month(), in: zone) + ", not on this visit")
                        .font(.caption).foregroundStyle(Color.warn)
                }
                HStack(spacing: 6) {
                    if gym?.type.contains("ropes") == true && gym?.type != "ropes" {
                        Menu {
                            Picker("Discipline", selection: Binding(get: { video.discipline }, set: { d in
                                video.discipline = d
                                if let g = video.grade, !model.importGrades(gymID, d).contains(g) { video.grade = nil }
                            })) {
                                ForEach(Discipline.allCases) { Text($0.title).tag($0) }
                            }
                        } label: { chip(video.discipline == .boulder ? "Boulder" : "Rope", icon: "chevron.up.chevron.down") }
                    }
                    Menu {
                        Picker("Grade", selection: $video.grade) {
                            Text("No grade yet").tag(ImportGrade?.none)
                            ForEach(options, id: \.self) { g in
                                if case .colour(let c) = g {
                                    Label { Text(g.title(video.discipline)) } icon: { ColourSwatch(name: c.name) }.tag(ImportGrade?.some(g))
                                } else {
                                    Text(g.title(video.discipline)).tag(ImportGrade?.some(g))
                                }
                            }
                        }
                    } label: {
                        chip(video.grade?.title(video.discipline) ?? "Grade", icon: "chevron.up.chevron.down",
                             tint: video.grade == nil && video.include ? .warn : .brand)
                    }
                    Menu {
                        Picker("Outcome", selection: $video.result) {
                            ForEach(ClimbResult.allCases) { Label($0.title, systemImage: $0.icon).tag($0) }
                        }
                    } label: { chip(nil, icon: video.result.icon) }
                    .accessibilityLabel("Outcome: " + video.result.title)
                }
                if video.result == .send { AttemptCountField(count: $video.attemptCount) }
            }
            .onChange(of: video.result) { video.attemptCount = nil }
            .opacity(video.include ? 1 : 0.45)
            Spacer(minLength: 0)
            Button { video.include.toggle() } label: {
                Image(systemName: video.include ? "checkmark.circle.fill" : "circle")
                    .font(.title2).foregroundStyle(video.include ? Color.brand : .secondary)
                    .frame(width: 36, height: 44).contentShape(Rectangle())
            }
            .accessibilityLabel(video.include ? "Included" : "Left out")
            .accessibilityHint("Adds or leaves out this video")
        }
        .buttonStyle(.borderless)
    }

    private func chip(_ text: String?, icon: String, tint: Color = .brand) -> some View {
        HStack(spacing: 3) {
            if let text { Text(text).lineLimit(1) }
            Image(systemName: icon).font(.caption2.weight(.bold))
        }
        .font(.subheadline.weight(.semibold))
        .fixedSize()
        .padding(.horizontal, 8).padding(.vertical, 5)
        .background(tint.opacity(0.14), in: Capsule())
        .foregroundStyle(tint)
    }
}

/// A still from the video, from Photos' cache.
private struct VideoThumbnail: View {
    let assetID: String
    @State private var image: UIImage?

    var body: some View {
        ZStack {
            Color.secondary.opacity(0.15)
            if let image { Image(uiImage: image).resizable().scaledToFill() }
            Image(systemName: "play.fill").font(.caption).foregroundStyle(.white).shadow(radius: 2)
        }
        .task(id: assetID) { load() }
    }

    private func load() {
        guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [assetID], options: nil).firstObject else { return }
        let o = PHImageRequestOptions()
        o.deliveryMode = .opportunistic
        o.resizeMode = .fast
        o.isNetworkAccessAllowed = true
        PHImageManager.default().requestImage(for: asset, targetSize: CGSize(width: 200, height: 200),
                                              contentMode: .aspectFill, options: o) { image, _ in
            guard let image else { return }
            Task { @MainActor in self.image = image }
        }
    }
}

/// Plays a picked video, muted, so you can see which climb it is before labelling it.
@MainActor
private struct VideoPreview: View {
    @Environment(\.dismiss) private var dismiss
    let assetID: String
    @State private var player: AVPlayer?
    @State private var failed = false

    var body: some View {
        NavigationStack {
            ZStack {
                Color.black.ignoresSafeArea()
                if let player {
                    VideoPlayer(player: player)
                } else if failed {
                    Text("Couldn't load the video. Check your connection if it's in iCloud.")
                        .foregroundStyle(.white).multilineTextAlignment(.center).padding()
                } else {
                    ProgressView().tint(.white)
                }
            }
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
            .preferredColorScheme(.dark)
        }
        .task { load() }
        .onDisappear { player?.pause() }
    }

    private func load() {
        guard let asset = PHAsset.fetchAssets(withLocalIdentifiers: [assetID], options: nil).firstObject else {
            failed = true
            return
        }
        let options = PHVideoRequestOptions()
        options.isNetworkAccessAllowed = true
        PHImageManager.default().requestPlayerItem(forVideo: asset, options: options) { item, _ in
            Task { @MainActor in
                guard let item else { failed = true; return }
                // Muted and ambient, so it doesn't stop music playing.
                try? AVAudioSession.sharedInstance().setCategory(.ambient)
                let p = AVPlayer(playerItem: item)
                p.isMuted = true
                player = p
                p.play()
            }
        }
    }
}
