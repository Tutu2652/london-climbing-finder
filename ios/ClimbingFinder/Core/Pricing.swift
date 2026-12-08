import Foundation

// Price logic. Mirrors assets/app.js (which mirrors london_climbing_prices.py);
// tests/test_pricing.py checks all three agree for every gym.

let weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

/// A wall-clock moment in London: the calendar day plus minutes since midnight.
/// Kept separate from `Date` so pricing never depends on time-zone arithmetic.
struct Moment: Hashable {
    let year: Int, month: Int, day: Int
    let minutes: Int

    init(year: Int, month: Int, day: Int, minutes: Int = 0) {
        self.year = year; self.month = month; self.day = day; self.minutes = minutes
    }

    init(_ date: Date, calendar: Calendar = .london) {
        let c = calendar.dateComponents([.year, .month, .day, .hour, .minute], from: date)
        self.init(year: c.year!, month: c.month!, day: c.day!, minutes: c.hour! * 60 + c.minute!)
    }

    func at(_ minutes: Int) -> Moment { Moment(year: year, month: month, day: day, minutes: minutes) }

    var ymd: String { String(format: "%04d-%02d-%02d", year, month, day) }

    /// 0 = Monday ... 6 = Sunday.
    var weekdayIndex: Int {
        var c = DateComponents(); c.year = year; c.month = month; c.day = day; c.hour = 12
        let cal = Calendar.london
        let wd = cal.component(.weekday, from: cal.date(from: c)!)   // Sun = 1
        return (wd + 5) % 7
    }
    var weekday: String { weekdays[weekdayIndex] }
}

extension Calendar {
    static let london: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(identifier: "Europe/London")!
        c.locale = Locale(identifier: "en_GB")
        return c
    }()
}

func toMin(_ s: String) -> Int {
    let p = s.split(separator: ":").compactMap { Int($0) }
    return p[0] * 60 + p[1]
}

func hhmm(_ m: Int) -> String { String(format: "%02d:%02d", m / 60, m % 60) }

func inWindow(_ day: String, _ mins: Int, days: [String], start: String, end: String) -> Bool {
    days.contains(day) && toMin(start) <= mins && mins < toMin(end)
}

enum PriceKind { case peak, off, magic, none }

struct PriceResult {
    let price: Double?
    let label: String
    let kind: PriceKind
}

struct DayBest {
    let price: Double
    let label: String
    let kind: PriceKind
    let when: String
}

struct DealOption {
    let price: Double
    let label: String
    let when: String
}

enum DiscountEligibility: String, CaseIterable, Identifiable {
    case student, apprentice, teacher, nhs, emergencyServices = "emergency_services", fireAndRescue = "emergency_services_fire"
    case blueLight = "blue_light", mountainRescue = "mountain_rescue", armedForces = "armed_forces"
    case age11To15 = "age_11_15", age16To17 = "age_16_17", age60To64 = "age_60_64", age65Plus = "age_65_plus"
    case disabled, paraclimber, stepFree = "step_free", carer, blueBadge = "blue_badge"
    case universalCredit = "universal_credit", unemployed, jsa, pip, dla
    case attendanceAllowance = "attendance_allowance", workingTaxCredit = "working_tax_credit", meansTested = "means_tested"
    case bmcMember = "bmc_member", teamGB = "team_gb"

    var id: String { rawValue }
    static let ageOptions: [Self] = [.age11To15, .age16To17, .age60To64, .age65Plus]

    var title: String {
        switch self {
        case .student: "Student"
        case .apprentice: "Apprentice"
        case .teacher: "Teacher"
        case .nhs: "NHS staff"
        case .emergencyServices: "Police or ambulance staff"
        case .fireAndRescue: "Fire and Rescue staff"
        case .blueLight: "Blue Light Card"
        case .mountainRescue: "Mountain rescue"
        case .armedForces: "Armed forces"
        case .age11To15: "11–15"
        case .age16To17: "16–17"
        case .age60To64: "60–64"
        case .age65Plus: "65+"
        case .disabled: "Disabled climber"
        case .paraclimber: "Paraclimber"
        case .stepFree: "Cannot safely use stairs"
        case .carer: "Carer"
        case .blueBadge: "Blue Badge"
        case .universalCredit: "Universal Credit"
        case .unemployed: "Registered unemployed"
        case .jsa: "Jobseeker’s Allowance"
        case .pip: "Personal Independence Payment"
        case .dla: "Disability Living Allowance"
        case .attendanceAllowance: "Attendance Allowance"
        case .workingTaxCredit: "Working Tax Credit"
        case .meansTested: "Other means-tested benefits"
        case .bmcMember: "BMC member"
        case .teamGB: "Team GB"
        }
    }
}

