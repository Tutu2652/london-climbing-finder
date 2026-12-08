# London Climbing Finder

English | [简体中文](README.zh-CN.md)

Day-pass prices, off-peak deals, student rates, memberships and travel times for 33
London climbing gyms. Pick a date and time and it shows the cheapest gym and when to go.

**Website:** https://london-climbing-finder.pages.dev/

<p align="center">
  <img src="ios/screenshots/01-cheapest.png" width="200" alt="Cheapest gyms today">
  <img src="ios/screenshots/02-map.png" width="200" alt="Map of every gym">
  <img src="ios/screenshots/03-deals.png" width="200" alt="Cheap slots by day">
  <img src="ios/screenshots/07-stats.png" width="200" alt="Climbing stats">
  <br>
  <img src="ios/screenshots/06-logbook.png" width="200" alt="Logbook with start a session">
  <img src="ios/screenshots/08-session.png" width="200" alt="Logging climbs by hold colour">
  <img src="ios/screenshots/09-session-tally.png" width="200" alt="Session tally, hardest first">
  <img src="ios/screenshots/10-climb.png" width="200" alt="One climb with its felt grade">
</p>

## Ways to use it

| | What you need | How |
|---|---|---|
| **Website** | A browser | Open the link above. Works on phones. |
| **iPhone app** | Any Apple ID, plus a Mac with Xcode or (no Mac) a computer once for SideStore | With a Mac: follow [ios/README.md](ios/README.md#run-it-on-your-iphone-free-personal-use), about ten minutes the first time. Without one: install the release file with SideStore, which renews it every week by itself ([ios/README.md](ios/README.md#install-it-without-a-mac)). Either way an AI coding agent can walk you through it ([AGENTS.md](AGENTS.md)). |
| **Android app** | Any Android phone (8.0 or newer) | [Download the APK](https://github.com/Tutu2652/london-climbing-finder/releases/latest/download/london-climbing-finder.apk) on the phone and install it, no computer needed: see [android/README.md](android/README.md#install-it-on-your-phone-no-mac-needed). To build it yourself you need a JDK and the Android SDK. |
| **Offline dashboard** | A browser | Download and double-click `london_climbing_dashboard.html`. |
| **Command line** | Python 3 (no packages) | `python3 london_climbing_prices.py` (see below). |
| **Deal calendars** | A calendar app | Subscribe from the website, or add `london-climbing-deals-all.ics` (or `-no-student.ics`). |

Just want a quick icon on an iPhone? Open the website in Safari on the iPhone and tap
Share → **Add to Home Screen**. It gets an icon and opens full-screen, like an app.

Would you rather install it from TestFlight or the App Store, with no Mac and no reinstalling
every 7 days? See [Support the app](#support-the-app).

### Website and dashboard

- **Cheapest** ranks every gym for a date. By default it uses the cheapest price you can
  get at any time that day and tells you the window to go. Switch "Cheapest mode" to
  price one specific time.
- **Map** plots every gym, sorts by distance from a start location, and links to Google
  Maps transit directions. The **Travel** column shows live public-transport times from
  TfL's Journey Planner.
- **Notes and star ratings** for each gym are saved in your browser. Signing in with
  Google (optional) syncs them across devices and lets you post a public review.
- Each gym also has its own plain page under `gyms/` with prices, deals, opening hours and
  links to the gym's official pages.

### Logging your climbs (phone apps)

The iPhone and Android apps have a logbook. Start a session when you get to the gym, then
tap a hold colour or V grade each time you finish a problem, as a flash, send or attempt.
At gyms that grade by colour, each colour shows its V range. The session keeps a running
tally, hardest first. Open any climb to set the grade it felt or link a route photo or
video; on the iPhone you can also pick several videos and log them as climbs, at the time
each was filmed, with the session worked out from when and where they were filmed.
**Highlights** at the top of the Log tab shows those photos and videos, newest
first; tap one to open its climb. The Log and Stats tabs add it all up: sends, top
grades, a grade pyramid and what you spent.

### Command line

```
python3 london_climbing_prices.py                                   # interactive menu
python3 london_climbing_prices.py cheapest --date 2026-07-04        # cheapest all day + when to go
python3 london_climbing_prices.py cheapest --date 2026-07-04 --time 19:00 --concession
python3 london_climbing_prices.py price castle --time 14:00         # one gym, with directions and your note
python3 london_climbing_prices.py directions "the arch"             # transit + Citymapper links
python3 london_climbing_prices.py travel --from "WC2N 5DU"          # TfL journey time to every gym
python3 london_climbing_prices.py offpeak                           # all off-peak / cheap slots
python3 london_climbing_prices.py students                          # student and concession rates
python3 london_climbing_prices.py promos                            # live limited-time offers (--all: include expired)
python3 london_climbing_prices.py memberships                       # monthly memberships
python3 london_climbing_prices.py zones                             # gyms by tube zone
python3 london_climbing_prices.py all                               # every gym: prices + facilities
python3 london_climbing_prices.py note castle great cafe, busy pm   # save a note (omit text to clear)
python3 london_climbing_prices.py rate castle 4                     # rate 1-5 (omit value to clear)
```

To skip `--from`, set a default start in your shell, e.g. `export CLIMB_FROM="WC2N 5DU"`
in `~/.zshrc`. `price` shows a travel time only when a start is given.

## How prices work

- **Day passes only.** Prices are single pay-as-you-go entries in GBP, as researched on
  the `last_research_date` in `gyms.json`. Always check the gym's own site before you go.
- **Peak and off-peak.** Each gym has adult and concession rates. Peak is evenings and
  weekends; off-peak is weekday daytime. Where a gym doesn't publish its off-peak hours,
  off-peak is assumed to run on weekdays until 16:00, and the price is marked `~approx`.
- **Super off-peak** covers the special cheap slots that beat both: Bargain, Magic Time,
  Student Saver, super-off-peak windows and buy-one-get-one-free deals.
- **Bank holidays.** Deals that gyms exclude on bank holidays (Castle off-peak, LCC Magic
  Time, Mile End super off-peak, City Bouldering Monday Bargain and others) are dropped on
  those dates. The dates come live from gov.uk (England and Wales), with
  `bank_holidays.json` as the offline copy.
- **Flags.** `verify` means the gym didn't publish the price when it was researched, so
  click through and confirm it.

## Gyms covered

Each site is its own entry with its own prices and off-peak times:

- **Independents:** The Castle, Mile End, Yonder, Sen, Westway, The Reach, Rise, Substation
  Brixton, Gantry (Canada Water), Blocfit (Brixton), Muro (Peckham), Rhino Boulder
  (Bromley), Mount Palace (Crystal Palace), The Nest (Hayes), Yellow Spider (Carshalton)
- **City Bouldering:** Aldgate, White City, Stratford, plus Climbing Co Fulham
- **The Font:** Wandsworth, Borough, Hounslow
- **Climbing District:** Bermondsey (The Arch), Tottenham Hale (Stronghold), London Fields
- **London Climbing Centres:** VauxWall West and East, HarroWall, CroyWall, RavensWall,
  CanaryWall, BethWall, EustonWall

## Updating the data

`gyms.json` is the single source of truth. Every other copy (the website's
`assets/data.js`, the offline dashboard, the gym pages, the calendars and the sitemap) is
generated from it. Never edit those by hand.

After any change to `gyms.json`:

```
python3 tools/sync_data.py                       # regenerate every derived file
python3 -m unittest discover -s tests            # pricing tests (website, CLI and iOS must agree)
npm ci && python3 tools/accessibility_check.py   # optional; needs Playwright + Chromium
```

Commit everything the sync script touched. CI runs `sync_data.py --check` on every push
and fails if a generated file is out of date, so the site can never drift from the data.
Pushing to `main` redeploys the website automatically.

### Adding a gym

1. Copy an existing entry in `gyms.json` and change the fields.
2. Take `lat`/`lng` from the gym's Google Maps place pin (the `!3d…!4d…` numbers in the
   place page URL), not from a postcode, which can be hundreds of metres out.
3. Save the gym's logo as a PNG (256 px or smaller) in `assets/logos/` and set `logo` to
   that path. A test rejects web URLs, so the site and app never depend on a gym's website.
4. Set `_meta.last_research_date` to today. The phone apps ignore a website copy of the
   data that isn't newer than their own, so without this they keep the old gym list.
5. Run the three commands above.

### Keeping prices fresh

**Every Monday** the `price-check.yml` GitHub Action re-reads each gym's price page (in a
real browser, so JavaScript booking widgets work too) and opens an Issue if anything looks
different. You can also run it from the repo's Actions tab. It never edits data itself.
It reports two things:

- **TO REVIEW:** a stored headline price (adult or concession peak) no longer appears on
  the page, so it has probably changed.
- **NEW OFFERS:** promo wording ("10% off", "sale", "promo", "BOGOF") appears next to GBP
  amounts that aren't anywhere in `gyms.json`, so an offer has probably been added. A
  price check alone can't see this, because an offer leaves the old prices on the page.
  That's how City Bouldering's 10%-off summer sale was missed at first.

Recording a flagged offer in `limited_promotions` makes its prices "known", so it stops
being reported. Membership prices aren't checked this way (most price pages don't list
them), but membership deals still show up in the promo scan.

