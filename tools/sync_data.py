#!/usr/bin/env python3
"""
Single-source-of-truth sync for the London Climbing Finder.

gyms.json is the ONLY place data should be edited. This script pushes it into
every derived copy:

  * assets/data.js                 — browser-friendly data file used by index.html
  * london_climbing_dashboard.html — replaces its embedded `const DATA = {...};`
  * london-climbing-deals-all.ics  — regenerated from magic_slots
  * london-climbing-deals-no-student.ics — same, minus student/concession slots

Usage:
    python3 tools/sync_data.py            # rewrite all derived files
    python3 tools/sync_data.py --check    # exit 1 if any derived file is stale
                                          # (used by CI; writes nothing)
"""
import datetime as dt
import json
import os
import re
import sys

from generate_gym_pages import build_targets as build_gym_page_targets

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GYMS_JSON = os.path.join(ROOT, "gyms.json")
HTML_FILES = ["london_climbing_dashboard.html"]
DATA_JS = os.path.join("assets", "data.js")
ICS_ALL = "london-climbing-deals-all.ics"
ICS_NS = "london-climbing-deals-no-student.ics"

DATA_START = "const DATA = "
DATA_END = "\n};"


# --------------------------------------------------------------------------- #
# HTML injection
# --------------------------------------------------------------------------- #
def data_block(data):
    return DATA_START + json.dumps(data, indent=2, ensure_ascii=False) + ";"


def data_js(data):
    return "window.CLIMBING_DATA = " + json.dumps(
        data, indent=2, ensure_ascii=False) + ";\n"


def inject_html(src, data):
    """Replace the embedded DATA object in an HTML source string."""
    start = src.index(DATA_START)
    end = src.index(DATA_END, start) + len(DATA_END)
    return src[:start] + data_block(data) + src[end:]


# --------------------------------------------------------------------------- #
# ICS generation
# --------------------------------------------------------------------------- #
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
ICAL_DAY = {"Mon": "MO", "Tue": "TU", "Wed": "WE", "Thu": "TH",
            "Fri": "FR", "Sat": "SA", "Sun": "SU"}
ANCHOR = dt.date(2024, 1, 1)  # a Monday; recurring events start here


def is_student_only(slot):
    # A slot is student/concession-only when its label (ignoring parenthetical
    # asides like BOGOF's "(£17 for 2, students £15 for 2)") says so.
    label = (slot.get("label") or "").lower()
    if "concession" in label:
        return True
    main = re.sub(r"\([^)]*\)", "", label)
    return "student" in main


def money(price):
    # £8 rather than £8.00; keep the pence otherwise (£10.50).
    return "£%d" % price if price == int(price) else "£%.2f" % price


def summary(name, slot):
    """Short event title: gym, price, then "Student" and any calendar_tag.

    Calendar apps cut titles at 10-15 characters, so the gym comes first and
    the deal's own name goes in the description instead.
    """
    bits = [name, money(slot["price"])]
    if is_student_only(slot):
        bits.append("Student")
    if slot.get("calendar_tag"):
        bits.append(slot["calendar_tag"])
    return " ".join(bits)


def calendar_name(gym):
    return gym.get("calendar_name") or gym["name"]


def ics_escape(text):
    return (text.replace("\\", "\\\\").replace(";", "\\;")
                .replace(",", "\\,").replace("\n", "\\n"))


def fold(line):
    """RFC 5545 line folding: max 75 octets, continuation lines start with a space."""
    raw = line.encode("utf-8")
    if len(raw) <= 74:
        return [line]
    out, cur, cur_len = [], "", 0
    limit = 74
    for ch in line:
        chlen = len(ch.encode("utf-8"))
        if cur_len + chlen > limit:
            out.append(cur)
            cur, cur_len, limit = " " + ch, 1 + chlen, 74
        else:
            cur += ch
            cur_len += chlen
    if cur:
        out.append(cur)
    return out


def first_weekday_on_or_after(anchor, day_name):
    target = WEEKDAYS.index(day_name)
    delta = (target - anchor.weekday()) % 7
    return anchor + dt.timedelta(days=delta)