/// The climber's eligibility, saved in More → Prices for you.
struct Eligibility: Equatable {
    var women = false
    var postcode = ""
    var discounts: Set<String> = []

    var concessionCategories: Set<String> {
        var categories = discounts
        if discounts.contains(DiscountEligibility.fireAndRescue.rawValue) {
            categories.insert(DiscountEligibility.emergencyServices.rawValue)
        }
        if categories.contains(DiscountEligibility.emergencyServices.rawValue),
           categories.contains(DiscountEligibility.blueLight.rawValue) {
            categories.insert("blue_light_emergency")
        }
        return categories
    }

    /// The postcode district ("SE16" from "se16 4dg" or "SE16"), or nil if too short.
    var district: String? {
        let c = postcode.uppercased().filter { $0.isLetter || $0.isNumber }
        guard c.count >= 2 else { return nil }
        return c.count >= 5 ? String(c.dropLast(3)) : c
    }

    func allows(_ s: MagicSlot) -> Bool {
        if s.womenOnly && !women { return false }
        if !s.eligibleFor.isEmpty && discounts.isDisjoint(with: s.eligibleFor) { return false }
        if !s.postcodes.isEmpty {
            guard let d = district, s.postcodes.contains(d) else { return false }
        }
        return true
    }
}

extension Gym {
    /// Hours on a date set apart in `date_hours` (Christmas, say): [open, close], [] when the
    /// gym is shut that day, or nil when its normal week applies.
    func datedHours(_ date: Moment) -> [String]? { dateHours[date.ymd] }

    /// [open, close] on this date, or nil if the gym is shut (or lists no hours).
    func hoursOn(_ date: Moment) -> [String]? {
        if let d = datedHours(date) { return d.count == 2 ? d : nil }
        guard let t = (temporaryHours ?? hours)[date.weekday], t.count == 2 else { return nil }
        return t
    }

    /// Shut all day: temporarily closed, shut by dated hours, or no normal hours that weekday
    /// (e.g. Mount Palace on Mondays). Dated hours win over the normal week.
    func closedAllDay(_ date: Moment) -> Bool {
        if temporarilyClosed != nil { return true }
        if let d = datedHours(date) { return d.count != 2 }
        return !hours.isEmpty && hours[date.weekday] == nil
    }

    /// Dated hours from `today` to `days` ahead, in date order.
    func upcomingDatedHours(from today: Moment, days: Int = 60) -> [DatedHours] {
        let from = today.ymd, to = today.adding(days: days).ymd
        return dateHours.keys.sorted().filter { $0 >= from && $0 <= to }.compactMap { k in
            let p = k.split(separator: "-").compactMap { Int($0) }
            guard p.count == 3 else { return nil }
            return DatedHours(day: Moment(year: p[0], month: p[1], day: p[2]), hours: dateHours[k]!)
        }
    }

    /// Every cheap slot this climber can get: the open ones plus restricted ones they qualify for.
    func slots(_ e: Eligibility) -> [MagicSlot] { magicSlots + restrictedSlots.filter(e.allows) }
}

/// One entry of `date_hours`: the day and its [open, close], or [] when shut.
struct DatedHours: Hashable {
    let day: Moment
    let hours: [String]
}

/// Holds the bank-holiday set and the climber's eligibility the pricing consults.
struct Pricer {
    var bankHolidays: Set<String> = []
    var eligibility = Eligibility()

    func isBankHoliday(_ m: Moment) -> Bool { bankHolidays.contains(m.ymd) }

