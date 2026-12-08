import Foundation
import Observation
import CoreLocation

enum CheapestMode: String, CaseIterable, Identifiable {
    case day, time
    var id: String { rawValue }
    var title: String { self == .day ? "Best price all day" : "At selected time" }
}

/// Where travel times and distances are measured from.
struct Origin: Codable, Equatable {
    static let myLocationLabel = "My location"
    var label: String
    var lat: Double
    var lng: Double
}

/// Which copy of gyms.json the app is showing.
enum DataSource: Equatable {
    case bundled            // built into the app
    case cached(Date)       // last copy downloaded from the website
    case website(Date)      // downloaded from the website this session

    var summary: String {
        switch self {
        case .bundled: return "Built into the app"
        case .cached(let d): return "From the website, " + d.formatted(.relative(presentation: .named))
        case .website(let d): return "From the website, checked " + d.formatted(date: .omitted, time: .shortened)
        }
    }
}

@MainActor
@Observable
final class AppModel {
    /// gyms.json (built in or from the website), plus the gyms you added yourself.
    private(set) var data: ClimbingData
    /// gyms.json alone, as built in or downloaded.
    private var listedData: ClimbingData
    private(set) var dataSource: DataSource
    private(set) var pricer: Pricer
    private var lastDataCheck: Date?
    /// Logos from the copy built into the app, used when a downloaded copy lacks them.
    private let bundledLogos: [String: (url: String, background: String?)]
    /// Colour charts from the copy built into the app, used when a downloaded copy lacks them.
    private let bundledColourGrades: [String: [ColourGrade]]
    private let bundledBoulderGrades: [String: [String]]

    // Filters shared by the Cheapest, Map and Gyms tabs.
    /// The date and time being priced. Follows the clock unless you pick one yourself.
    private(set) var when: Date = .now
    private(set) var whenPinned = false
    var mode: CheapestMode = .day
    var personalPricing = UserDefaults.standard.object(forKey: Keys.personalPricing) as? Bool ?? true {
        didSet {
            UserDefaults.standard.set(personalPricing, forKey: Keys.personalPricing)
            pricer.eligibility = Self.storedEligibility()
        }
    }
    var discounts = AppModel.storedDiscounts() {
        didSet {
            UserDefaults.standard.set(discounts.sorted(), forKey: Keys.discounts)
            if !discounts.isEmpty && !personalPricing { personalPricing = true }
            pricer.eligibility = Self.storedEligibility()
        }
    }
    var concession: Bool { eligibility.discounts.contains(DiscountEligibility.student.rawValue) }
    var typeFilter = ""      // "" | "bouldering" | "ropes"
    var zoneFilter: Int?     // nil = any zone
    var acFilter = ""        // "" | "ac" | "full"
    var favouritesOnly: Bool = UserDefaults.standard.bool(forKey: Keys.favouritesOnly) {
        didSet { UserDefaults.standard.set(favouritesOnly, forKey: Keys.favouritesOnly) }
    }

    // Personal favourites, notes & 1-5 ratings, kept on this device.
    private(set) var favourites: Set<String> = AppModel.load(Keys.favourites) ?? []
    private(set) var notes: [String: String] = AppModel.load(Keys.notes) ?? [:]
    private(set) var ratings: [String: Int] = AppModel.load(Keys.ratings) ?? [:]

    var origin: Origin? = AppModel.load(Keys.origin) {
        didSet {
            AppModel.save(origin, Keys.origin)
            if origin != oldValue { travel = [:]; travelFor = nil; Task { await refreshTravel() } }
        }
    }
    private(set) var travel: [String: Int] = [:]   // gym id -> minutes by public transport
    private(set) var travelLoading = false
    private var travelFor: Origin?
    private var travelFetchedAt: Date?