def closed_dates(gyms, slot, day, start_date):
    """Dates on this weekday, from start_date on, when dated hours (date_hours, e.g.
    Christmas) mean none of the gyms is open during the slot. The calendar skips them."""
    dates = set()
    for g in gyms:
        for iso in (g.get("date_hours") or {}):
            d = dt.date.fromisoformat(iso)
            if d >= start_date and WEEKDAYS[d.weekday()] == day:
                dates.add(d)

    def open_during(g, iso):
        h = (g.get("date_hours") or {}).get(iso)
        if h is None:
            return True   # normal hours that day
        return bool(h) and slot["start"] < h[1] and slot["end"] > h[0]

    return sorted(d for d in dates if not any(open_during(g, d.isoformat()) for g in gyms))


def slot_events(gyms, slot, variant, counter, dtstamp):
    """One VEVENT per recurrence day of a magic slot.

    gyms is every gym in a calendar_group that runs this exact slot; they
    share one event, named after the group.
    """
    events = []
    price = slot["price"]
    label = slot.get("label") or "Deal"
    desc_bits = ["%s: £%.2f." % (label, price)]
    if is_student_only(slot):
        desc_bits.append("Students/concession only (ID).")
    if slot.get("except_bank_holidays"):
        desc_bits.append("Not valid on bank holidays.")
    if slot.get("prebook"):
        desc_bits.append("Pre-book.")
    urls = [g.get("prices_url") or g.get("website") or "" for g in gyms]
    if len(gyms) == 1:
        gym = gyms[0]
        if urls[0]:
            desc_bits.append(urls[0])
        description = " ".join(desc_bits)
        title = summary(calendar_name(gym), slot)
        location = gym.get("address") or gym.get("postcode") or ""
        uid_id = gym["id"]
    else:
        group = gyms[0]["calendar_group"]
        description = "\n".join([" ".join(desc_bits)] +
                                 ["%s: %s" % (calendar_name(g), u) if u else calendar_name(g)
                                  for g, u in zip(gyms, urls)])
        title = summary(group, slot)
        location = ", ".join(calendar_name(g) for g in gyms)
        uid_id = re.sub(r"[^a-z0-9]+", "_", group.lower())

    for day in slot["days"]:
        # All-day when the slot is open-ended or covers the whole opening day
        # at every gym it's for.
        open_ended = slot.get("start") == "00:00" and slot.get("end") in ("23:59", "24:00")
        all_day = open_ended or all(
            (g.get("hours") or {}).get(day)
            and slot["start"] <= g["hours"][day][0] and slot["end"] >= g["hours"][day][1]
            for g in gyms)
        counter[0] += 1
        start_date = first_weekday_on_or_after(ANCHOR, day)
        header = ["BEGIN:VEVENT",
                  "UID:cld-%s-%s-%d@londonclimbingfinder" % (variant, uid_id, counter[0]),
                  "DTSTAMP:%s" % dtstamp]
        details = ["SUMMARY:%s" % ics_escape(title), "DESCRIPTION:%s" % ics_escape(description)]
        if location:
            details.append("LOCATION:%s" % ics_escape(location))
        lines = header.copy()
        if all_day:
            lines.append("DTSTART;VALUE=DATE:%s" % start_date.strftime("%Y%m%d"))
            lines.append("DTEND;VALUE=DATE:%s" %
                         (start_date + dt.timedelta(days=1)).strftime("%Y%m%d"))
        else:
            lines.append("DTSTART:%sT%s00" %
                         (start_date.strftime("%Y%m%d"), slot["start"].replace(":", "")))
            lines.append("DTEND:%sT%s00" %
                         (start_date.strftime("%Y%m%d"), slot["end"].replace(":", "")))
        lines.append("RRULE:FREQ=WEEKLY;BYDAY=%s" % ICAL_DAY[day])
        skip = closed_dates(gyms, slot, day, start_date)
        if skip:
            if all_day:
                lines.append("EXDATE;VALUE=DATE:%s" % ",".join(d.strftime("%Y%m%d") for d in skip))
            else:
                lines.append("EXDATE:%s" % ",".join(
                    "%sT%s00" % (d.strftime("%Y%m%d"), slot["start"].replace(":", "")) for d in skip))
        events.append(lines + details + ["END:VEVENT"])

        # A timed deal can still run on a shortened day. Override just that occurrence.
        if not all_day and len(gyms) == 1:
            for iso, hours in sorted((gyms[0].get("date_hours") or {}).items()):
                date = dt.date.fromisoformat(iso)
                if not hours or date < start_date or WEEKDAYS[date.weekday()] != day:
                    continue
                start = max(slot["start"], hours[0])
                end = min(slot["end"], hours[1])
                if start >= end or (start, end) == (slot["start"], slot["end"]):
                    continue
                day_stamp = date.strftime("%Y%m%d")
                events.append(header + [
                    "RECURRENCE-ID:%sT%s00" % (day_stamp, slot["start"].replace(":", "")),
                    "DTSTART:%sT%s00" % (day_stamp, start.replace(":", "")),
                    "DTEND:%sT%s00" % (day_stamp, end.replace(":", "")),
                ] + details + ["END:VEVENT"])
    return events