    func applicable(_ gym: Gym, _ when: Moment, conc: Bool) -> PriceResult {
        let day = when.weekday, mins = when.minutes, p = gym.payg
        let bh = isBankHoliday(when)
        // On a date with dated hours, a price only counts while the gym is open.
        if let d = gym.datedHours(when), !(d.count == 2 && toMin(d[0]) <= mins && mins < toMin(d[1])) {
            return PriceResult(price: nil, label: "no data", kind: .none)
        }
        var bestMagic: (Double, String)?
        for s in gym.slots(eligibility) where inWindow(day, mins, days: s.days, start: s.start, end: s.end) {
            if let months = s.months, !months.contains(when.month) { continue }
            if s.exceptBankHolidays && bh { continue }
            let lbl = s.label
            if s.isConcession && !conc && !eligibility.discounts.contains(DiscountEligibility.student.rawValue) { continue }
            if lbl.range(of: "board[- ]?only", options: [.regularExpression, .caseInsensitive]) != nil { continue }
            let full = !s.eligibleFor.isEmpty || lbl.range(of: "off[- ]?peak", options: [.regularExpression, .caseInsensitive]) != nil
                ? lbl + (s.prebook ? " (pre-book)" : "")
                : "super off-peak (" + lbl + (s.prebook ? ", pre-book" : "") + ")"
            if bestMagic == nil || s.price < bestMagic!.0 { bestMagic = (s.price, full) }
        }
        if eligibility.discounts.isEmpty, let m = bestMagic {
            return PriceResult(price: m.0, label: m.1, kind: .magic)
        }
        let wins = gym.offpeakWindows
        let isOff = wins.contains { inWindow(day, mins, days: $0.days, start: $0.start, end: $0.end) && !($0.exceptBankHolidays && bh) }
        let concOnly = wins.contains { $0.concessionOnly }
        func basePrice(peak: Double?, off: Double?, label: String) -> PriceResult {
            if isOff, let off { return PriceResult(price: off, label: label + "off-peak", kind: .off) }
            if let peak { return PriceResult(price: peak, label: label + "peak", kind: .peak) }
            if let off, wins.isEmpty { return PriceResult(price: off, label: label + "off-peak", kind: .off) }
            return PriceResult(price: nil, label: "no data", kind: .none)
        }
        let adult = basePrice(peak: p.adultPeak, off: concOnly ? nil : p.adultOffpeak, label: "")
        let eligible = gym.hasConcession(conc: conc, eligibility: eligibility)
        let concession = eligible
            ? basePrice(peak: p.concessionPeak, off: p.concessionOffpeak, label: eligibility.discounts.isEmpty ? "" : "concession ")
            : adult
        if eligibility.discounts.isEmpty { return concession }
        let standard = (concession.price ?? .infinity) < (adult.price ?? .infinity) ? concession : adult
        if let m = bestMagic, m.0 <= (standard.price ?? .infinity) {
            return PriceResult(price: m.0, label: m.1, kind: .magic)
        }
        return standard
    }

    /// Price each stretch once. A boundary between grid points takes effect at the next sample.
    private func priceBoundaries(_ gym: Gym, _ date: Moment, from start: Int, to end: Int, step: Int) -> [Int] {
        precondition(step != 0)
        guard start < end && step > 0 else { return [] }
        if step >= end - start { return [start, end] }
        var boundaries: Set<Int> = [start, end]
        func add(_ time: String) {
            let minute = toMin(time)
            guard start < minute && minute < end else { return }
            let sample = start + (minute - start + step - 1) / step * step
            if sample < end { boundaries.insert(sample) }
        }
        let day = date.weekday
        for w in gym.offpeakWindows where w.days.contains(day) { add(w.start); add(w.end) }
        for s in gym.slots(eligibility) where s.days.contains(day) { add(s.start); add(s.end) }
        for time in gym.datedHours(date) ?? [] { add(time) }
        return boundaries.sorted()
    }

    /// Cheapest price achievable any time on the day, and the window(s) it applies.
    func bestOnDay(_ gym: Gym, _ date: Moment, conc: Bool, step: Int = 15) -> DayBest? {
        let boundaries = priceBoundaries(gym, date, from: 0, to: 24 * 60, step: step)
        var samples: [(start: Int, end: Int, price: Double, label: String, kind: PriceKind)] = []
        for (start, end) in zip(boundaries, boundaries.dropFirst()) {
            let r = applicable(gym, date.at(start), conc: conc)
            if let price = r.price { samples.append((start, end, price, r.label, r.kind)) }
        }
        guard let first = samples.min(by: { $0.price < $1.price }) else { return nil }
        var ranges: [(Int, Int)] = [], cur: (Int, Int)?
        for s in samples {
            if s.price == first.price { cur = (cur?.0 ?? s.start, s.end) }
            else if let c = cur { ranges.append(c); cur = nil }
        }
        if let c = cur { ranges.append(c) }
        let when: String
        if ranges.count == 1 && ranges[0].0 == 0 && ranges[0].1 == 24 * 60 { when = "any time" }
        else { when = ranges.map { hhmm($0.0) + "-" + hhmm(min($0.1, 24 * 60 - 1)) }.joined(separator: "; ") }
        return DayBest(price: first.price, label: first.label, kind: first.kind, when: when)
    }

