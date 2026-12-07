import Foundation

// Climb videos and the time they were filmed: logging climbs from videos picked in Photos,
// and grouping videos into the sessions they look like. Photos itself is only used by the
// views (VideoImportView), so this stays testable on its own.

/// A video picked from Photos: when and where it was filmed.
struct PickedVideo: Identifiable, Hashable {
    /// The Photos local identifier.
    let id: String
    let date: Date
    var lat: Double?
    var lng: Double?
    var duration: TimeInterval = 0

    var end: Date { date.addingTimeInterval(duration) }
}

/// Videos that look like one session: filmed at one gym, with no long break between them.
struct VideoSessionPlan {
    /// The gym the videos were filmed at, if their locations put them at one.
    var gymID: String?
    var videos: [PickedVideo]
    var start: Date
    var end: Date
}

enum VideoSessions {
    /// A break this long between two videos starts a new session.
    static let gap: TimeInterval = 3 * 3600
    /// A video filmed this close to a gym counts as filmed there.
    static let nearKm = 1.0
    /// A session is taken to start this long before its first video and end this long after its last.
    static let padding: TimeInterval = 10 * 60
    /// A video filmed this far outside a session's times is from another visit, so a climb
    /// linked to it isn't moved to it.
    static let sameVisit: TimeInterval = 12 * 3600

    /// The nearest gym within `nearKm` of where the video was filmed.
    static func gym(for video: PickedVideo, in gyms: [Gym]) -> String? {
        guard let lat = video.lat, let lng = video.lng else { return nil }
        return gyms.map { ($0.id, haversineKm((lat, lng), ($0.lat, $0.lng))) }
            .filter { $0.1 <= nearKm }.min { $0.1 < $1.1 }?.0
    }

    /// Groups videos into sessions, oldest first. A new session starts after a break of `gap`,
    /// or when two videos with known places were filmed at different gyms. A video with no
    /// place joins the session it was filmed in.
    static func plan(_ videos: [PickedVideo], gyms: [Gym], now: Date = .now) -> [VideoSessionPlan] {
        var groups: [[(video: PickedVideo, gym: String?)]] = []
        var lastEnd: Date?
        for v in videos.sorted(by: { $0.date < $1.date }) {
            let here = gym(for: v, in: gyms)
            let groupGym = groups.last?.compactMap(\.gym).last
            if let lastEnd, v.date.timeIntervalSince(lastEnd) <= gap,
               here == nil || groupGym == nil || here == groupGym {
                groups[groups.count - 1].append((v, here))
            } else {
                groups.append([(v, here)])
            }
            lastEnd = max(lastEnd ?? v.end, v.end)
        }
        return groups.map { g in
            let vids = g.map(\.video)
            // The gym most of its videos were filmed at.
            let counts = Dictionary(grouping: g.compactMap(\.gym), by: { $0 }).mapValues(\.count)
            let gymID = counts.max { ($0.value, $1.key) < ($1.value, $0.key) }?.key
            let first = vids[0].date, last = vids.map(\.end).max()!
            return VideoSessionPlan(gymID: gymID, videos: vids, start: first.addingTimeInterval(-padding),
                                    end: max(first, min(last.addingTimeInterval(padding), now)))
        }
    }

    /// A session already in the logbook at this gym that these times overlap (allowing a
    /// `gap` either side), so its videos are added there rather than as a second visit.
    static func existingSession(gymID: String, start: Date, end: Date, in sessions: [ClimbSession]) -> ClimbSession? {
        sessions.filter { s in
            s.gymID == gymID && s.start <= end.addingTimeInterval(gap) && (s.end ?? .now) >= start.addingTimeInterval(-gap)
        }.min { abs($0.start.timeIntervalSince(start)) < abs($1.start.timeIntervalSince(start)) }
    }
}

extension ClimbSession {
    /// Whether a video filmed then belongs to this visit (within `sameVisit` of its times).
    func isSameVisit(_ date: Date) -> Bool {
        date >= start.addingTimeInterval(-VideoSessions.sameVisit)
            && date <= (end ?? .now).addingTimeInterval(VideoSessions.sameVisit)
    }

    /// Logs the climb at the time its video was filmed, widening the session's times to cover
    /// it. A video from another visit leaves the climb's time alone; returns whether it moved.
    @discardableResult
    func place(_ climb: Climb, filmedAt date: Date) -> Bool {
        guard isSameVisit(date) else { return false }
        if abs(climb.loggedAt.timeIntervalSince(date)) >= 1 { climb.loggedAt = date }
        if date < start { start = date }
        if let end, date > end { self.end = date }
        return true
    }
}

extension Date {
    /// Formatted as the clock on the wall read: in the gym's time zone, not the phone's.
    func formatted(_ style: Date.FormatStyle, in zone: TimeZone) -> String {
        var s = style
        s.timeZone = zone
        return formatted(s)
    }
}