    private enum Keys {
        static let concession = "concession", notes = "gymNotes", ratings = "gymRatings"
        static let discounts = "discounts", personalPricing = "personalPricing"
        static let origin = "origin", bankHolidays = "bankHolidays"
        static let favourites = "favourites", favouritesOnly = "favouritesOnly"
        static let colourScales = "colourScales"
        static let gender = "gender", homePostcode = "homePostcode"
        static let addedGyms = "addedGyms"
    }

    /// Gyms you added yourself, kept on this phone only (never uploaded or added to gyms.json).
    private(set) var addedGyms: [AddedGym]

    /// For women+ session prices. Kept on this phone only.
    var gender: Gender = Gender(rawValue: UserDefaults.standard.string(forKey: Keys.gender) ?? "") ?? .unset {
        didSet {
            UserDefaults.standard.set(gender.rawValue, forKey: Keys.gender)
            pricer.eligibility = AppModel.storedEligibility()
        }
    }
    /// Where you live, for local-resident prices. Separate from the travel start, and kept on this phone only.
    var homePostcode: String = UserDefaults.standard.string(forKey: Keys.homePostcode) ?? "" {
        didSet {
            UserDefaults.standard.set(homePostcode, forKey: Keys.homePostcode)
            pricer.eligibility = AppModel.storedEligibility()
        }
    }
    var eligibility: Eligibility { pricer.eligibility }

    private static func storedDiscounts() -> Set<String> {
        let d = UserDefaults.standard
        if let saved = d.stringArray(forKey: Keys.discounts) { return Set(saved) }
        return d.bool(forKey: Keys.concession) ? [DiscountEligibility.student.rawValue] : []
    }

    private static func storedEligibility() -> Eligibility {
        let d = UserDefaults.standard
        guard d.object(forKey: Keys.personalPricing) as? Bool != false else { return Eligibility() }
        let g = Gender(rawValue: d.string(forKey: Keys.gender) ?? "") ?? .unset
        return Eligibility(women: g.womenPlus, postcode: d.string(forKey: Keys.homePostcode) ?? "", discounts: storedDiscounts())
    }

    /// Colour grades you've set up yourself, by gym id. They replace the gym's chart from
    /// gyms.json; an empty list means you've removed the gym's colours.
    private(set) var colourScales: [String: [ColourGrade]] = AppModel.load(Keys.colourScales) ?? [:]

    /// The colours to log by at a gym: yours if you've set them, else the gym's chart.
    func colourScale(_ gymID: String) -> [ColourGrade] { colourScales[gymID] ?? gymColourChart(gymID) }

    /// The gym's own chart from gyms.json, falling back to the copy built into the app.
    func gymColourChart(_ gymID: String) -> [ColourGrade] {
        if let chart = gym(gymID)?.colourGrades, !chart.isEmpty { return chart }
        return bundledColourGrades[gymID] ?? []
    }

    /// The gym's own grade labels to log by, easiest first, instead of V or French grades:
    /// those of a gym you added, or a listed gym's own boulder numbers (The Castle's 1–8).
    /// Empty when the gym uses the standard grades.
    func alternateGrades(_ gymID: String, _ discipline: Discipline) -> [String] {
        if let added = addedGym(gymID) { return added.alternateGrades(for: discipline) }
        guard discipline == .boulder else { return [] }
        if let own = gym(gymID)?.boulderGrades, !own.isEmpty { return own }
        return bundledBoulderGrades[gymID] ?? []
    }

    /// The gym's time zone, for showing session and climb times as they were on the wall:
    /// a gym you added abroad keeps its own; every listed gym is in London.
    func timeZone(_ gymID: String) -> TimeZone {
        addedGym(gymID)?.zone ?? Calendar.london.timeZone
    }

    /// You've changed this gym's colours from its chart in gyms.json (or it has no chart).
    func hasOwnColourScale(_ gymID: String) -> Bool { colourScales[gymID] != nil }