    /// Every distinct deal option on the day (magic slots + off-peak), cheapest first.
    func slotsOnDay(_ gym: Gym, _ when: Moment, conc: Bool) -> [DealOption] {
        let day = when.weekday, bh = isBankHoliday(when), p = gym.payg
        // On a date with dated hours, deals that fall outside the opening hours are dropped.
        let dated = gym.datedHours(when)
        let fits = { (start: String, end: String) -> Bool in
            guard let d = dated else { return true }
            return d.count == 2 && start < d[1] && end > d[0]
        }
        var opts: [DealOption] = []
        for s in gym.slots(eligibility) where s.days.contains(day) && fits(s.start, s.end) {
            if let months = s.months, !months.contains(when.month) { continue }
            if s.exceptBankHolidays && bh { continue }
            if s.isConcession && !conc && !eligibility.discounts.contains(DiscountEligibility.student.rawValue) { continue }
            let w = s.isAllDay ? "any time" : (s.start + "-" + s.end) + (s.prebook ? " (pre-book)" : "")
            opts.append(DealOption(price: s.price, label: s.label.replacingFirst(" (concession)", with: ""), when: w))
        }
        let wins = gym.offpeakWindows
        let w = wins.first { $0.days.contains(day) && !($0.exceptBankHolidays && bh) }
        let concOnly = wins.contains { $0.concessionOnly }
        let eligible = gym.hasConcession(conc: conc, eligibility: eligibility)
        let adultOff = concOnly ? nil : p.adultOffpeak
        let off = eligibility.discounts.isEmpty && conc ? (p.concessionOffpeak ?? p.adultOffpeak)
            : [adultOff, eligible ? p.concessionOffpeak : nil].compactMap { $0 }.min()
        if let w, let off, fits(w.start, w.end) { opts.append(DealOption(price: off, label: "off-peak", when: w.start + "-" + w.end)) }
        return opts.enumerated().sorted { ($0.element.price, $0.offset) < ($1.element.price, $1.offset) }.map(\.element)
    }

    /// The contiguous window on the day during which the price at `when` stays available.
    func windowForTime(_ gym: Gym, _ when: Moment, conc: Bool, step: Int = 15) -> String {
        let target = applicable(gym, when, conc: conc)
        guard target.price != nil else { return "" }
        let same = { (m: Int) -> Bool in
            let r = applicable(gym, when.at(m), conc: conc)
            return r.price == target.price && r.label == target.label
        }
        let m0 = (when.minutes / step) * step
        var lo = m0, hi = m0
        while lo - step >= 0 && same(lo - step) { lo -= step }
        while hi + step < 24 * 60 && same(hi + step) { hi += step }
        if lo <= 0 && hi >= 24 * 60 - step { return "any time" }
        return hhmm(lo) + "-" + hhmm(min(hi + step, 24 * 60 - 1))
    }
}

// MARK: - Prices through the week

/// A stretch of one day's opening time at one price, for the gym page's week grid.
struct PriceBand: Hashable {
    let day: Moment
    let start: Int, end: Int
    let price: Double
    let label: String
    let kind: PriceKind
}

extension Moment {
    /// The same time of day `n` days later (or earlier, if negative).
    func adding(days n: Int) -> Moment {
        var c = DateComponents(); c.year = year; c.month = month; c.day = day + n; c.hour = 12
        let cal = Calendar.london
        let d = cal.dateComponents([.year, .month, .day], from: cal.date(from: c)!)
        return Moment(year: d.year!, month: d.month!, day: d.day!, minutes: minutes)
    }

    /// "Thu 24 Dec".
    var shortLabel: String {
        var c = DateComponents(); c.year = year; c.month = month; c.day = day; c.hour = 12
        let cal = Calendar.london
        let f = DateFormatter()
        f.calendar = cal; f.timeZone = cal.timeZone; f.locale = cal.locale
        f.dateFormat = "EEE d MMM"
        return f.string(from: cal.date(from: c)!)
    }

    /// Monday to Sunday of the week this day falls in, each at midnight.
    var week: [Moment] { (0..<7).map { adding(days: $0 - weekdayIndex).at(0) } }
}

