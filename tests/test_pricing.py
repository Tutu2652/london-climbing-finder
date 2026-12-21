#!/usr/bin/env python3
"""
Pricing tests.

1. Golden tests: known gyms/dates must produce known prices (Python CLI logic).
2. Parity tests: the JS (assets/app.js), Swift (iOS app) and Kotlin (Android
   app) pricing must agree with the Python logic for every gym across a spread
   of dates (weekday / weekend / bank holiday), both adult and concession.
   This is what stops the copies drifting apart. Each is skipped if its
   toolchain (node, swiftc, a JDK) is missing.

Run:  python3 -m unittest discover -s tests -v
"""
import copy
import datetime as dt
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Fixed bank-holiday set used by BOTH sides, so tests never touch the network.
BANK_HOLIDAYS = {"2026-05-25", "2026-08-31", "2026-12-25", "2026-12-28"}

TEST_DATES = [
    "2026-07-06",  # Mon
    "2026-07-07",  # Tue
    "2026-07-10",  # Fri
    "2026-07-11",  # Sat
    "2026-07-12",  # Sun
    "2026-08-31",  # Mon, bank holiday
    "2026-12-18",  # Fri, Gantry opens at 14:00 in December
    "2026-12-24",  # Thu, Mile End shut (date_hours)
    "2026-12-25",  # Fri, Gantry shut on Christmas Day
    "2026-12-27",  # Sun, Gantry closes at 18:00 during Sunday Slayer
    "2026-12-31",  # Thu, Mile End 10:00-18:00 (date_hours)
    "2027-01-04",  # Mon, Gantry opens at 10:00 under its regular hours
]
DISCOUNT_PROFILES = [
    ["blue_light"],
    ["blue_light", "emergency_services_fire"],
    ["nhs", "teacher", "carer"],
    ["student", "nhs"],
    ["age_11_15", "blue_light"],
    ["age_65_plus", "universal_credit"],
    ["bmc_member"],
    ["disabled", "step_free", "paraclimber"],
]