    func setColourScale(_ scale: [ColourGrade], for gymID: String) {
        colourScales[gymID] = scale == gymColourChart(gymID) ? nil : scale
        AppModel.save(colourScales, Keys.colourScales)
    }

    /// Go back to the gym's own chart.
    func resetColourScale(_ gymID: String) {
        colourScales[gymID] = nil
        AppModel.save(colourScales, Keys.colourScales)
    }

    func replaceColourScales(_ scales: [String: [ColourGrade]]) {
        colourScales = scales
        AppModel.save(colourScales, Keys.colourScales)
    }

    private static let remoteURL = URL(string: "https://london-climbing-finder.pages.dev/gyms.json")!
    private static var cacheURL: URL {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("gyms.json")
    }

    init() {
        let bundled = try! JSONDecoder().decode(ClimbingData.self, from: Data(
            contentsOf: Bundle.main.url(forResource: "gyms", withExtension: "json")!))
        bundledLogos = Dictionary(uniqueKeysWithValues: bundled.gyms.compactMap { g in
            g.logo.map { (g.id, ($0, g.logoBackground)) }
        })
        bundledColourGrades = Dictionary(uniqueKeysWithValues: bundled.gyms.compactMap { g in
            g.colourGrades.isEmpty ? nil : (g.id, g.colourGrades)
        })
        bundledBoulderGrades = Dictionary(uniqueKeysWithValues: bundled.gyms.compactMap { g in
            g.boulderGrades.isEmpty ? nil : (g.id, g.boulderGrades)
        })
        // Start from the last website download unless this build carries newer research.
        let listed: ClimbingData
        if let d = try? Data(contentsOf: Self.cacheURL),
           let cached = try? JSONDecoder().decode(ClimbingData.self, from: d),
           (cached.meta.lastResearchDate ?? "") >= (bundled.meta.lastResearchDate ?? "") {
            let saved = (try? FileManager.default.attributesOfItem(atPath: Self.cacheURL.path))?[.modificationDate] as? Date
            listed = cached
            dataSource = .cached(saved ?? .now)
        } else {
            listed = bundled
            dataSource = .bundled
        }
        let added: [AddedGym] = AppModel.load(Keys.addedGyms) ?? []
        addedGyms = added
        listedData = listed
        data = AppModel.withAddedGyms(listed, added)
        var bh: Set<String> = AppModel.load(Keys.bankHolidays) ?? []
        if bh.isEmpty, let u = Bundle.main.url(forResource: "bank_holidays", withExtension: "json"),
           let d = try? Data(contentsOf: u) {
            bh = AppModel.parseBankHolidays(d)
        }
        pricer = Pricer(bankHolidays: bh, eligibility: AppModel.storedEligibility())
    }

    var moment: Moment { Moment(when) }
    /// The date and time at a gym, for whether it's open: local time for one you added abroad.
    func localMoment(_ g: Gym) -> Moment { g.isAddedByYou ? addedGym(g.id)?.localMoment(when) ?? moment : moment }
    var dayMoment: Moment { moment.at(0) }
    var isBankHoliday: Bool { pricer.isBankHoliday(moment) }
    var climberLabel: String { personalPricing ? "Personalised" : "Adult" }

    var filtersActive: Bool { !typeFilter.isEmpty || zoneFilter != nil || !acFilter.isEmpty || favouritesOnly }
    var zones: [Int] { Array(Set(data.gyms.filter { !$0.isAddedByYou }.map(\.zone))).sorted() }   // added gyms have no zone

    func matchesFilters(_ g: Gym) -> Bool {
        if favouritesOnly && !favourites.contains(g.id) { return false }
        if !typeFilter.isEmpty && !g.type.contains(typeFilter) { return false }
        if let z = zoneFilter, g.zone != z { return false }
        return g.matchesAC(acFilter)
    }

    func clearFilters() { typeFilter = ""; zoneFilter = nil; acFilter = ""; favouritesOnly = false }