**To run the check yourself:**

```
python3 london_climbing_prices.py check             # quick: text-only pages
python3 london_climbing_prices.py check --browser   # also renders JavaScript pages (pip install playwright; playwright install chromium)
python3 tools/weekly_offer_check.py                 # check, then --draft / --apply to turn findings into gyms.json entries
```

`weekly_offer_check.py --draft` writes `offers-draft.json` skeletons for you to finish;
`--apply` merges them into `gyms.json`, sets the research date to today, syncs and tests,
but never commits. After fixing prices by hand, `--mark-researched` sets the date, syncs
and tests. A gym's
`scrape` block (`needs_js`, URL) controls whether its page needs browser rendering.

`cheapest --scrape` is a separate, best-effort live refresh. It only replaces a stored
price when it can tie a GBP amount (£3–40) to a "peak"/"off-peak" keyword, and keeps the
stored value for anything it can't read.

### Limited-time offers and end dates

Each `limited_promotions` entry has an `expires` date (`YYYY-MM-DD`) or `null`.

- **`null` means "no end date known",** not "runs forever". Most gyms never state one.
- **A date needs a source.** Whenever `expires` is set, `expires_source` must say where it
  came from: a URL, or something like `"in-gym poster, seen 2026-08-05"`. A test enforces
  this. Off-website sources are fine; guessing from an offer's name ("Summer 2026 sale")
  is not.