def load_cli():
    spec = importlib.util.spec_from_file_location(
        "lcp", os.path.join(ROOT, "london_climbing_prices.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod._BH = set(BANK_HOLIDAYS)  # pre-seed so bank_holidays() never fetches
    return mod


LCP = load_cli()
DATA = LCP.load_data(os.path.join(ROOT, "gyms.json"))
GYM = {g["id"]: g for g in DATA["gyms"]}


class GoldenTests(unittest.TestCase):
    def price(self, gym_id, iso, hhmm, conc=False):
        when = dt.datetime.fromisoformat(iso + " " + hhmm)
        return LCP.applicable_price(GYM[gym_id], when, conc)

    def test_castle_adult_has_no_offpeak(self):
        # Castle's off-peak window is concession-only: adults pay peak all day.
        price, label = self.price("castle", "2026-07-08", "10:00", conc=False)
        self.assertEqual((price, label), (18.0, "peak"))

    def test_gantry_december_festive_and_regular_hours(self):
        gantry = GYM["gantry"]
        schedules = {
            "2026-12-18": ["14:00", "22:00"],
            "2026-12-20": ["09:00", "19:00"],
            "2026-12-24": ["10:00", "18:00"],
            "2026-12-25": None,
            "2026-12-26": None,
            "2026-12-27": ["10:00", "18:00"],
            "2026-12-28": ["10:00", "18:00"],
            "2026-12-29": ["10:00", "18:00"],
            "2026-12-30": ["10:00", "18:00"],
            "2026-12-31": ["10:00", "18:00"],
            "2027-01-01": None,
            "2027-01-02": ["09:00", "19:00"],
            "2027-01-04": ["10:00", "22:00"],
        }
        for iso, hours in schedules.items():
            with self.subTest(date=iso):
                self.assertEqual(LCP.hours_on(gantry, dt.date.fromisoformat(iso)), hours)
        self.assertEqual(self.price("gantry", "2026-12-27", "15:00")[0], 8)
        self.assertIsNone(self.price("gantry", "2026-12-27", "18:00")[0])
        self.assertEqual(self.price("gantry", "2027-01-03", "18:00")[0], 8)

    def test_castle_concession_offpeak(self):
        price, label = self.price("castle", "2026-07-08", "10:00", conc=True)
        self.assertEqual((price, label), (10.5, "off-peak"))

    def test_personal_discounts_use_verified_rules(self):
        def price(gym_id, date, time, *discounts):
            return LCP.applicable_price(GYM[gym_id], dt.datetime.fromisoformat(date + " " + time),
                                        discounts=set(discounts))

        friday = "2026-12-11"
        self.assertEqual(price("rhino_bromley", friday, "12:00", "blue_light"), (12.5, "concession peak"))
        self.assertEqual(price("rhino_bromley", friday, "12:00", "blue_light", "student")[0], 9.5)
        self.assertEqual(price("castle", friday, "12:00", "blue_light"), (18, "peak"))
        self.assertEqual(price("castle", friday, "12:00", "blue_light", "emergency_services_fire"),
                         (10.5, "concession off-peak"))
        self.assertEqual(price("the_reach", friday, "12:00", "bmc_member"), (12, "off-peak"))
        self.assertEqual(price("the_reach", friday, "19:00", "bmc_member"), (14, "BMC member entry"))
        self.assertEqual(price("stronghold", friday, "12:00", "age_16_17")[0], 5)
        self.assertEqual(price("climbingdistrict_londonfields", friday, "12:00", "student")[0], 5)
        self.assertEqual(price("climbingdistrict_londonfields", friday, "12:00", "age_16_17")[0], 9)

    def test_mileend_super_offpeak_weekday_morning(self):
        price, _ = self.price("mileend", "2026-07-08", "07:30")
        self.assertEqual(price, 5.0)

    def test_mileend_magic_skipped_on_bank_holiday(self):
        # 2026-08-31 is in the fixed BH set; the £5 slot excludes bank holidays.
        price, _ = self.price("mileend", "2026-08-31", "07:30")
        self.assertGreater(price, 5.0)

    def test_board_only_slot_never_prices_standard_entry(self):
        # Rise "Board Friday (board only)" £7.50 must NOT be offered as day entry.
        price, label = self.price("rise", "2026-07-10", "12:00", conc=False)
        self.assertEqual(price, 12.5)
        self.assertNotIn("Board", label, "board-only slot leaked into pricing")

    def test_rise_current_peak_price(self):
        price, _ = self.price("rise", "2026-07-10", "18:00", conc=False)
        self.assertEqual(price, 16.0)

    def test_student_saver_concession_only(self):
        # CD Bermondsey Monday £5 Student Saver: concession yes, adult no.
        p_conc, _ = self.price("arch_bermondsey", "2026-07-06", "12:00", conc=True)
        p_adult, _ = self.price("arch_bermondsey", "2026-07-06", "12:00", conc=False)
        self.assertEqual(p_conc, 5.0)
        self.assertGreater(p_adult, 5.0)

    def test_restricted_slots_are_never_priced_here(self):
        # Bermondsey's SE16 Local Day (£8) and women+ Sister Sessions (£10) live in
        # restricted_slots: only the phone apps price them, for climbers who qualify.
        self.assertEqual(self.price("arch_bermondsey", "2026-07-08", "12:00")[0], 15.0)
        self.assertEqual(self.price("arch_bermondsey", "2026-07-08", "19:30")[0], 15.0)

    def dated(self, date_hours):
        g = copy.deepcopy(GYM["mileend"])
        g["date_hours"] = date_hours
        return g

    def test_dated_closed_day_has_no_price(self):
        g = self.dated({"2026-07-08": []})
        day = dt.date(2026, 7, 8)
        self.assertTrue(LCP.closed_all_day(g, day))
        self.assertIsNone(LCP.best_on_day(g, day))
        self.assertEqual(LCP.open_state(g, dt.datetime(2026, 7, 8, 12, 0)), "closed today")
        # The days either side keep the normal week.
        self.assertFalse(LCP.closed_all_day(g, dt.date(2026, 7, 7)))

    def test_dated_short_day_prices_only_open_hours(self):
        # Mile End's £5 super off-peak runs 07:00-09:30; on a 10:00-18:00 day it can't be had.
        g = self.dated({"2026-07-08": ["10:00", "18:00"]})
        self.assertEqual(LCP.applicable_price(g, dt.datetime(2026, 7, 8, 8, 0)), (None, None))
        best = LCP.best_on_day(g, dt.date(2026, 7, 8))
        self.assertNotEqual(best["price"], 5.0)
        self.assertEqual(best["when"], "10:00-18:00")
        self.assertEqual(LCP.open_state(g, dt.datetime(2026, 7, 8, 9, 0)), "opens 10:00")
        self.assertEqual(LCP.hours_on(g, dt.date(2026, 7, 8)), ["10:00", "18:00"])

    def test_dated_hours_summary_merges_runs(self):
        g = self.dated({"2026-12-24": [], "2026-12-25": [], "2026-12-26": ["10:00", "18:00"],
                        "2026-12-31": ["10:00", "18:00"], "2027-01-01": ["10:00", "18:00"],
                        "2027-06-01": []})
        self.assertEqual(LCP.dated_hours_summary(g, dt.date(2026, 12, 1)),
                         "24-25 Dec closed; 26 Dec 10:00-18:00; 31 Dec-1 Jan 10:00-18:00")
        self.assertEqual(LCP.dated_hours_summary(g, dt.date(2026, 12, 26)),
                         "26 Dec 10:00-18:00; 31 Dec-1 Jan 10:00-18:00")
        self.assertIsNone(LCP.dated_hours_summary(g, dt.date(2027, 1, 2)))

    def test_best_on_day_reports_window(self):
        best = LCP.best_on_day(GYM["mileend"], dt.date(2026, 7, 8))
        self.assertEqual(best["price"], 5.0)
        self.assertIn("07:00", best["when"])

    def test_price_changes_between_samples(self):
        gym = {"payg": {"adult_peak": 10}, "hours": {"Mon": ["09:07", "10:01"]},
               "magic_slots": [{"days": ["Mon"], "start": "09:08", "end": "09:29",
                                "price": 5, "label": "Early deal"},
                               {"days": ["Mon"], "start": "09:31", "end": "09:34",
                                "price": 1, "label": "Short deal"}]}
        # The day ranking samples from midnight. The short deal falls between two samples.
        day = dt.date(2026, 12, 7)
        best = LCP.best_on_day(gym, day)
        self.assertEqual((best["price"], best["when"]), (5, "09:15-09:30"))
        self.assertEqual(LCP.best_on_day(gym, day, step=1)["when"], "09:31-09:34")
        # The week grid samples from opening time and clips its last band at closing.
        self.assertEqual([(b["start"], b["end"], b["price"]) for b in LCP.week_bands(gym)["Mon"]],
                         [(547, 562, 10), (562, 577, 5), (577, 601, 10)])

    def test_week_bands_follow_opening_hours_and_merge_by_price(self):
        gym = {"payg": {"adult_peak": 16.0, "adult_offpeak": 12.0, "concession_peak": 14.0, "concession_offpeak": None},
               "offpeak_window": {"days": ["Mon"], "start": "06:00", "end": "16:00", "except_bank_holidays": True},
               "magic_slots": [{"days": ["Mon"], "start": "09:30", "end": "11:00", "price": 7.0, "label": "Early Bird", "prebook": True}],
               "hours": {"Mon": ["09:00", "21:45"], "Sat": ["10:00", "18:00"]}}
        week = LCP.week_bands(gym)
        self.assertEqual(sorted(week), ["Mon", "Sat"])  # days it is shut are left out
        self.assertEqual([(b["start"], b["end"], b["price"]) for b in week["Mon"]],
                         [(540, 570, 12.0), (570, 660, 7.0), (660, 960, 12.0), (960, 1305, 16.0)])
        self.assertEqual(week["Mon"][1]["label"], "super off-peak (Early Bird, pre-book)")
        # Off-peak stops on bank holidays here; the deal and the peak rate do not.
        self.assertEqual([b["not_bank_holidays"] for b in week["Mon"]], [True, False, True, False])
        self.assertEqual([(b["start"], b["end"], b["price"]) for b in week["Sat"]], [(600, 1080, 16.0)])
        self.assertEqual([b["price"] for b in LCP.week_bands(gym, True)["Mon"]], [14.0, 7.0, 14.0])

    def test_gym_pages_show_prices_through_the_week(self):
        for gym in DATA["gyms"]:
            page = os.path.join(ROOT, "gyms", gym["id"].replace("_", "-"), "index.html")
            with open(page, encoding="utf-8") as fh:
                markup = fh.read()
            if LCP.week_bands(gym) or LCP.week_bands(gym, True):
                self.assertIn("Prices through the week", markup, gym["id"])
        with open(os.path.join(ROOT, "gyms", "cb-aldgate", "index.html"), encoding="utf-8") as fh:
            self.assertIn('class="wk wk-c"', fh.read())

    def test_every_gym_prices_every_test_date(self):
        for iso in TEST_DATES:
            date = dt.date.fromisoformat(iso)
            for g in DATA["gyms"]:
                if LCP.closed_all_day(g, date):
                    continue
                self.assertIsNotNone(
                    LCP.best_on_day(g, date),
                    "%s has no achievable price on %s" % (g["id"], iso))


@unittest.skipUnless(shutil.which("node"), "node not installed")
class JsPythonParity(unittest.TestCase):
    """The deployed app's JS pricing must match the Python CLI for all gyms/dates."""

    @classmethod
    def setUpClass(cls):
        with open(os.path.join(ROOT, "assets", "app.js"), encoding="utf-8") as fh:
            src = fh.read()
        wd = re.search(r"^const WD = .*$", src, re.M).group(0)
        start = src.index("/* ----- price logic")
        end = src.index("// All the distinct deal options")
        logic = src[start:end]
        harness = """
const DATA = %s;
%s
%s
BANK_HOLIDAYS = new Set(%s);
const out = [];
for (const iso of %s) {
  const [y,mo,d] = iso.split("-").map(Number);
  for (const profile of [false, true, ...%s]) {
    const conc = profile === true;
    const discounts = new Set(Array.isArray(profile) ? profile : []);
    for (const g of DATA.gyms) {
      const b = bestOnDay(g, new Date(y, mo-1, d), conc, 15, discounts);
      const at10 = applicable(g, new Date(y, mo-1, d, 10, 0), conc, discounts);
      const at19 = applicable(g, new Date(y, mo-1, d, 19, 0), conc, discounts);
      out.push([iso, profile, g.id,
        b ? [b.price, b.label, b.when] : null,
        [at10.price, at10.label === "no data" ? null : at10.label],
        [at19.price, at19.label === "no data" ? null : at19.label]]);
    }
  }
}
console.log(JSON.stringify(out));
""" % (json.dumps(DATA), wd, logic,
            json.dumps(sorted(BANK_HOLIDAYS)), json.dumps(TEST_DATES), json.dumps(DISCOUNT_PROFILES))
        res = subprocess.run(["node", "-"], input=harness, capture_output=True,
                             text=True, timeout=120)
        if res.returncode != 0:
            raise RuntimeError("node harness failed:\n" + res.stderr[:2000])
        cls.js = json.loads(res.stdout)

    def test_parity(self):
        self.assertEqual(python_mismatches(self.js, "js"), [], "JS/Python pricing diverged")


SWIFT_HARNESS = r"""
import Foundation
let a = CommandLine.arguments
let data = try JSONDecoder().decode(ClimbingData.self, from: Data(contentsOf: URL(fileURLWithPath: a[1])))
let holidays = Set(try JSONDecoder().decode([String].self, from: Data(a[2].utf8)))
let profiles: [Any] = [false, true] + (try JSONDecoder().decode([[String]].self, from: Data(a[4].utf8))).map { $0 as Any }
var out: [[Any]] = []
func pair(_ r: PriceResult) -> [Any] { [r.price as Any? ?? NSNull(), r.label == "no data" ? NSNull() : r.label] }
for iso in try JSONDecoder().decode([String].self, from: Data(a[3].utf8)) {
  let p = iso.split(separator: "-").map { Int($0)! }
  let day = Moment(year: p[0], month: p[1], day: p[2])
  for profile in profiles {
    let conc = profile as? Bool ?? false
    let pricer = Pricer(bankHolidays: holidays, eligibility: Eligibility(discounts: Set(profile as? [String] ?? [])))
    for g in data.gyms {
      let b = pricer.bestOnDay(g, day, conc: conc)
      out.append([iso, profile, g.id, b.map { [$0.price, $0.label, $0.when] as [Any] } ?? NSNull(),
                  pair(pricer.applicable(g, day.at(600), conc: conc)),
                  pair(pricer.applicable(g, day.at(1140), conc: conc))])
    }
  }
}
print(String(data: try JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
"""


@unittest.skipUnless(shutil.which("swiftc"), "swiftc not installed")
class SwiftPythonParity(unittest.TestCase):
    """The iOS app's Swift pricing (ios/ClimbingFinder/Core) must match the Python CLI."""

    def test_parity(self):
        import tempfile
        core = os.path.join(ROOT, "ios", "ClimbingFinder", "Core")
        with tempfile.TemporaryDirectory() as tmp:
            main = os.path.join(tmp, "main.swift")
            with open(main, "w", encoding="utf-8") as fh:
                fh.write(SWIFT_HARNESS)
            exe = os.path.join(tmp, "parity")
            build = subprocess.run(
                ["swiftc", "-o", exe, os.path.join(core, "Models.swift"),
                 os.path.join(core, "Pricing.swift"), os.path.join(core, "ColourGrades.swift"), main],
                capture_output=True, text=True, timeout=600)
            if build.returncode != 0:
                self.fail("swift harness failed to build:\n" + build.stderr[:2000])
            res = subprocess.run(
                [exe, os.path.join(ROOT, "gyms.json"),
                 json.dumps(sorted(BANK_HOLIDAYS)), json.dumps(TEST_DATES), json.dumps(DISCOUNT_PROFILES)],
                capture_output=True, text=True, timeout=120, check=True)
        self.assertEqual(python_mismatches(json.loads(res.stdout), "swift"), [],
                         "Swift/Python pricing diverged")


SWIFT_ELIGIBILITY = r"""
import Foundation
let data = try JSONDecoder().decode(ClimbingData.self, from: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])))
let g = data.gyms.first { $0.id == "arch_bermondsey" }!
func price(_ minutes: Int, _ e: Eligibility) -> Double {
  Pricer(eligibility: e).applicable(g, Moment(year: 2026, month: 7, day: 8, minutes: minutes), conc: false).price ?? -1
}
let out: [Any] = [
  price(720, Eligibility()), price(1170, Eligibility()), price(1170, Eligibility(women: true)),
  price(720, Eligibility(women: true)), price(720, Eligibility(postcode: "se16 2aa")),
  price(1170, Eligibility(women: true, postcode: "SE16")), price(720, Eligibility(postcode: "SE1 7PB")),
  Eligibility(postcode: "E149ZZ").district ?? "", Eligibility(postcode: "SW1A 1AA").district ?? "",
  Eligibility(postcode: "SE165DJ").district ?? "", Eligibility(postcode: "SE16 5DJ").district ?? "",
  g.events.count, data.gyms.first { $0.id == "climbingdistrict_londonfields" }!.events.first?.whenText ?? "",
]
print(String(data: try JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
"""


@unittest.skipUnless(shutil.which("swiftc"), "swiftc not installed")
class SwiftEligibility(unittest.TestCase):
    """Women+ and local-resident prices in the iOS app (the Kotlin copy is in PricingTest.kt)."""

    def test_restricted_slots(self):
        import tempfile
        core = os.path.join(ROOT, "ios", "ClimbingFinder", "Core")
        with tempfile.TemporaryDirectory() as tmp:
            main = os.path.join(tmp, "main.swift")
            with open(main, "w", encoding="utf-8") as fh:
                fh.write(SWIFT_ELIGIBILITY)
            exe = os.path.join(tmp, "elig")
            build = subprocess.run(
                ["swiftc", "-o", exe, os.path.join(core, "Models.swift"),
                 os.path.join(core, "Pricing.swift"), os.path.join(core, "ColourGrades.swift"), main],
                capture_output=True, text=True, timeout=600)
            if build.returncode != 0:
                self.fail("swift harness failed to build:\n" + build.stderr[:2000])
            res = subprocess.run([exe, os.path.join(ROOT, "gyms.json")],
                                 capture_output=True, text=True, timeout=120, check=True)
        self.assertEqual(json.loads(res.stdout),
                         [15.0, 15.0, 10.0, 15.0, 8.0, 8.0, 15.0, "E14", "SW1A", "SE16", "SE16", 0,
                          "Sat 14 Nov · from 18:00"])


def python_mismatches(rows, name):
    """Rows of [iso, profile, gym id, best, at 10:00, at 19:00] from another
    implementation, compared with the Python CLI. Returns the differences."""
    mismatches = []
    for iso, profile, gym_id, other_best, other_10, other_19 in rows:
        conc = profile is True
        discounts = set(profile) if isinstance(profile, list) else set()
        date = dt.date.fromisoformat(iso)
        g = GYM[gym_id]
        b = LCP.best_on_day(g, date, conc, discounts=discounts)
        py_best = [b["price"], b["label"], b["when"]] if b else None
        py_10 = list(LCP.applicable_price(
            g, dt.datetime.combine(date, dt.time(10, 0)), conc, discounts=discounts))
        py_19 = list(LCP.applicable_price(
            g, dt.datetime.combine(date, dt.time(19, 0)), conc, discounts=discounts))
        for what, other_v, py_v in (("bestOnDay", other_best, py_best),
                                    ("10:00", other_10, py_10),
                                    ("19:00", other_19, py_19)):
            if other_v != py_v:
                mismatches.append("%s %s profile=%s %s: %s=%r py=%r"
                                  % (iso, gym_id, profile, what, name, other_v, py_v))
    return mismatches[:40]


def has_jdk():
    """A working JDK (macOS ships a /usr/bin/java stub that fails without one)."""
    home = os.environ.get("JAVA_HOME")
    java = os.path.join(home, "bin", "java") if home else shutil.which("java")
    if not java:
        return False
    try:
        return subprocess.run([java, "-version"], capture_output=True, timeout=60).returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False


@unittest.skipUnless(has_jdk(), "no JDK installed")
class KotlinPythonParity(unittest.TestCase):
    """The Android app's Kotlin pricing (android/core) must match the Python CLI.
    Runs through Gradle, which downloads its dependencies the first time."""

    def test_parity(self):
        import tempfile
        android = os.path.join(ROOT, "android")
        gradlew = os.path.join(android, "gradlew.bat" if os.name == "nt" else "gradlew")
        with tempfile.TemporaryDirectory() as tmp:
            spec = os.path.join(tmp, "in.json")
            out = os.path.join(tmp, "out.json")
            with open(spec, "w", encoding="utf-8") as fh:
                json.dump({"gyms": os.path.join(ROOT, "gyms.json"),
                           "bank_holidays": sorted(BANK_HOLIDAYS),
                           "dates": TEST_DATES, "discount_profiles": DISCOUNT_PROFILES, "out": out}, fh)
            res = subprocess.run(
                [gradlew, "-q", "-p", android, ":core:parityDump", "--args=" + spec],
                capture_output=True, text=True, timeout=1800)
            if res.returncode != 0:
                self.fail("kotlin harness failed:\n" + (res.stdout + res.stderr)[-3000:])
            with open(out, encoding="utf-8") as fh:
                rows = json.load(fh)
        self.assertEqual(len(rows), len(TEST_DATES) * (2 + len(DISCOUNT_PROFILES)) * len(DATA["gyms"]))
        self.assertEqual(python_mismatches(rows, "kotlin"), [],
                         "Kotlin/Python pricing diverged")


class DataValidation(unittest.TestCase):
    """Schema checks for hand-edited fields in gyms.json."""

    def test_ac_fields(self):
        for g in DATA["gyms"]:
            if "ac" in g:
                self.assertIn(g["ac"], ("full", "partial"),
                              "%s: ac must be 'full' or 'partial' (omit for none)" % g["id"])
                self.assertTrue(g.get("ac_note"),
                                "%s: gyms with ac set need an ac_note" % g["id"])
            if "ac_note" in g:
                self.assertIn("ac", g, "%s: ac_note without ac level" % g["id"])

    def test_no_legacy_ac_text_in_facilities(self):
        # AC lives in the ac/ac_note fields now, not in free-text facilities.
        for g in DATA["gyms"]:
            fac = (g.get("facilities") or "").lower()
            self.assertNotIn("ac available", fac,
                             "%s: move AC info to ac/ac_note" % g["id"])

    def test_restricted_slots_shape(self):
        # Each restricted slot says who it is for, so no app ever offers it to everyone.
        for g in DATA["gyms"]:
            for s in g.get("restricted_slots", []):
                where = "%s restricted slot %r" % (g["id"], s.get("label"))
                self.assertTrue(s.get("women_only") is True or s.get("postcodes") or s.get("eligible_for"),
                                where + ": set women_only, postcodes or eligible_for")
                for pc in s.get("postcodes", []):
                    self.assertRegex(pc, r"^[A-Z]{1,2}[0-9][0-9A-Z]?$",
                                     where + ": postcodes are districts like SE16")
                for field in ("days", "start", "end", "price", "label", "source"):
                    self.assertIn(field, s, where + ": missing " + field)
                self.assertLessEqual(set(s["days"]), set(LCP.WEEKDAYS), where + ": bad day")
                for t in (s["start"], s["end"]):
                    self.assertRegex(t, r"^\d\d:\d\d$", where)

    def test_discount_eligibility_shape(self):
        for gym in DATA["gyms"]:
            eligibility = gym.get("concession_eligibility")
            if eligibility is not None:
                self.assertTrue(eligibility["eligible_for"], gym["id"])
                self.assertTrue(eligibility["source"].startswith("https://"), gym["id"])
            entries = ([eligibility] if eligibility else []) + gym.get("restricted_slots", [])
            for entry in entries:
                if "eligible_for" in entry:
                    categories = entry["eligible_for"]
                    # Older phone apps only recognise the women+ and postcode restrictions.
                    self.assertFalse(entry.get("women_only") or entry.get("postcodes"), gym["id"])
                    self.assertEqual(len(categories), len(set(categories)), gym["id"])
                    for category in categories:
                        self.assertRegex(category, r"^[a-z][a-z0-9_]+$")

    def test_date_hours_shape(self):
        for g in DATA["gyms"]:
            if "date_hours" not in g:
                continue
            self.assertTrue(g.get("date_hours_source"), g["id"] + ": set date_hours_source")
            for iso, h in g["date_hours"].items():
                where = "%s date_hours %s" % (g["id"], iso)
                dt.date.fromisoformat(iso)
                self.assertIsInstance(h, list, where)
                self.assertIn(len(h), (0, 2), where + ": [] for shut, or [open, close]")
                for t in h:
                    self.assertRegex(t, r"^\d\d:\d\d$", where)
                if h:
                    self.assertLess(h[0], h[1], where + ": opens before it closes")

    def test_events_shape(self):
        for g in DATA["gyms"]:
            for e in g.get("events", []):
                where = "%s event %r" % (g["id"], e.get("title"))
                self.assertTrue(e.get("title"), where + ": missing title")
                self.assertTrue(e.get("source"), where + ": say where it came from")
                start = dt.date.fromisoformat(e["date"])
                if e.get("end_date"):
                    self.assertGreaterEqual(dt.date.fromisoformat(e["end_date"]), start, where)
                for t in (e.get("start"), e.get("end")):
                    if t is not None:
                        self.assertRegex(t, r"^\d\d:\d\d$", where)

    def test_android_release_notice(self):
        # Older Android copies offer this release as an update. It must exist, so it
        # can never be newer than the version the app is built as.
        r = DATA["_meta"]["android_app"]
        gradle = open(os.path.join(ROOT, "android", "app", "build.gradle.kts")).read()
        code = int(re.search(r"versionCode = (\d+)", gradle).group(1))
        name = re.search(r'versionName = "([^"]+)"', gradle).group(1)
        self.assertLessEqual(r["version_code"], code, "announce a release only once it is published")
        if r["version_code"] == code:
            self.assertEqual(r["version_name"], name)
        self.assertTrue(r["url"].startswith("https://"))

    def test_every_gym_has_a_short_calendar_name(self):
        # Calendar apps cut event titles short, so the gym part has to be brief.
        for g in DATA["gyms"]:
            name = g.get("calendar_name")
            self.assertTrue(name, "%s: add a calendar_name" % g["id"])
            self.assertLessEqual(len(name), 16,
                                 "%s: calendar_name %r is too long" % (g["id"], name))

    def test_logos_are_stored_in_the_repo(self):
        # Logos are copied into assets/logos so the site and app never depend on
        # a gym's website keeping the file (or allowing hotlinking).
        for g in DATA["gyms"]:
            logo = g.get("logo")
            if not logo:
                continue
            self.assertTrue(logo.startswith("assets/logos/"),
                            "%s: download the logo into assets/logos/ instead of linking %s" % (g["id"], logo))
            self.assertTrue(os.path.isfile(os.path.join(ROOT, logo)), "%s: %s does not exist" % (g["id"], logo))

    def test_limited_promotions_shape(self):
        ids = set()
        for p in DATA.get("limited_promotions", []):
            for field in ("id", "brand", "title", "price", "source", "status"):
                self.assertTrue(p.get(field), "promo %r missing %s" % (p, field))
            self.assertIn(p["status"], ("active", "unverified", "expired"))
            self.assertNotIn(p["id"], ids, "duplicate promo id %s" % p["id"])
            ids.add(p["id"])

    def test_every_promo_has_an_expires_key(self):
        # null is fine and normal (most gyms publish no end date); the key
        # must still be present so "no end date" is explicit, not an omission.
        for p in DATA.get("limited_promotions", []):
            self.assertIn("expires", p, "%s: add expires (null if none)" % p["id"])
            if p["expires"] is not None:
                dt.date.fromisoformat(p["expires"])  # raises if malformed
                # A date with no stated origin is the dangerous case: nobody
                # can later tell a real end date from a guessed one.
                self.assertTrue(p.get("expires_source"),
                                "%s: expires needs expires_source saying where "
                                "the date came from" % p["id"])

    def test_expired_promos_are_marked_expired(self):
        today = dt.date.today()
        for p in DATA.get("limited_promotions", []):
            if p.get("expires") and dt.date.fromisoformat(p["expires"]) < today:
                self.assertEqual(p["status"], "expired",
                                 "%s ended %s but status is %r"
                                 % (p["id"], p["expires"], p["status"]))

    def test_every_gym_has_an_indexable_page_and_sitemap_entry(self):
        with open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8") as fh:
            sitemap = fh.read()
        for gym in DATA["gyms"]:
            slug = gym["id"].replace("_", "-")
            page = os.path.join(ROOT, "gyms", slug, "index.html")
            self.assertTrue(os.path.exists(page), "%s detail page is missing" % gym["id"])
            with open(page, encoding="utf-8") as fh:
                markup = fh.read()
            self.assertIn("<h1>%s</h1>" % gym["name"], markup)
            self.assertIn('rel="canonical"', markup)
            self.assertIn("/gyms/%s/" % slug, sitemap)

    def test_main_app_is_split_and_uses_file_safe_gym_links(self):
        with open(os.path.join(ROOT, "assets", "app.js"), encoding="utf-8") as fh:
            app = fh.read()
        self.assertIn('+"/index.html"', app.replace(" ", ""))
        self.assertNotIn("const DATA = {", app)
        with open(os.path.join(ROOT, "index.html"), encoding="utf-8") as fh:
            shell = fh.read()
        self.assertIn('src="assets/data.js"', shell)
        self.assertIn('src="assets/app.js"', shell)
        self.assertIn('href="assets/styles.css"', shell)
        self.assertNotIn("const DATA = {", shell)


# A trimmed copy of the City Bouldering pricing markup as it looked on
# 2026-08-04 - the summer sale the old existence-only check could not see.
PROMO_FIXTURE = """
<div class="pricing_heading"><div>Offers &amp; Promos</div>
  <div>Adult</div><div>Concession</div></div>
<div class="pricing_row">
  <div class="pricing-discount">10% OFF</div>
  <div class="text-weight-bold">SUMMER SALE - 10 Climb Pass</div>
  <div class="membership-price">&pound;133.2</div><div class="compare-price">&pound;148</div>
  <div class="membership-price">&pound;117</div><div class="compare-price">&pound;130</div>
</div>
"""

# Prose that merely uses "offer" as a verb must not count as a promo.
PROSE_FIXTURE = """
<p>Members pay an entry fee of just &pound;7.00 per visit. Our gyms offer
world-class bouldering on weekly reset walls.</p>
"""


class PromoDetection(unittest.TestCase):
    """
    The weekly check must notice offers that are ADDED to a page, not just
    prices that vanish from it. A discount leaves the old prices in place, so
    an existence check alone reports nothing.
    """

    @classmethod
    def setUpClass(cls):
        cls.cli = load_cli()
        # The four CB sites share one pricing page.
        cls.gyms = [g for g in DATA["gyms"] if g.get("brand") == "City Bouldering"]

    def test_detects_unrecorded_sale_prices(self):
        # Baseline that knows the gyms but NOT the summer sale.
        known = self.cli.known_amounts(self.gyms)
        hits = self.cli.promo_candidates(PROMO_FIXTURE, known)
        self.assertTrue(hits, "summer sale block was not flagged")
        found = {a for _, amounts in hits for a in amounts}
        self.assertIn(133.2, found)
        self.assertIn(117.0, found)
        # The pre-sale prices are already in gyms.json, so they are not "new".
        self.assertNotIn(148.0, found)
        self.assertNotIn(130.0, found)

    def test_silent_once_promo_is_recorded(self):
        # The fixture is the 2026 summer sale, which has since ended; treat the
        # recorded City Bouldering offers as live so this stays about recording,
        # not about today's date (expiry has its own test below).
        live = {"limited_promotions": [
            dict(p, expires=None, status="active")
            for p in DATA["limited_promotions"] if p["brand"] == "City Bouldering"]}
        known = (self.cli.known_amounts(self.gyms)
                 | self.cli.promo_amounts_known(live, {"City Bouldering"}))
        self.assertEqual(self.cli.promo_candidates(PROMO_FIXTURE, known), [],
                         "a promo recorded in limited_promotions still reported")

    def test_price_written_with_trailing_zero_still_matches(self):
        # gyms.json records "£133.20"; the page renders "£133.2".
        known = self.cli._amounts_in("£133.20 (£117 concession)")
        self.assertIn(133.2, known)

    def test_offer_as_a_verb_is_not_a_promo(self):
        hits = self.cli.promo_candidates(PROSE_FIXTURE, set())
        self.assertEqual(hits, [], "matched 'offer' used as a verb")

    def test_expired_promo_stops_suppressing_detection(self):
        # A recorded offer normally silences its own re-detection. Once it is
        # past its end date that suppression must lift, so a gym still running
        # the offer shows up again.
        data = {"limited_promotions": [
            {"id": "x", "brand": "City Bouldering", "price": "£133.20",
             "details": "", "valid": "", "expires": "2024-01-31",
             "status": "expired"}]}
        live = self.cli.promo_amounts_known(data, {"City Bouldering"})
        self.assertNotIn(133.2, live)
        data["limited_promotions"][0].update(expires="2099-01-01", status="active")
        self.assertIn(133.2, self.cli.promo_amounts_known(data, {"City Bouldering"}))

    def test_promo_with_no_expiry_is_live(self):
        p = {"id": "x", "status": "active", "expires": None}
        self.assertFalse(self.cli.promo_expired(p, dt.date(2030, 1, 1)))

    def test_overlapping_hits_collapse(self):
        # "10% OFF" and "SUMMER SALE" both match inside one block; the block
        # should be reported once, not twice.
        hits = self.cli.promo_candidates(PROMO_FIXTURE,
                                         self.cli.known_amounts(self.gyms))
        self.assertEqual(len(hits), 1, "same block reported %d times" % len(hits))


class DealCalendar(unittest.TestCase):
    """Gyms in one calendar_group share an event only while their deal matches."""

    @classmethod
    def setUpClass(cls):
        sys.path.insert(0, os.path.join(ROOT, "tools"))
        import sync_data
        cls.sync = sync_data
        with open(os.path.join(ROOT, "gyms.json"), encoding="utf-8") as fh:
            cls.raw = json.load(fh)

    def titles(self, data):
        return re.findall(r"^SUMMARY:(.*)\r$", self.sync.build_ics(data, "all"), re.M)

    def events(self, data):
        return self.sync.build_ics(data, "all").split("BEGIN:VEVENT")[1:]

    def test_matching_font_deals_share_one_event_per_day(self):
        titles = self.titles(self.raw)
        self.assertEqual(titles.count("Font £10.50 Student"), 7)
        self.assertFalse([t for t in titles if t.startswith("Font Wandsworth")])

    def test_changed_deal_splits_off(self):
        data = copy.deepcopy(self.raw)
        font = [g for g in data["gyms"] if g.get("calendar_group") == "Font"]
        font[0]["magic_slots"][0]["price"] = 11.0
        titles = self.titles(data)
        # Count the weekly events only: a gym on its own also gets one-off
        # overrides for days with shortened date_hours (e.g. Christmas Eve).
        weekly = [t for t, ev in zip(titles, self.events(data)) if "RECURRENCE-ID" not in ev]
        self.assertEqual(weekly.count("%s £11 Student" % font[0]["calendar_name"]), 5)
        self.assertEqual(titles.count("Font £10.50 Student"), 7)

    def test_dated_closures_skip_calendar_days(self):
        data = copy.deepcopy(self.raw)
        g = [x for x in data["gyms"] if x["id"] == "mileend"][0]
        g["date_hours"] = {"2026-07-08": [], "2026-07-09": ["10:00", "18:00"]}
        ics = self.sync.build_ics(data, "all")
        # Shut Wednesday: no super off-peak, no Student Saver.
        self.assertIn("EXDATE:20260708T070000", ics)
        self.assertIn("EXDATE;VALUE=DATE:20260708", ics)
        # Thursday opens at 10:00, after the 07:00-09:30 slot.
        self.assertIn("EXDATE:20260709T070000", ics)
        self.assertNotIn("EXDATE", self.sync.build_ics(
            {**self.raw, "gyms": [x for x in self.raw["gyms"] if "date_hours" not in x]}, "all"))

    def test_sunday_slayer_ends_at_festive_closing_time(self):
        for variant in ("all", "no-student"):
            with self.subTest(variant=variant):
                gantry = [event for event in self.sync.build_ics(self.raw, variant).split("BEGIN:VEVENT")
                          if "SUMMARY:Gantry £8\r\n" in event]
                recurring, festive = gantry
                self.assertIn("RRULE:FREQ=WEEKLY;BYDAY=SU", recurring)
                self.assertRegex(recurring, r"DTEND:\d{8}T190000")
                self.assertIn("RECURRENCE-ID:20261227T150000", festive)
                self.assertIn("DTSTART:20261227T150000", festive)
                self.assertIn("DTEND:20261227T180000", festive)


if __name__ == "__main__":
    unittest.main()