    func gym(_ id: String) -> Gym? { data.gyms.first { $0.id == id } }

    func logo(for g: Gym) -> (url: String, background: String?)? {
        g.logo.map { ($0, g.logoBackground) } ?? bundledLogos[g.id]
    }

    // MARK: Date & time

    /// A date or time you picked stays put until you tap Now or the day has passed.
    func pickWhen(_ date: Date) { when = date; whenPinned = true }

    func resetToNow() { when = .now; whenPinned = false }

    /// Called every minute and whenever the app comes back to the screen.
    func followClock() {
        if !whenPinned || Moment(when).ymd < Moment(.now).ymd { resetToNow() }
    }

    func becameActive() async {
        followClock()
        if let t = travelFetchedAt, Date.now.timeIntervalSince(t) > 3600 { travel = [:] }  // departures move on
        await refreshData()
        await refreshMyLocation()
        await refreshTravel()
    }

    // MARK: Cheapest ranking

    struct Ranked: Identifiable {
        let gym: Gym
        let price: Double
        let label: String
        let kind: PriceKind
        let when: String
        let alts: [DealOption]
        var id: String { gym.id }
    }

    /// Everything `cheapest()` depends on. Reading these in `cheapest()` also keeps SwiftUI
    /// watching them, so a view still updates when any of them changes.
    private struct CheapestKey: Equatable {
        let source: DataSource, mode: CheapestMode, moment: Moment, concession: Bool
        let typeFilter: String, zoneFilter: Int?, acFilter: String, favouritesOnly: Bool, favourites: Set<String>
        let bankHolidays: Set<String>, eligibility: Eligibility, addedGyms: [AddedGym]
    }
    /// Pricing every gym for a day takes tens of milliseconds, so the last result is kept until
    /// something it depends on changes. Without this, tapping a gym on the map re-priced them all.
    @ObservationIgnored private var cheapestCache: (key: CheapestKey, rows: [Ranked])?

    func cheapest() -> [Ranked] {
        let key = CheapestKey(source: dataSource, mode: mode, moment: mode == .day ? dayMoment : moment, concession: concession,
                              typeFilter: typeFilter, zoneFilter: zoneFilter, acFilter: acFilter, favouritesOnly: favouritesOnly,
                              favourites: favourites, bankHolidays: pricer.bankHolidays, eligibility: pricer.eligibility,
                              addedGyms: addedGyms)
        if let c = cheapestCache, c.key == key { return c.rows }
        let rows = rankCheapest()
        cheapestCache = (key, rows)
        return rows
    }

    private func rankCheapest() -> [Ranked] {
        var rows: [Ranked] = []
        // Gyms you added outside London are only priced on their own page.
        for g in data.gyms where matchesFilters(g) && g.temporarilyClosed == nil && !g.outsideLondon {
            switch mode {
            case .day:
                if g.closedAllDay(dayMoment) { continue }   // shut all day, e.g. Mount Palace on Mondays or Christmas
                guard let b = pricer.bestOnDay(g, dayMoment, conc: concession) else { continue }
                var seen: Set<String> = [String(format: "%.2f", b.price)], alts: [DealOption] = []
                for o in pricer.slotsOnDay(g, dayMoment, conc: concession) {
                    let k = String(format: "%.2f", o.price)
                    if seen.contains(k) { continue }
                    seen.insert(k); alts.append(o)
                    if alts.count >= 2 { break }
                }
                rows.append(Ranked(gym: g, price: b.price, label: b.label, kind: b.kind, when: b.when, alts: alts))
            case .time:
                let r = pricer.applicable(g, moment, conc: concession)
                guard let p = r.price else { continue }
                rows.append(Ranked(gym: g, price: p, label: r.label, kind: r.kind,
                                   when: pricer.windowForTime(g, moment, conc: concession), alts: []))
            }
        }
        return rows.enumerated().sorted { ($0.element.price, $0.offset) < ($1.element.price, $1.offset) }.map(\.element)
    }