- **Don't confuse the two kinds of date.** "Valid for 3 months from purchase" is how long a
  pass lasts once bought, not when the offer stops being sold. Only the second is
  `expires`.
- **After `expires`, an offer is hidden everywhere** (`promos --all` still shows it), and
  its prices stop counting as known. If a gym is still advertising it after the end date,
  the weekly check flags it again.

### Prices only some climbers get, and one-off events

- **`concession_eligibility`** records who can buy a gym's standard concession day pass.
  Give it an `eligible_for` list of eligibility codes and an official `source` URL.
  The iPhone app combines the categories selected in **More → Prices for you**. Student-only
  offers still require the Student setting.
- **`restricted_slots`** holds special rates for women+ sessions (`"women_only": true`),
  local residents (`"postcodes": ["SE16"]`, by postcode district), or another eligibility
  category (`"eligible_for": ["bmc_member"]`). Give each slot a `source`. Public price
  comparisons omit these rates. Keep eligibility-code slots separate from women+ and
  postcode slots for compatibility with older phone apps.
- **`events`** holds one-off events at a gym: `date` (`YYYY-MM-DD`), optional `end_date`,
  `start`, `end`, `details`, `url` and `price`, plus a required `title` and `source`.
  Every copy hides an event the day after it ends, so past ones can stay in the file.

### Holiday hours

`date_hours` holds opening hours for particular dates, such as Christmas:
`{"2026-12-24": [], "2026-12-26": ["10:00", "18:00"]}`. An empty list means shut that day.
List only the dates that differ from the normal week, and say where they came from in
`date_hours_source` (a test checks both).

On those dates every copy uses them instead of the normal week: the gym drops out of the
day's cheapest list when shut, prices only count while it's open (so a 07:00 deal on a
10:00 opening day disappears), and the deal calendars skip the days. The website, the
command line and both apps show the dates coming up in the next 60 days as holiday hours.
Past dates do nothing, so they can stay in the file.

## Repository layout

| Path | What it is |
|---|---|
| `gyms.json` | All the data. Edit only this. |
| `index.html`, `assets/` | The website: `styles.css`, `app.js` (logic), `data.js` (generated), logos and icons. |
| `gyms/*/index.html` | One generated page per gym. |
| `london_climbing_dashboard.html` | Offline single-file version (generated data). |
| `london_climbing_prices.py` | Command-line tool and the price checker. |
| `london-climbing-deals-*.ics` | Generated deal calendars, with and without student-only deals. |
| `ios/` | Native SwiftUI iPhone app; bundles `gyms.json`. App Store screenshots are in `ios/screenshots/`. See [ios/README.md](ios/README.md). |
| `android/` | Native Kotlin / Jetpack Compose Android app; bundles `gyms.json` at build time. See [android/README.md](android/README.md). |
| `tools/` | `sync_data.py` (generates everything), `weekly_offer_check.py`, `generate_gym_pages.py`, `accessibility_check.py`. |
| `tests/` | Pricing tests, plus parity tests proving the website (JS), CLI (Python), iPhone app (Swift) and Android app (Kotlin) price identically. The Swift one is skipped without `swiftc`, the Kotlin one without a JDK. |
| `.github/workflows/` | `ci.yml` (tests, drift check and Android build on every push), `price-check.yml` (Monday price check). |

## Running your own copy

To host your own version of the website with its own weekly checker, follow
[SETUP.md](SETUP.md) (GitHub plus Cloudflare Pages, about ten minutes). Google sign-in
for synced notes and reviews is optional: see [FIREBASE-SETUP.md](FIREBASE-SETUP.md).

## Support the app

The iPhone app is free, but putting it on TestFlight or the App Store needs Apple's
Developer Program, which costs £79 (US$99) a year. If the app is useful to you and you'd
like to chip in, any amount helps: **[paypal.me/Quanyao](https://paypal.me/Quanyao)**.

## License

The code is MIT-licensed (see [LICENSE](LICENSE)). Gym names and logos belong to the gyms
and are not covered by it. Prices come from the gyms' public websites and may be out of
date.