extension Pricer {
    /// The day's opening hours split into bands of one price each; empty if the gym is shut.
    /// Mirrors `week_bands` in london_climbing_prices.py, but for a real date.
    func dayBands(_ gym: Gym, _ date: Moment, conc: Bool, step: Int = 15) -> [PriceBand] {
        guard let t = gym.hoursOn(date) else { return [] }
        let boundaries = priceBoundaries(gym, date, from: toMin(t[0]), to: toMin(t[1]), step: step)
        var bands: [PriceBand] = []
        for (m, end) in zip(boundaries, boundaries.dropFirst()) {
            let r = applicable(gym, date.at(m), conc: conc)
            guard let price = r.price else { continue }
            if let last = bands.last, last.end == m, last.price == price, last.label == r.label {
                bands[bands.count - 1] = PriceBand(day: last.day, start: last.start, end: end, price: price, label: r.label, kind: r.kind)
            } else {
                bands.append(PriceBand(day: date.at(0), start: m, end: end, price: price, label: r.label, kind: r.kind))
            }
        }
        return bands
    }
}

/// £8 rather than £8.00, to fit inside a week-grid block; pence are kept (£10.50).
func shortPrice(_ p: Double) -> String {
    p == p.rounded() ? "£" + String(Int(p)) : formatPrice(p)
}

// MARK: - Display helpers (mirror the site's view code)

func formatPrice(_ p: Double?) -> String {
    guard let p else { return "n/a" }
    return "£" + String(format: "%.2f", p)
}

extension String {
    func replacingFirst(_ target: String, with replacement: String) -> String {
        guard let r = range(of: target) else { return self }
        return replacingCharacters(in: r, with: replacement)
    }
}

/// [Mon,Tue,Wed,Thu,Fri] -> "Mon-Fri"; [Mon,Fri] -> "Mon,Fri".
func formatDays(_ days: [String]) -> String {
    let ds = days.sorted { (weekdays.firstIndex(of: $0) ?? 9) < (weekdays.firstIndex(of: $1) ?? 9) }
    var runs: [[Int]] = []
    for d in ds {
        guard let i = weekdays.firstIndex(of: d) else { continue }
        if let last = runs.last?.last, i == last + 1 { runs[runs.count - 1].append(i) } else { runs.append([i]) }
    }
    return runs.map { r in r.count >= 3 ? weekdays[r.first!] + "-" + weekdays[r.last!] : r.map { weekdays[$0] }.joined(separator: ",") }
        .joined(separator: ",")
}

struct OpenState {
    let open: Bool
    let text: String
}

extension Gym {
    var acLevel: String { ac ?? "none" }

    func matchesAC(_ filter: String) -> Bool {
        if filter.isEmpty { return true }
        if filter == "full" { return acLevel == "full" }
        return acLevel != "none"
    }

    var shortName: String {
        name.replacingFirst(" (LCC)", with: "")
            .replacingFirst("Climbing District - ", with: "")
            .replacingFirst("City Bouldering ", with: "")
            .replacingFirst("The Font ", with: "Font ")
            .replacingFirst(" (City Bouldering)", with: "")
    }

    var typeLabel: String { type.replacingOccurrences(of: "+", with: " + ") }

    var instagramURL: URL? { instagram.flatMap { URL(string: "https://www.instagram.com/\($0)/") } }

    /// Gyms you added yourself (ids "added-…", see AddedGyms.swift) sort last.
    var brandRank: Int { brand == "London Climbing Centres" ? 0 : id.hasPrefix("added-") ? 3 : (brand == "Independent" ? 2 : 1) }

    func openState(_ when: Moment) -> OpenState? {
        if temporarilyClosed != nil { return OpenState(open: false, text: "temporarily closed") }
        if (temporaryHours ?? hours).isEmpty && datedHours(when) == nil { return nil }
        guard let t = hoursOn(when) else { return OpenState(open: false, text: "closed today") }
        let o = toMin(t[0]), c = toMin(t[1])
        if when.minutes < o { return OpenState(open: false, text: "opens " + t[0]) }
        if when.minutes >= c { return OpenState(open: false, text: "closed") }
        return OpenState(open: true, text: "open till " + t[1])
    }

    var hoursSummary: String {
        if hours.isEmpty { return "—" }
        var parts: [String] = [], i = 0
        while i < 7 {
            let cur = hours[weekdays[i]]
            var j = i
            while j + 1 < 7 && hours[weekdays[j + 1]] == cur { j += 1 }
            let lbl = i == j ? weekdays[i] : weekdays[i] + "-" + weekdays[j]
            parts.append(lbl + " " + (cur.map { $0[0] + "-" + $0[1] } ?? "closed"))
            i = j + 1
        }
        return parts.joined(separator: "; ") + (hoursAssumed ? " (approx)" : "")
    }