    // MARK: Favourites, notes & ratings

    func isFavourite(_ id: String) -> Bool { favourites.contains(id) }

    func toggleFavourite(_ id: String) {
        if favourites.remove(id) == nil { favourites.insert(id) }
        AppModel.save(favourites, Keys.favourites)
    }

    func setNote(_ text: String, for id: String) {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        notes[id] = t.isEmpty ? nil : t
        AppModel.save(notes, Keys.notes)
    }

    func setRating(_ r: Int, for id: String) {
        ratings[id] = r == 0 ? nil : r
        AppModel.save(ratings, Keys.ratings)
    }

    // MARK: Gyms you added yourself

    private static func withAddedGyms(_ listed: ClimbingData, _ added: [AddedGym]) -> ClimbingData {
        var d = listed
        d.gyms = AddedGym.merge(listed.gyms, added)
        return d
    }

    func addedGym(_ id: String) -> AddedGym? { addedGyms.first { $0.id == id } }

    /// Ids in use, so a new gym never takes one from gyms.json or one of yours.
    var takenGymIDs: Set<String> { Set(listedData.gyms.map(\.id) + addedGyms.map(\.id)) }

    /// Adds the gym, or replaces the one you're editing (same id).
    func saveAddedGym(_ g: AddedGym) {
        guard g.isValid else { return }
        let moved = addedGym(g.id).map { $0.lat != g.lat || $0.lng != g.lng || $0.postcode != g.postcode } ?? false
        if let i = addedGyms.firstIndex(where: { $0.id == g.id }) { addedGyms[i] = g } else { addedGyms.append(g) }
        storeAddedGyms()
        if moved { travel[g.id] = nil }
        Task { await refreshTravel() }
    }

    /// Deletes the gym and your favourite, note and rating for it. Logged visits stay in the logbook.
    func deleteAddedGym(_ id: String) {
        addedGyms.removeAll { $0.id == id }
        storeAddedGyms()
        if favourites.remove(id) != nil { AppModel.save(favourites, Keys.favourites) }
        setNote("", for: id)
        setRating(0, for: id)
        travel[id] = nil
    }

    /// Adds gyms from a logbook backup that aren't on this phone yet. Returns how many.
    @discardableResult
    func restoreAddedGyms(_ fromBackup: [AddedGym]?) -> Int {
        let merged = AddedGym.mergeFromBackup(addedGyms, fromBackup)
        let n = merged.count - addedGyms.count
        if n > 0 { addedGyms = merged; storeAddedGyms(); Task { await refreshTravel() } }
        return n
    }

    private func storeAddedGyms() {
        AppModel.save(addedGyms.isEmpty ? nil : addedGyms, Keys.addedGyms)
        data = AppModel.withAddedGyms(listedData, addedGyms)
    }

    // MARK: Live prices (gyms.json from the website, cached for offline use)

    /// Downloads the deployed gyms.json; keeps the current copy if that fails.
    /// Checks at most every 30 minutes unless `force` (pull to refresh).
    func refreshData(force: Bool = false) async {
        if !force, let last = lastDataCheck, Date.now.timeIntervalSince(last) < 1800 { return }
        var req = URLRequest(url: Self.remoteURL)
        req.cachePolicy = .reloadIgnoringLocalCacheData
        req.timeoutInterval = 15
        guard let (d, resp) = try? await URLSession.shared.data(for: req),
              (resp as? HTTPURLResponse)?.statusCode == 200,
              let fresh = try? JSONDecoder().decode(ClimbingData.self, from: d), !fresh.gyms.isEmpty else { return }
        lastDataCheck = .now
        // Never swap in a website copy older than the data we already have (e.g. a
        // build carrying a new gym before the site is redeployed).
        guard (fresh.meta.lastResearchDate ?? "") >= (listedData.meta.lastResearchDate ?? "") else { return }
        listedData = fresh
        data = AppModel.withAddedGyms(fresh, addedGyms)
        dataSource = .website(.now)
        try? FileManager.default.createDirectory(at: Self.cacheURL.deletingLastPathComponent(),
                                                 withIntermediateDirectories: true)
        try? d.write(to: Self.cacheURL, options: .atomic)
    }