def build_ics(data, variant):
    """variant: 'all' (every deal) or 'ns' (skip student/concession-only)."""
    stamp_date = data.get("_meta", {}).get("last_research_date", "2026-01-01")
    dtstamp = stamp_date.replace("-", "") + "T000000Z"
    name = ("London Climbing Deals" if variant == "all"
            else "London Climbing Deals (no student-only)")
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0",
             "PRODID:-//London Climbing Finder//Deals//EN",
             "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
             "X-WR-CALNAME:%s" % name,
             "REFRESH-INTERVAL;VALUE=DURATION:P1W", "X-PUBLISHED-TTL:P1W",
             "X-WR-CALDESC:Recurring special cheap climbing slots across London gyms.",
             "X-WR-TIMEZONE:Europe/London"]
    counter = [0]
    # Gyms in the same calendar_group with an identical slot share one event.
    # Once one gym's deal changes, its slot no longer matches and splits off.
    shared = {}  # (group or gym id, slot) -> (slot, [gyms])
    for gym in data["gyms"]:
        for slot in gym.get("magic_slots", []):
            if variant == "ns" and is_student_only(slot):
                continue
            key = (gym.get("calendar_group") or gym["id"],
                   json.dumps(slot, sort_keys=True))
            shared.setdefault(key, (slot, []))[1].append(gym)
    for slot, gyms in shared.values():
        for ev in slot_events(gyms, slot, variant, counter, dtstamp):
            lines.extend(ev)
    lines.append("END:VCALENDAR")
    folded = []
    for line in lines:
        folded.extend(fold(line))
    return "\r\n".join(folded) + "\r\n"


# --------------------------------------------------------------------------- #
# Main
# --------------------------------------------------------------------------- #
def main():
    check = "--check" in sys.argv
    with open(GYMS_JSON, encoding="utf-8") as fh:
        data = json.load(fh)

    targets = {}  # path -> new content
    for name in HTML_FILES:
        path = os.path.join(ROOT, name)
        with open(path, encoding="utf-8") as fh:
            src = fh.read()
        targets[path] = inject_html(src, data)
    targets[os.path.join(ROOT, DATA_JS)] = data_js(data)
    targets[os.path.join(ROOT, ICS_ALL)] = build_ics(data, "all")
    targets[os.path.join(ROOT, ICS_NS)] = build_ics(data, "ns")
    for rel, content in build_gym_page_targets(data).items():
        targets[os.path.join(ROOT, rel)] = content

    stale = []
    for path, new in targets.items():
        try:
            with open(path, encoding="utf-8", newline="") as fh:
                old = fh.read()
        except FileNotFoundError:
            old = None
        if old != new:
            stale.append(path)
            if not check:
                os.makedirs(os.path.dirname(path), exist_ok=True)
                with open(path, "w", encoding="utf-8", newline="") as fh:
                    fh.write(new)

    rel = [os.path.relpath(p, ROOT) for p in stale]
    if check:
        if stale:
            print("STALE derived files (run `python3 tools/sync_data.py` and commit):")
            for r in rel:
                print("  - " + r)
            sys.exit(1)
        print("All derived files are in sync with gyms.json.")
    else:
        if stale:
            print("Updated: " + ", ".join(rel))
        else:
            print("Nothing to do — everything already in sync.")


if __name__ == "__main__":
    main()