    func hasConcession(conc: Bool, eligibility: Eligibility) -> Bool {
        conc || eligibility.discounts.contains(DiscountEligibility.student.rawValue)
            || concessionEligibility.map { !$0.eligibleFor.isDisjoint(with: eligibility.concessionCategories) } == true
    }

    func peakPrice(conc: Bool, eligibility: Eligibility = Eligibility()) -> Double? {
        if eligibility.discounts.isEmpty { return conc ? payg.concessionPeak : payg.adultPeak }
        return [payg.adultPeak, hasConcession(conc: conc, eligibility: eligibility) ? payg.concessionPeak : nil]
            .compactMap { $0 }.min()
    }

    /// Cheapest off-peak / deal price the selected climber can actually use.
    func bestOffpeak(conc: Bool, eligibility: Eligibility = Eligibility()) -> Double? {
        var ps: [Double] = []
        if eligibility.discounts.isEmpty {
            if let off = conc ? (payg.concessionOffpeak ?? payg.adultOffpeak) : payg.adultOffpeak { ps.append(off) }
        } else {
            if let off = payg.adultOffpeak, !offpeakWindows.contains(where: \.concessionOnly) { ps.append(off) }
            if hasConcession(conc: conc, eligibility: eligibility), let off = payg.concessionOffpeak { ps.append(off) }
        }
        let student = conc || eligibility.discounts.contains(DiscountEligibility.student.rawValue)
        for s in slots(eligibility) where student || !s.isConcession { ps.append(s.price) }
        return ps.min()
    }

    struct DealLine: Identifiable {
        let id = UUID()
        let price: Double
        let label: String
        let when: String
        let extra: String
        let approx: Bool
        let magic: Bool
    }

    /// Off-peak plus every special cheap slot, one line each, cheapest first. Restricted slots
    /// are always listed, with who can get them, so you can see them before you qualify.
    func dealLines(conc: Bool) -> [DealLine] {
        var items: [DealLine] = []
        let ao = payg.adultOffpeak, co = payg.concessionOffpeak
        if ao != nil || co != nil {
            var main: Double, extra = ""
            if ao == nil { main = co!; extra = " conc" }
            else if co == nil || co == ao { main = ao! }
            else { main = conc ? co! : ao!; extra = conc ? " (\(formatPrice(ao)) adult)" : " (\(formatPrice(co)) conc)" }
            let whens = offpeakWindows.map { w in
                formatDays(w.days) + " " + w.start + "-" + w.end + (w.exceptBankHolidays ? " (not bank hols)" : "")
            }
            if !whens.isEmpty {
                items.append(DealLine(price: main, label: "off-peak", when: whens.joined(separator: ", "),
                                      extra: extra, approx: offpeakAssumed, magic: false))
            }
        }
        struct Group { let price: Double; let label: String; let prebook: Bool; let conc: Bool; let condition: String; var whens: [String] }
        var groups: [Group] = []
        for s in magicSlots + restrictedSlots {
            var when = formatDays(s.days) + (s.isAllDay ? " all day" : " " + s.start + "-" + s.end)
            if s.exceptBankHolidays { when += " (not bank hols)" }
            let label = s.label.replacingFirst(" (concession)", with: "")
            if let i = groups.firstIndex(where: { $0.label == label && $0.price == s.price && $0.prebook == s.prebook && $0.conc == s.isConcession && $0.condition == s.condition }) {
                groups[i].whens.append(when)
            } else {
                groups.append(Group(price: s.price, label: label, prebook: s.prebook, conc: s.isConcession, condition: s.condition, whens: [when]))
            }
        }
        for g in groups {
            items.append(DealLine(price: g.price, label: g.label, when: g.whens.joined(separator: ", "),
                                  extra: (g.prebook ? " (pre-book)" : "") + (g.conc ? " conc" : "")
                                      + (g.condition.isEmpty ? "" : " · " + g.condition + " only"),
                                  approx: false, magic: true))
        }
        return items.enumerated().sorted { ($0.element.price, $0.offset) < ($1.element.price, $1.offset) }.map(\.element)
    }
}

func haversineKm(_ a: (Double, Double), _ b: (Double, Double)) -> Double {
    let r = 6371.0, dLat = (b.0 - a.0) * .pi / 180, dLng = (b.1 - a.1) * .pi / 180
    let s = pow(sin(dLat / 2), 2) + cos(a.0 * .pi / 180) * cos(b.0 * .pi / 180) * pow(sin(dLng / 2), 2)
    return r * 2 * atan2(sqrt(s), sqrt(1 - s))
}