    // MARK: Location, distance & travel

    func distanceKm(_ g: Gym) -> Double? {
        origin.map { haversineKm(($0.lat, $0.lng), (g.lat, g.lng)) }
    }

    func travelText(_ g: Gym) -> String? {
        guard origin != nil else { return nil }
        if let m = travel[g.id] { return "\(m) min" }
        return travelLoading ? "…" : nil
    }

    /// Public-transport journey time to every gym via the free TfL Journey Planner.
    /// Only fetches gyms still missing a time, so a failed lookup is retried next time.
    func refreshTravel() async {
        guard let o = origin, !travelLoading else { return }
        if travelFor != o { travel = [:]; travelFor = o }
        let missing = data.gyms.filter { travel[$0.id] == nil && !$0.outsideLondon }   // TfL only plans London journeys
        guard !missing.isEmpty else { return }
        travelLoading = true
        let results = await TravelService.journeyMinutes(from: o, to: missing)
        if origin == o {
            if travel.isEmpty { travelFetchedAt = .now }
            travel.merge(results) { $1 }
        }
        travelLoading = false
        if origin != o { await refreshTravel() }   // location changed while we were fetching
    }

    /// Keeps "My location" current when you've moved, without asking for permission again.
    func refreshMyLocation() async {
        guard let o = origin, o.label == Origin.myLocationLabel, LocationService.shared.isAuthorized,
              let l = try? await LocationService.shared.currentLocation() else { return }
        let here = (l.coordinate.latitude, l.coordinate.longitude)
        if haversineKm((o.lat, o.lng), here) > 0.3 {
            origin = Origin(label: Origin.myLocationLabel, lat: here.0, lng: here.1)
        }
    }

    // MARK: Bank holidays (England & Wales, live from gov.uk, cached)

    func refreshBankHolidays() async {
        guard let url = URL(string: "https://www.gov.uk/bank-holidays.json"),
              let (d, _) = try? await URLSession.shared.data(from: url) else { return }
        let set = AppModel.parseBankHolidays(d)
        if !set.isEmpty { pricer.bankHolidays = set; AppModel.save(set, Keys.bankHolidays) }
    }

    nonisolated static func parseBankHolidays(_ d: Data) -> Set<String> {
        struct Feed: Decodable {
            struct Division: Decodable { struct Event: Decodable { let date: String }; let events: [Event] }
            let ew: Division
            enum CodingKeys: String, CodingKey { case ew = "england-and-wales" }
        }
        guard let f = try? JSONDecoder().decode(Feed.self, from: d) else { return [] }
        return Set(f.ew.events.map(\.date))
    }

    // MARK: Persistence

    nonisolated private static func load<T: Decodable>(_ key: String) -> T? {
        UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(T.self, from: $0) }
    }

    nonisolated private static func save<T: Encodable>(_ value: T?, _ key: String) {
        guard let value else { UserDefaults.standard.removeObject(forKey: key); return }
        UserDefaults.standard.set(try? JSONEncoder().encode(value), forKey: key)
    }
}

enum Gender: String, CaseIterable, Identifiable {
    case unset = "", man, woman, nonBinary = "non-binary"
    var id: String { rawValue }
    var title: String {
        switch self {
        case .unset: return "Not set"
        case .man: return "Male"
        case .woman: return "Female"
        case .nonBinary: return "Non-binary"
        }
    }
    /// Women+ sessions are for women, and usually trans and non-binary climbers too.
    var womenPlus: Bool { self == .woman || self == .nonBinary }
}
