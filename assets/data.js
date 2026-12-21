window.CLIMBING_DATA = {
  "_meta": {
    "currency": "GBP",
    "last_research_date": "2026-12-11",
    "android_app": {
      "version_code": 5,
      "version_name": "0.5",
      "url": "https://github.com/Tutu2652/london-climbing-finder/releases/latest/download/london-climbing-finder.apk"
    },
    "sources": [
      "Opening hours re-checked on every gym's website 2026-11-06; LCC hours and off-peak times read from each centre page's timetable image",
      "Climbing District Bermondsey in-gym 'What's on' board, seen 2026-11-06 (student days, SE16 local day, Sister Sessions, Running District)",
      "The Font price pages (Wandsworth, Borough, Hounslow) and Substation offers re-checked 2026-11-02",
      "Offer and price re-check across all gym websites 2026-10-25 (Substation day-pass prices from the user)",
      "Gantry Climbing (new gym) from gantryclimbing.com 2026-10-25",
      "official gym websites audited 2026-08-05",
      "web research 2026-07-01",
      "user Google Sheet (incorporated 2026-07-01)"
    ],
    "notes": [
      "Prices are 'pay-as-you-go' single day-pass entries unless stated.",
      "'Standard' in the source sheet = adult peak. 'Concession' = student/senior/UC etc. peak.",
      "Off-peak / peak split: where a gym states exact times they are used; otherwise off-peak is assumed to be weekday daytime until 16:00 and is flagged 'offpeak_assumed'. Peak = weekday evenings + all weekend.",
      "'magic_slots' are special cheap windows (e.g. LCC 'Magic Time' £8, Rise super off-peak £7.50, student-saver days). Slots labelled 'student'/'concession' only apply to concession holders.",
      "Multi-site brands share one price list but off-peak windows differ per centre. City Bouldering is split into separate entries (Aldgate, White City, Stratford, Climbing Co Fulham) because each has its own off-peak schedule. 'offpeak_window' may be a single object or a list of objects (e.g. Stratford has different weekday windows).",
      "Where a value is null it was not publicly listed; run the scraper or check the website.",
      "'ac' ('full'|'partial', absent = no confirmed AC) and 'ac_note' describe air conditioning. User-curated July 2026; verify against gym websites when updating."
    ]
  },
  "student_promotions": [
    {
      "scope": "Climbing District",
      "offer": "£5 day passes on Mondays and Fridays at Bermondsey and Tottenham Hale, and Fridays at London Fields, for university students. Under-18s also qualify at Tottenham Hale. Pay at reception; shoe hire £4.",
      "source": "https://climbingdistrict.uk/student-5-day-pass-deal/"
    },
    {
      "scope": "City Bouldering (Aldgate, White City, Stratford, Climbing Co Fulham)",
      "offer": "Bargain £7.50 and Student Saver £9.50 run on different days per centre (see each gym's note). Student Saver anytime: Aldgate Fri, White City Thu, Stratford Mon & Fri, Fulham Tue. Aldgate also runs BOGOF (£17 for two) Saturday eves 5-8pm. Fulham student memberships: 3 months £170, 6 months £320, 12 months £590.",
      "source": "https://www.citybouldering.co.uk/pricing"
    },
    {
      "scope": "The Font (Wandsworth, Borough, Hounslow - Hounslow is cheaper)",
      "offer": "Student Saver £10.50 Mon-Fri before 4pm, Saturday after 4pm and all day Sunday",
      "source": "https://www.the-font.co.uk/student-deals"
    },
    {
      "scope": "Yonder (Walthamstow)",
      "offer": "Student Saver £8 on Tuesdays and Fridays",
      "source": "https://www.thisisyonder.com/yonder-climbing"
    },
    {
      "scope": "London Climbing Centres",
      "offer": "3-month student membership £205; Student Fridays £9.50 at CroyWall",
      "source": "https://londonclimbingcentres.co.uk/prices/"
    }
  ],
  "gyms": [
    {
      "id": "castle",
      "name": "The Castle Climbing Centre",
      "calendar_name": "Castle",
      "about": "Climbing inside a Grade II* listed Victorian water pumping station built in the 1850s, saved from redevelopment by local campaigners and opened as a climbing centre in 1995. Now one of Europe's leading climbing centres, with an organic garden, outdoor boulders and a strong sustainability focus.",
      "brand": "Independent",
      "type": "ropes+bouldering",
      "area": "Manor House / Finsbury Park",
      "borough": "Hackney",
      "zone": 2,
      "postcode": "N4 2HA",
      "lat": 51.5653,
      "lng": -0.0926,
      "website": "https://www.castle-climbing.co.uk/",
      "logo": "assets/logos/castle.png",
      "logo_background": "#1f232c",
      "prices_url": "https://www.castle-climbing.co.uk/prices",
      "payg": {
        "adult_peak": 18.0,
        "adult_offpeak": null,
        "concession_peak": 12.5,
        "concession_offpeak": 10.5
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "08:00",
        "end": "17:00",
        "concession_only": true,
        "except_bank_holidays": true
      },
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £12.50 peak / £10.50 off-peak (Mon-Fri 8am-5pm) for students, under-18s, over-60s, eligible benefits and Blue Light holders. Show ID. Step-free entry £5 for disabilities that make stairs unsafe.",
      "registration_fee": 3.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.castle-climbing.co.uk/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Ropes (230+ routes), auto-belay (40+), bouldering, outdoor garden",
      "membership": {
        "full_monthly": 87,
        "concession_monthly": 72
      },
      "address": "Green Lanes, London N4 2HA",
      "passes": "8 sessions £128 (£92 conc)",
      "hours": {
        "Mon": [
          "08:00",
          "22:00"
        ],
        "Tue": [
          "08:00",
          "22:00"
        ],
        "Wed": [
          "08:00",
          "22:00"
        ],
        "Thu": [
          "08:00",
          "22:00"
        ],
        "Fri": [
          "08:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "20:00"
        ],
        "Sun": [
          "09:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "thecastleclimbingcentre",
      "events_url": "https://www.castle-climbing.co.uk/events",
      "classes_url": "https://www.castle-climbing.co.uk/climbing-courses",
      "boulder_grades": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8"
      ],
      "class_info": "[Taster session](https://www.castle-climbing.co.uk/climbing-courses) £45 (90min); [Bouldering Fundamentals](https://www.castle-climbing.co.uk/climbing-courses) (4-week) and [Learn to Top Rope](https://www.castle-climbing.co.uk/climbing-courses) (1-day) courses; [Bouldering & Roped Climbing Fundamentals 6-week](https://www.castle-climbing.co.uk/climbing-courses) £235 (incl. FREE membership worth £114); [private tuition](https://www.castle-climbing.co.uk/climbing-courses) from 1hr.",
      "socials": [
        "[Top Rope Social](https://www.castle-climbing.co.uk/events/top-rop-social) — Mon & Thu 19:00-21:00, plus Sat 13:45-16:00",
        "[Mixed Bouldering Social](https://www.castle-climbing.co.uk/events/bouldering-social-with-coach) — Mondays (1st Mon coach-led)",
        "[Women's Bouldering Social](https://www.castle-climbing.co.uk/events/womens-bouldering-social-with-coach) — 1st Tue of month (coach-led)",
        "[Original Girlz Social](https://www.castle-climbing.co.uk/events/original-girlz-social) (women) — 2nd Wed of month 19:00-21:00 (free)"
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_60_64",
          "age_65_plus",
          "blue_light_emergency",
          "universal_credit",
          "jsa",
          "pip",
          "working_tax_credit"
        ],
        "source": "https://www.castle-climbing.co.uk/prices"
      },
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 5,
          "label": "Step-free entry",
          "eligible_for": [
            "step_free"
          ],
          "source": "https://www.castle-climbing.co.uk/prices"
        }
      ]
    },
    {
      "id": "arch_bermondsey",
      "name": "Climbing District - Bermondsey",
      "calendar_name": "CD Bermondsey",
      "about": "Climbing District's Building One, billed as London's original bouldering hub: a 15,000 sq ft centre in a former biscuit factory hall a few minutes from Bermondsey tube, and one of the city's largest climbing floors. Steep angles and punchy setting for climbers who like to climb hard, alongside regular resets and workshops for beginners.",
      "brand": "Climbing District",
      "type": "bouldering",
      "area": "Bermondsey",
      "borough": "Southwark",
      "zone": 2,
      "postcode": "SE16 4DG",
      "lat": 51.4934,
      "lng": -0.0609,
      "website": "https://climbingdistrict.uk/",
      "logo": "assets/logos/climbing-district.png",
      "prices_url": "https://climbingdistrict.uk/pricing/",
      "payg": {
        "adult_peak": 15.0,
        "adult_offpeak": null,
        "concession_peak": 12.5,
        "concession_offpeak": null
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "06:00",
        "end": "16:00",
        "concession_only": false
      },
      "offpeak_assumed": true,
      "magic_slots": [
        {
          "days": [
            "Mon",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 5.0,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £12.50. Student Saver £5 day pass on Mondays & Fridays (student ID or UNiDAYS) at Bermondsey and Tottenham Hale. Confirmed at Bermondsey on the in-gym board (seen 6 Nov 2026).",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-11-06",
      "scrape": {
        "url": "https://climbingdistrict.uk/pricing/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, training area, MoonBoard, spray wall, large traverse walls",
      "membership": {
        "full_monthly": 72,
        "concession_monthly": 62
      },
      "address": "Building One, Tower Bridge Business Complex, Drummond Road, London SE16 4DG",
      "passes": "10 punches £125 (£110 conc)",
      "hours": {
        "Mon": [
          "06:30",
          "22:30"
        ],
        "Tue": [
          "06:30",
          "22:30"
        ],
        "Wed": [
          "06:30",
          "22:30"
        ],
        "Thu": [
          "06:30",
          "22:30"
        ],
        "Fri": [
          "06:30",
          "22:30"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://climbingdistrict.uk/activities/workshops-socials/",
      "instagram": "climbingdistrictlondon",
      "classes_url": "https://climbingdistrict.uk/activities/introduction-lessons/",
      "class_info": "[Introduction Lessons](https://climbingdistrict.uk/activities/introduction-lessons/) £20 (1hr small group).",
      "ac": "partial",
      "ac_note": "AC in training room/slab wall",
      "socials": [
        "[Sister Sessions](https://climbingdistrict.uk/activities/sister-sessions/) (Women+) — Wednesdays 19:00, £10 entry",
        "Running District — free run club, Saturdays 09:00, all abilities"
      ],
      "restricted_slots": [
        {
          "days": [
            "Wed"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 8.0,
          "label": "Local Day",
          "postcodes": [
            "SE16"
          ],
          "source": "in-gym board, seen 2026-11-06"
        },
        {
          "days": [
            "Wed"
          ],
          "start": "19:00",
          "end": "22:30",
          "price": 10.0,
          "label": "Sister Sessions",
          "women_only": true,
          "source": "in-gym board, seen 2026-11-06"
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9,
          "label": "Under-18 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://climbingdistrict.uk/pricing/"
        }
      ],
      "colour_grades": [
        {
          "colour": "Black",
          "grades": "VB"
        },
        {
          "colour": "Pink",
          "grades": "V0-V1"
        },
        {
          "colour": "Blue",
          "grades": "V1-V3"
        },
        {
          "colour": "Green",
          "grades": "V2-V4"
        },
        {
          "colour": "Purple",
          "grades": "V3-V5"
        },
        {
          "colour": "White",
          "grades": "V4-V6"
        },
        {
          "colour": "Teal",
          "grades": "V5-V7"
        },
        {
          "colour": "Yellow",
          "grades": "V6-V8"
        },
        {
          "colour": "Red",
          "grades": "V9+"
        }
      ],
      "date_hours": {
        "2026-12-24": [
          "10:00",
          "18:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-28": [
          "09:00",
          "21:00"
        ],
        "2026-12-31": [
          "10:00",
          "18:00"
        ],
        "2027-01-01": []
      },
      "date_hours_source": "climbingdistrict.uk/opening-hours-directions (Christmas & New Year hours), seen 2026-12-21; 27 and 29-30 Dec usual hours"
    },
    {
      "id": "stronghold",
      "name": "Climbing District - Tottenham Hale",
      "calendar_name": "CD Tottenham",
      "about": "Climbing District's Tottenham Hale centre, a few minutes from the Victoria line station (or ten minutes' walk from Seven Sisters). A lively, well-equipped hub with a café, shop and full training area, and its own Tottenham Hale-only offers.",
      "brand": "Climbing District",
      "type": "ropes+bouldering",
      "area": "Tottenham Hale",
      "borough": "Haringey",
      "zone": 3,
      "postcode": "N15 4BE",
      "lat": 51.5854,
      "lng": -0.0607,
      "website": "https://climbingdistrict.uk/climbing-gym/tottenham-hale/",
      "logo": "assets/logos/climbing-district.png",
      "prices_url": "https://climbingdistrict.uk/climbing-gym/tottenham-hale/",
      "payg": {
        "adult_peak": 13.0,
        "adult_offpeak": 8.5,
        "concession_peak": 10.5,
        "concession_offpeak": null
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Fri"
        ],
        "start": "07:00",
        "end": "16:00",
        "concession_only": false
      },
      "offpeak_assumed": true,
      "magic_slots": [
        {
          "days": [
            "Mon",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 5.0,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £10.50; under-18 £8.50. Adult off-peak £8.50 on Mondays and Fridays. University students and under-18s £5 all day Mondays and Fridays. Pay at reception; bring university ID with an expiry date or UNiDAYS if claiming student entry. Junior supervision rules apply.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-25",
      "scrape": {
        "url": "https://climbingdistrict.uk/climbing-gym/tottenham-hale/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Ropes, bouldering, gym",
      "membership": {
        "full_monthly": 60,
        "concession_monthly": 50
      },
      "address": "The Archives, Unit 10 High Cross Centre, Fountayne Road, London N15 4BE",
      "passes": "10 punches £110 (£75 off-peak, £90 conc, £70 under-18); one month £67 (£47 off-peak, £57 conc); 6 months £300 (£200 off-peak, £250 conc); off-peak monthly membership £40. All Tottenham Hale only.",
      "hours": {
        "Mon": [
          "07:00",
          "22:30"
        ],
        "Tue": [
          "07:00",
          "22:30"
        ],
        "Wed": [
          "08:00",
          "22:30"
        ],
        "Thu": [
          "08:00",
          "22:30"
        ],
        "Fri": [
          "07:00",
          "22:30"
        ],
        "Sat": [
          "09:00",
          "19:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://climbingdistrict.uk/activities/workshops-socials/",
      "instagram": "stronghold_uk",
      "classes_url": "https://climbingdistrict.uk/activities/introduction-lessons/",
      "class_info": "[Introduction Lessons](https://climbingdistrict.uk/activities/introduction-lessons/) £20 (1hr small group).",
      "socials": [
        "[Climb With Us](https://climbingdistrict.uk/activities/workshops-socials/) — 1.5hr coached social, £5 incl. a café drink (excl. entry) — Mon V1-4, Wed V2-5",
        "[Sister Sessions](https://climbingdistrict.uk/activities/sister-sessions/) (Women+)"
      ],
      "colour_grades": [
        {
          "colour": "Black",
          "grades": "VB"
        },
        {
          "colour": "Pink",
          "grades": "V0-V1"
        },
        {
          "colour": "Blue",
          "grades": "V1-V3"
        },
        {
          "colour": "Green",
          "grades": "V2-V4"
        },
        {
          "colour": "Purple",
          "grades": "V3-V5"
        },
        {
          "colour": "White",
          "grades": "V4-V6"
        },
        {
          "colour": "Teal",
          "grades": "V5-V7"
        },
        {
          "colour": "Yellow",
          "grades": "V6-V8"
        },
        {
          "colour": "Red",
          "grades": "V9+"
        }
      ],
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 5,
          "label": "Under-18 £5 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://climbingdistrict.uk/student-5-day-pass-deal/"
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 8.5,
          "label": "Under-18 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://climbingdistrict.uk/climbing-gym/tottenham-hale/"
        }
      ],
      "date_hours": {
        "2026-12-24": [
          "10:00",
          "18:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-28": [
          "09:00",
          "21:00"
        ],
        "2026-12-31": [
          "10:00",
          "18:00"
        ],
        "2027-01-01": []
      },
      "date_hours_source": "climbingdistrict.uk/opening-hours-directions (Christmas & New Year hours), seen 2026-12-21; 27 and 29-30 Dec usual hours"
    },
    {
      "id": "climbingdistrict_londonfields",
      "name": "Climbing District - London Fields",
      "calendar_name": "CD London Fields",
      "about": "A bright, open bouldering gym just off Broadway Market, with creative setting, good training facilities and a café for a post-climb coffee. A few minutes from Cambridge Heath Overground, or ten minutes' walk from Bethnal Green tube.",
      "brand": "Climbing District",
      "type": "bouldering",
      "area": "London Fields",
      "borough": "Hackney",
      "zone": 2,
      "postcode": "E8 4FX",
      "lat": 51.5345,
      "lng": -0.0602,
      "website": "https://climbingdistrict.uk/",
      "logo": "assets/logos/climbing-district.png",
      "prices_url": "https://climbingdistrict.uk/pricing/",
      "payg": {
        "adult_peak": 15.0,
        "adult_offpeak": null,
        "concession_peak": 12.5,
        "concession_offpeak": null
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "06:00",
        "end": "16:00",
        "concession_only": false
      },
      "offpeak_assumed": true,
      "magic_slots": [
        {
          "days": [
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 5.0,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £12.50. University students £5 all day Fridays with a valid university ID showing an expiry date or UNiDAYS. Pay at reception; shoe hire £4.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-25",
      "scrape": {
        "url": "https://climbingdistrict.uk/pricing/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, Kilter board",
      "membership": {
        "full_monthly": 72,
        "concession_monthly": 62
      },
      "address": "Unit 30, Canal Place, Andrews Road, London E8 4FX",
      "passes": "10 punches £125 (£110 conc)",
      "hours": {
        "Mon": [
          "07:00",
          "22:30"
        ],
        "Tue": [
          "07:00",
          "22:30"
        ],
        "Wed": [
          "07:00",
          "22:30"
        ],
        "Thu": [
          "07:00",
          "22:30"
        ],
        "Fri": [
          "07:00",
          "22:30"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://climbingdistrict.uk/activities/workshops-socials/",
      "instagram": "stronghold_ldnf",
      "classes_url": "https://climbingdistrict.uk/activities/introduction-lessons/",
      "class_info": "[Introduction Lessons](https://climbingdistrict.uk/activities/introduction-lessons/) £20 (1hr small group).",
      "socials": [
        "[Climb With Us](https://climbingdistrict.uk/activities/workshops-socials/) — 1.5hr coached social, £5 incl. a café drink (excl. entry) — Wed V3-5, Fri V1-3",
        "[Sister Sessions](https://climbingdistrict.uk/activities/sister-sessions/) (Women+)"
      ],
      "events": [
        {
          "date": "2026-11-14",
          "start": "18:00",
          "title": "Team Boulder Arena final watch party",
          "details": "TBA5 from Paris, shown live. Arrive from 18:00; timings may change. Book with the QR code on the gym's poster. Also streamed on YouTube.",
          "url": "https://climbingdistrict.uk/activities/workshops-socials/",
          "source": "in-gym board and poster at Bermondsey, seen 2026-11-06"
        }
      ],
      "ac": "full",
      "ac_note": "air conditioned",
      "colour_grades": [
        {
          "colour": "Black",
          "grades": "VB"
        },
        {
          "colour": "Pink",
          "grades": "V0-V1"
        },
        {
          "colour": "Blue",
          "grades": "V1-V3"
        },
        {
          "colour": "Green",
          "grades": "V2-V4"
        },
        {
          "colour": "Purple",
          "grades": "V3-V5"
        },
        {
          "colour": "White",
          "grades": "V4-V6"
        },
        {
          "colour": "Teal",
          "grades": "V5-V7"
        },
        {
          "colour": "Yellow",
          "grades": "V6-V8"
        },
        {
          "colour": "Red",
          "grades": "V9+"
        }
      ],
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9,
          "label": "Under-18 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://climbingdistrict.uk/pricing/"
        }
      ],
      "date_hours": {
        "2026-12-24": [
          "10:00",
          "18:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-28": [
          "09:00",
          "21:00"
        ],
        "2026-12-31": [
          "10:00",
          "18:00"
        ],
        "2027-01-01": []
      },
      "date_hours_source": "climbingdistrict.uk/opening-hours-directions (Christmas & New Year hours), seen 2026-12-21; 27 and 29-30 Dec usual hours"
    },
    {
      "id": "cb_aldgate",
      "name": "City Bouldering Aldgate",
      "calendar_name": "Aldgate",
      "brand": "City Bouldering",
      "type": "bouldering",
      "area": "Aldgate",
      "borough": "City of London",
      "zone": 1,
      "postcode": "EC3N 1AH",
      "lat": 51.5144,
      "lng": -0.0745,
      "website": "https://www.citybouldering.co.uk/locations/city-bouidering-aldgate",
      "logo": "assets/logos/city-bouldering.png",
      "prices_url": "https://www.citybouldering.co.uk/pricing",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 14.0,
        "concession_peak": 15.0,
        "concession_offpeak": 14.0
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "09:00",
        "end": "15:00",
        "concession_only": false
      },
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Sun"
          ],
          "start": "16:30",
          "end": "20:00",
          "price": 7.5,
          "label": "Bargain",
          "prebook": true
        },
        {
          "days": [
            "Mon"
          ],
          "start": "08:00",
          "end": "10:00",
          "price": 7.5,
          "label": "Bargain",
          "except_bank_holidays": true,
          "prebook": true
        },
        {
          "days": [
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sat"
          ],
          "start": "17:00",
          "end": "20:00",
          "price": 8.5,
          "label": "BOGOF (£17 for 2, students £15 for 2)",
          "prebook": true,
          "calendar_tag": "in pairs"
        }
      ],
      "student_note": "Concession £15. Bargain £7.50 (pre-book); Student Saver £9.50 Fridays; BOGOF £17 for two on Saturday eves 5-8pm.",
      "registration_fee": 3.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.citybouldering.co.uk/pricing",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering (100+ problems), traverse, Kilter board, gym/training area, showers",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "33 Aldgate High Street, London EC3N 1AH",
      "passes": "10 climbs £148 (£130 conc); 20 climbs £280 (£246 conc)",
      "hours": {
        "Mon": [
          "06:30",
          "23:00"
        ],
        "Tue": [
          "06:30",
          "23:00"
        ],
        "Wed": [
          "06:30",
          "23:00"
        ],
        "Thu": [
          "06:30",
          "23:00"
        ],
        "Fri": [
          "06:30",
          "23:00"
        ],
        "Sat": [
          "09:00",
          "22:00"
        ],
        "Sun": [
          "09:00",
          "22:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.citybouldering.co.uk/climbing-events-for-adults",
      "instagram": "aldgatecitybouldering",
      "classes_url": "https://www.citybouldering.co.uk/coaching",
      "class_info": "[Intro to Bouldering](https://www.citybouldering.co.uk/events/intro-to-bouldering) £36 (1hr, incl. 2 weeks free, all 4 sites); [Fundamentals V0-V1](https://www.citybouldering.co.uk/events/fundamentals) £85 (£50 members, all 4 sites); [Intermediate V2-V4](https://www.citybouldering.co.uk/events/technical-foundations) £85 (£50 members, not Fulham); [Advanced Tactics V4-V6](https://www.citybouldering.co.uk/events/elite-tactics) £90 (£60 members); 1hr [private coaching](https://www.citybouldering.co.uk/events/private-coaching) £50 member / £60",
      "socials": [
        "[Beginner's Social](https://www.citybouldering.co.uk/events/beginner) — new boulderers (see website for time)",
        "[Monday Madness](https://www.citybouldering.co.uk/events/monday-madness-social) — Mon 19:00-20:30, coached on the new set, £17 (members free)",
        "[Send Sisters](https://www.citybouldering.co.uk/events/stratford-send-sisters) (Women+) — Fri 19:00-20:00, £9.50"
      ],
      "restricted_slots": [
        {
          "days": [
            "Fri"
          ],
          "start": "19:00",
          "end": "20:00",
          "price": 9.5,
          "label": "Send Sisters",
          "women_only": true,
          "source": "citybouldering.co.uk event page + user, 2026-11-26"
        }
      ],
      "ac": "partial",
      "ac_note": "AC in annex only",
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "nhs",
          "disabled",
          "carer"
        ],
        "source": "https://www.citybouldering.co.uk/pricing"
      }
    },
    {
      "id": "cb_whitecity",
      "name": "City Bouldering White City",
      "calendar_name": "White City",
      "brand": "City Bouldering",
      "type": "ropes+bouldering",
      "area": "White City / Shepherd's Bush",
      "borough": "Hammersmith & Fulham",
      "zone": 2,
      "postcode": "W12 7HB",
      "lat": 51.5094,
      "lng": -0.2231,
      "website": "https://www.citybouldering.co.uk/locations/city-bouldering-white-city",
      "logo": "assets/logos/city-bouldering.png",
      "prices_url": "https://www.citybouldering.co.uk/pricing",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 14.0,
        "concession_peak": 15.0,
        "concession_offpeak": 14.0
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "10:00",
        "end": "15:00",
        "concession_only": false
      },
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Tue"
          ],
          "start": "09:00",
          "end": "15:00",
          "price": 7.5,
          "label": "Bargain",
          "prebook": true
        },
        {
          "days": [
            "Sun"
          ],
          "start": "17:00",
          "end": "21:00",
          "price": 7.5,
          "label": "Bargain",
          "prebook": true
        },
        {
          "days": [
            "Thu"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9.5,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £15. Bargain £7.50 (pre-book); Student Saver £9.50 Thursdays.",
      "registration_fee": 3.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.citybouldering.co.uk/pricing",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, auto-belay (9 routes)",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "Ariel Way, White City, London W12 7HB",
      "passes": "10 climbs £148 (£130 conc); 20 climbs £280 (£246 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "22:30"
        ],
        "Tue": [
          "10:00",
          "22:30"
        ],
        "Wed": [
          "10:00",
          "22:30"
        ],
        "Thu": [
          "10:00",
          "22:30"
        ],
        "Fri": [
          "10:00",
          "22:30"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.citybouldering.co.uk/climbing-events-for-adults",
      "instagram": "cityboulderingwestfield",
      "classes_url": "https://www.citybouldering.co.uk/coaching",
      "class_info": "[Intro to Bouldering](https://www.citybouldering.co.uk/events/intro-to-bouldering) £36 (1hr, incl. 2 weeks free, all 4 sites); [Fundamentals V0-V1](https://www.citybouldering.co.uk/events/fundamentals) £85 (£50 members, all 4 sites); [Intermediate V2-V4](https://www.citybouldering.co.uk/events/technical-foundations) £85 (£50 members, not Fulham); [Advanced Tactics V4-V6](https://www.citybouldering.co.uk/events/elite-tactics) £90 (£60 members); 1hr [private coaching](https://www.citybouldering.co.uk/events/private-coaching) £50 member / £60",
      "socials": [
        "[Beginner's Social](https://www.citybouldering.co.uk/events/beginner) — new boulderers (see website for time)",
        "[Student Social](https://www.citybouldering.co.uk/events/student-social) — Thu 18:00-21:00, £9.50 entry",
        "[Members Social](https://www.citybouldering.co.uk/events/members-social) — Fri, members only (free)",
        "[Drill It!](https://www.citybouldering.co.uk/events/drill-it) — Tue 19:00-20:00, coached drills, £14.95 (members free)"
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "nhs",
          "disabled",
          "carer"
        ],
        "source": "https://www.citybouldering.co.uk/pricing"
      }
    },
    {
      "id": "cb_stratford",
      "name": "City Bouldering Stratford",
      "calendar_name": "Stratford",
      "brand": "City Bouldering",
      "type": "bouldering",
      "area": "Stratford",
      "borough": "Newham",
      "zone": 2,
      "postcode": "E15 2JA",
      "lat": 51.5371,
      "lng": -0.0038,
      "website": "https://www.citybouldering.co.uk/locations/city-bouldering-stratford",
      "logo": "assets/logos/city-bouldering.png",
      "prices_url": "https://www.citybouldering.co.uk/pricing",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 14.0,
        "concession_peak": 15.0,
        "concession_offpeak": 14.0
      },
      "offpeak_window": [
        {
          "days": [
            "Tue",
            "Wed",
            "Thu"
          ],
          "start": "09:00",
          "end": "15:00",
          "concession_only": false
        },
        {
          "days": [
            "Mon",
            "Fri"
          ],
          "start": "10:00",
          "end": "15:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Wed"
          ],
          "start": "09:00",
          "end": "15:00",
          "price": 7.5,
          "label": "Bargain",
          "prebook": true
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "21:00",
          "price": 7.5,
          "label": "Bargain",
          "prebook": true
        },
        {
          "days": [
            "Mon",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9.5,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £15. Bargain £7.50 (pre-book); Student Saver £9.50 Mondays & Fridays.",
      "registration_fee": 3.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.citybouldering.co.uk/pricing",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, Kilter board, fitness area",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "234 High Street, Stratford, London E15 2JA",
      "passes": "10 climbs £148 (£130 conc); 20 climbs £280 (£246 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "22:30"
        ],
        "Tue": [
          "07:00",
          "22:30"
        ],
        "Wed": [
          "07:00",
          "22:30"
        ],
        "Thu": [
          "07:00",
          "22:30"
        ],
        "Fri": [
          "10:00",
          "22:30"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.citybouldering.co.uk/climbing-events-for-adults",
      "instagram": "cityboulderingstratford",
      "classes_url": "https://www.citybouldering.co.uk/coaching",
      "class_info": "[Intro to Bouldering](https://www.citybouldering.co.uk/events/intro-to-bouldering) £36 (1hr, incl. 2 weeks free, all 4 sites); [Fundamentals V0-V1](https://www.citybouldering.co.uk/events/fundamentals) £85 (£50 members, all 4 sites); [Intermediate V2-V4](https://www.citybouldering.co.uk/events/technical-foundations) £85 (£50 members, not Fulham); [Advanced Tactics V4-V6](https://www.citybouldering.co.uk/events/elite-tactics) £90 (£60 members); 1hr [private coaching](https://www.citybouldering.co.uk/events/private-coaching) £50 member / £60",
      "socials": [
        "[Beginner's Social](https://www.citybouldering.co.uk/events/beginner) — new boulderers (see website for time)",
        "[Routes & Roots](https://www.citybouldering.co.uk/events/routes-roots) — Sun 18:00-21:00 (Black & POC climbers), £9.50 incl shoes, members free",
        "[Send Sisters](https://www.citybouldering.co.uk/events/stratford-send-sisters) (Women+) — Thu 19:00-20:00, £9.50",
        "[Queer Climbers Social](https://www.citybouldering.co.uk/events/queer-climbers-social) — Fri 19:00-20:00, £9.50 incl shoes, members free",
        "[Geeks Who Climb](https://www.citybouldering.co.uk/events/geeks-who-climb) — 1st Sat monthly, £7.50, members free",
        "[Bend & Boulder](https://www.citybouldering.co.uk/events/bend-and-boulder-mobility-sessions) — 45min mobility/stretching, £20 incl entry (members free)"
      ],
      "restricted_slots": [
        {
          "days": [
            "Thu"
          ],
          "start": "19:00",
          "end": "20:00",
          "price": 9.5,
          "label": "Send Sisters",
          "women_only": true,
          "source": "citybouldering.co.uk event page + user, 2026-11-26"
        }
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "nhs",
          "disabled",
          "carer"
        ],
        "source": "https://www.citybouldering.co.uk/pricing"
      }
    },
    {
      "id": "mileend",
      "name": "Mile End Climbing Wall",
      "calendar_name": "Mile End",
      "about": "Run by the charity Develop through Challenge, in an old pipe engineering works in Mile End Park, open since the late 1980s. A big, relaxed and informal wall (about 1,500 m² of climbing) used by charities, schools and clubs as much as regulars, with the Board Room and the famous Monkey House for training. Proud to be one of London's most affordable walls; your entry supports the charity.",
      "brand": "Independent",
      "type": "ropes+bouldering",
      "area": "Mile End",
      "borough": "Tower Hamlets",
      "zone": 2,
      "postcode": "E3 5BN",
      "lat": 51.5277,
      "lng": -0.0399,
      "website": "https://www.mileendwall.org.uk/",
      "logo": "assets/logos/mileend.png",
      "prices_url": "https://www.mileendwall.org.uk/memberships-and-entries",
      "payg": {
        "adult_peak": 14.5,
        "adult_offpeak": null,
        "concession_peak": 10.0,
        "concession_offpeak": null
      },
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "07:00",
          "end": "09:30",
          "price": 5.0,
          "label": "super off-peak",
          "except_bank_holidays": true
        },
        {
          "days": [
            "Wed",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 7.0,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Students £7 on Wed & Fri (student ID). Other concessions (over-65s, Universal Credit, PIP) £10. Super off-peak £5, Mon-Fri 7-9:30am.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.mileendwall.org.uk/memberships-and-entries",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Ropes, auto-belay, bouldering, outdoor wall",
      "membership": {
        "full_monthly": 60,
        "concession_monthly": null
      },
      "address": "Haverfield Road, London E3 5BN",
      "passes": "30-day pass £75 (£60 conc); 10-climb punchcard £120; student 20-climb £160",
      "hours": {
        "Mon": [
          "07:00",
          "22:00"
        ],
        "Tue": [
          "07:00",
          "22:00"
        ],
        "Wed": [
          "07:00",
          "22:00"
        ],
        "Thu": [
          "07:00",
          "22:00"
        ],
        "Fri": [
          "07:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "20:00"
        ],
        "Sun": [
          "09:00",
          "20:00"
        ]
      },
      "date_hours": {
        "2026-12-24": [],
        "2026-12-25": [],
        "2026-12-26": [
          "10:00",
          "18:00"
        ],
        "2026-12-27": [
          "10:00",
          "18:00"
        ],
        "2026-12-31": [
          "10:00",
          "18:00"
        ],
        "2027-01-01": [
          "10:00",
          "18:00"
        ]
      },
      "date_hours_source": "in-gym board (Holiday opening hours), seen 2026-11-26; 21-23 and 28-30 Dec normal hours",
      "hours_assumed": false,
      "instagram": "mileendclimbing",
      "events_url": "https://www.mileendwall.org.uk/index.php/socials-and-events",
      "classes_url": "https://www.mileendwall.org.uk/",
      "class_info": "[Bouldering Induction](https://www.mileendwall.org.uk/index.php/courses/categories/bouldering-courses) £23 (1hr); [Roped Climbing Induction](https://www.mileendwall.org.uk/index.php/courses/categories/roped-courses) £75 (5h45m); [Lead Climbing Essentials](https://www.mileendwall.org.uk/index.php/courses/categories/roped-courses) £120 (7h30m); [Beginner Setting Experience](https://www.mileendwall.org.uk/index.php/courses/categories/route-setting) £120. Ages 14+.",
      "route_setting_url": "https://www.mileendwall.org.uk/about-us",
      "socials": [
        "[Women+ social](https://www.mileendwall.org.uk/index.php/socials-and-events) — Thu 19:25–20:40 (free social + shoe hire, pay entry)",
        "[Queer climb social](https://www.mileendwall.org.uk/index.php/socials-and-events) — first Monday of the month"
      ],
      "colour_grades": [
        {
          "colour": "White"
        },
        {
          "colour": "Red"
        },
        {
          "colour": "Blue"
        },
        {
          "colour": "Green"
        },
        {
          "colour": "Yellow"
        },
        {
          "colour": "Teal"
        },
        {
          "colour": "Black"
        },
        {
          "colour": "Orange"
        }
      ]
    },
    {
      "id": "the_font_wandsworth",
      "name": "The Font Wandsworth",
      "calendar_name": "Font Wandsworth",
      "calendar_group": "Font",
      "about": "The Font's newest site, in Southside Shopping Centre on Garratt Lane, and the only one with ropes: hundreds of boulders plus auto-belay and roped walls up to 12 m, all regularly reset. There's a large functional fitness space (free weights, sled, squat and bench stations, calisthenics rig) and a café-bar with a workspace.",
      "brand": "The Font",
      "type": "ropes+bouldering",
      "area": "Wandsworth",
      "borough": "Wandsworth",
      "zone": 2,
      "postcode": "SW18 4TF",
      "lat": 51.4548,
      "lng": -0.193,
      "website": "https://www.the-font.co.uk/wandsworth",
      "logo": "assets/logos/the-font.png",
      "prices_url": "https://www.the-font.co.uk/wandsworth/prices",
      "payg": {
        "adult_peak": 20.0,
        "adult_offpeak": 17.0,
        "concession_peak": 18.0,
        "concession_offpeak": 16.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "18:00",
          "concession_only": false
        },
        {
          "days": [
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "price": 10.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "23:59",
          "price": 10.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 10.5,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £18 peak, £16 off-peak (bouldering only); ropes & bouldering £20 / £17. Student Saver £10.50 before 4pm Mon-Fri, after 4pm Sat & all-day Sun (student ID needed). Student term-time membership from £42/mo (12-month Bronze; 3/6/9-month options; Silver +fitness classes, Gold unlimited fitness).",
      "registration_fee": 3.5,
      "verified": true,
      "last_checked": "2026-11-02",
      "scrape": {
        "url": "https://www.the-font.co.uk/wandsworth/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, ropes/auto-belay, fitness, yoga",
      "membership": {
        "full_monthly": 80,
        "concession_monthly": 65
      },
      "address": "52-58 Garratt Lane, London SW18 4TF",
      "passes": "Ropes & bouldering single entry £23 peak / £20 off-peak (£20 / £17 conc). Bouldering: 5 passes £90 (£78 conc); 10 passes £168 (£150 conc). Ropes & bouldering: 5 passes £100 (£90 conc); 10 passes £193 (£170 conc)",
      "hours": {
        "Mon": [
          "06:00",
          "22:00"
        ],
        "Tue": [
          "06:00",
          "22:00"
        ],
        "Wed": [
          "06:00",
          "22:00"
        ],
        "Thu": [
          "06:00",
          "22:00"
        ],
        "Fri": [
          "06:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "18:00"
        ],
        "Sun": [
          "09:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.the-font.co.uk/whats-on",
      "instagram": "thefontwandsworth",
      "classes_url": "https://www.the-font.co.uk/adult-coaching",
      "class_info": "[Intro to Bouldering](https://www.the-font.co.uk/adult-coaching) £32 (1hr); [Intro to Roped Climbing](https://www.the-font.co.uk/adult-coaching) £120 (6hr); [V0-V2 technique workshops](https://www.the-font.co.uk/adult-coaching) (footwork, handholds, route reading) £27 (90min). Coaching at Wandsworth.",
      "socials": [
        "[Women's Climbing Social](https://www.the-font.co.uk/news-and-articles/social-schedule-wandsworth) — 19:00-21:00 (Wandsworth 2.0)"
      ],
      "colour_grades": [
        {
          "colour": "White",
          "grades": "VB"
        },
        {
          "colour": "Green",
          "grades": "V0-V1"
        },
        {
          "colour": "Red",
          "grades": "V0-V2"
        },
        {
          "colour": "Blue",
          "grades": "V1-V3"
        },
        {
          "colour": "Yellow",
          "grades": "V2-V4"
        },
        {
          "colour": "Orange",
          "grades": "V3-V5"
        },
        {
          "colour": "Pink",
          "grades": "V4-V6"
        },
        {
          "colour": "Black",
          "grades": "V5-V7"
        },
        {
          "colour": "Purple",
          "grades": "V7-V9"
        },
        {
          "colour": "Teal",
          "grades": "V10+"
        }
      ],
      "date_hours": {
        "2026-12-23": [
          "08:00",
          "12:00"
        ],
        "2026-12-24": [
          "08:00",
          "12:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-31": [
          "08:00",
          "16:00"
        ],
        "2027-01-01": [
          "08:00",
          "16:00"
        ]
      },
      "date_hours_source": "the-font.co.uk/news-and-articles/christmas-opening-hours-2026, seen 2026-12-21; 27-30 Dec open as normal"
    },
    {
      "id": "the_font_borough",
      "name": "The Font Borough",
      "calendar_name": "Font Borough",
      "calendar_group": "Font",
      "about": "A 9,000 sq ft bouldering gym at Bankside, a short walk from London Bridge, Southwark, Blackfriars and Borough, graded progressively from first-timers to competition climbers. Its café and bar serves speciality coffee, pastries and local craft beer, alongside a functional fitness gym, strength and mobility classes, women's socials and physio sessions.",
      "brand": "The Font",
      "type": "bouldering",
      "area": "Borough",
      "borough": "Southwark",
      "zone": 1,
      "postcode": "SE1 9BL",
      "lat": 51.5073,
      "lng": -0.0971,
      "website": "https://www.the-font.co.uk/borough",
      "logo": "assets/logos/the-font.png",
      "prices_url": "https://www.the-font.co.uk/borough/prices",
      "payg": {
        "adult_peak": 20.0,
        "adult_offpeak": 17.0,
        "concession_peak": 18.0,
        "concession_offpeak": 16.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "18:00",
          "concession_only": false
        },
        {
          "days": [
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "price": 10.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "23:59",
          "price": 10.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 10.5,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £18 peak, £16 off-peak. Student Saver £10.50 before 4pm Mon-Fri, after 4pm Sat & all-day Sun (student ID needed). Student term-time membership from £42/mo (12-month Bronze; 3/6/9-month options; Silver +fitness classes, Gold unlimited fitness).",
      "registration_fee": 3.5,
      "verified": true,
      "last_checked": "2026-11-02",
      "scrape": {
        "url": "https://www.the-font.co.uk/borough/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, fitness",
      "membership": {
        "full_monthly": 80,
        "concession_monthly": 65
      },
      "address": "Unit 1B, Triptych Place, 185 Park Street, Bankside, London SE1 9BL",
      "passes": "5 passes £90 (£78 conc); 10 passes £168 (£150 conc)",
      "hours": {
        "Mon": [
          "07:00",
          "22:00"
        ],
        "Tue": [
          "07:00",
          "22:00"
        ],
        "Wed": [
          "07:00",
          "22:00"
        ],
        "Thu": [
          "07:00",
          "22:00"
        ],
        "Fri": [
          "07:00",
          "22:00"
        ],
        "Sat": [
          "10:00",
          "18:00"
        ],
        "Sun": [
          "10:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.the-font.co.uk/whats-on",
      "instagram": "thefontborough",
      "classes_url": "https://www.the-font.co.uk/adult-coaching",
      "class_info": "Bouldering intro sessions & coaching workshops (prices at booking). Roped climbing & workshops run at Wandsworth.",
      "socials": [
        "[Women's Climbing Social](https://www.the-font.co.uk/news-and-articles/social-schedule-borough) — 19:00-21:00",
        "[Women's Tension Board Social](https://www.the-font.co.uk/news-and-articles/social-schedule-borough) — alt Tuesdays 18:00-20:00 (V3+)"
      ],
      "colour_grades": [
        {
          "colour": "White",
          "grades": "VB"
        },
        {
          "colour": "Green",
          "grades": "V0-V1"
        },
        {
          "colour": "Red",
          "grades": "V0-V2"
        },
        {
          "colour": "Blue",
          "grades": "V1-V3"
        },
        {
          "colour": "Yellow",
          "grades": "V2-V4"
        },
        {
          "colour": "Orange",
          "grades": "V3-V5"
        },
        {
          "colour": "Pink",
          "grades": "V4-V6"
        },
        {
          "colour": "Black",
          "grades": "V5-V7"
        },
        {
          "colour": "Purple",
          "grades": "V7-V9"
        },
        {
          "colour": "Teal",
          "grades": "V10+"
        }
      ],
      "date_hours": {
        "2026-12-23": [
          "10:00",
          "14:00"
        ],
        "2026-12-24": [
          "10:00",
          "14:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-31": [
          "10:00",
          "16:00"
        ],
        "2027-01-01": [
          "10:00",
          "18:00"
        ]
      },
      "date_hours_source": "the-font.co.uk/news-and-articles/christmas-opening-hours-2026, seen 2026-12-21; 27-30 Dec open as normal"
    },
    {
      "id": "the_font_hounslow",
      "name": "The Font Hounslow",
      "calendar_name": "Font Hounslow",
      "calendar_group": "Font",
      "about": "Formerly Hang, now part of The Font: a 5,400 sq ft bouldering gym packed with varied angles, plus the latest training boards and a fitness gym with fingerboards. The workspace and lounge sit on a raised level with views over the centre. Opposite Asda on Smithy Lane, near Hounslow East and Central, and 8 minutes from Heathrow Terminals 2 & 3.",
      "brand": "The Font",
      "type": "bouldering",
      "area": "Hounslow",
      "borough": "Hounslow",
      "zone": 4,
      "postcode": "TW3 1EH",
      "lat": 51.4705,
      "lng": -0.3619,
      "website": "https://www.the-font.co.uk/hounslow",
      "logo": "assets/logos/the-font.png",
      "prices_url": "https://www.the-font.co.uk/hounslow/prices",
      "payg": {
        "adult_peak": 19.0,
        "adult_offpeak": 17.0,
        "concession_peak": 17.0,
        "concession_offpeak": 14.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "18:00",
          "concession_only": false
        },
        {
          "days": [
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "price": 10.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sat"
          ],
          "start": "16:00",
          "end": "23:59",
          "price": 10.5,
          "label": "Student Saver (concession)"
        },
        {
          "days": [
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 10.5,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £17 peak, £14 off-peak. Student Saver £10.50 before 4pm Mon-Fri, after 4pm Sat & all-day Sun (student ID needed). Student term-time membership from £42/mo (12-month Bronze; 3/6/9-month options; Silver +fitness classes, Gold unlimited fitness).",
      "registration_fee": 3.5,
      "verified": true,
      "last_checked": "2026-11-02",
      "scrape": {
        "url": "https://www.the-font.co.uk/hounslow/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, MoonBoard, Kilter board, fitness gym, café, showers, lockers, workspace",
      "membership": {
        "full_monthly": 75,
        "concession_monthly": 60
      },
      "address": "High Street Quarter, 9 Smithy Lane, Hounslow TW3 1EH",
      "passes": "5 passes £84 (£75 conc); 10 passes £155 (£130 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "21:30"
        ],
        "Tue": [
          "10:00",
          "21:30"
        ],
        "Wed": [
          "10:00",
          "21:30"
        ],
        "Thu": [
          "10:00",
          "21:30"
        ],
        "Fri": [
          "10:00",
          "21:30"
        ],
        "Sat": [
          "10:00",
          "18:00"
        ],
        "Sun": [
          "10:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.the-font.co.uk/whats-on",
      "instagram": "thefonthounslow",
      "classes_url": "https://www.the-font.co.uk/adult-coaching",
      "class_info": "Bouldering intro sessions & coaching workshops (prices at booking). Roped climbing & workshops run at Wandsworth.",
      "socials": [
        "[Board Social](https://www.the-font.co.uk/news-and-articles/social-schedule-hounslow) — Mon 18:30-20:30",
        "[Women’s Social](https://www.the-font.co.uk/news-and-articles/social-schedule-hounslow) — Wed 19:00-20:30",
        "[Open Social](https://www.the-font.co.uk/news-and-articles/social-schedule-hounslow) — Thu 18:00-20:00"
      ],
      "colour_grades": [
        {
          "colour": "White",
          "grades": "VB"
        },
        {
          "colour": "Green",
          "grades": "V0-V1"
        },
        {
          "colour": "Red",
          "grades": "V0-V2"
        },
        {
          "colour": "Blue",
          "grades": "V1-V3"
        },
        {
          "colour": "Yellow",
          "grades": "V2-V4"
        },
        {
          "colour": "Orange",
          "grades": "V3-V5"
        },
        {
          "colour": "Pink",
          "grades": "V4-V6"
        },
        {
          "colour": "Black",
          "grades": "V5-V7"
        },
        {
          "colour": "Purple",
          "grades": "V7-V9"
        },
        {
          "colour": "Teal",
          "grades": "V10+"
        }
      ],
      "date_hours": {
        "2026-12-23": [
          "10:00",
          "14:00"
        ],
        "2026-12-24": [
          "10:00",
          "14:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-31": [
          "10:00",
          "17:00"
        ],
        "2027-01-01": []
      },
      "date_hours_source": "the-font.co.uk/news-and-articles/christmas-opening-hours-2026, seen 2026-12-21; 27-30 Dec open as normal"
    },
    {
      "id": "yonder",
      "name": "Yonder Climbing",
      "calendar_name": "Yonder",
      "about": "Independent and rooted in Walthamstow, Yonder began in 2016 as a Kickstarter project: London's first climbing, yoga and workspace under one roof (\"between a rock and a workspace\"). It mixes climbing, coworking and wellbeing into one community, tries to learn names and faces, and runs an access-to-climbing scheme to bring in more people.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Walthamstow / Blackhorse Road",
      "borough": "Waltham Forest",
      "zone": 3,
      "postcode": "E17 6DP",
      "lat": 51.5896,
      "lng": -0.0408,
      "website": "https://www.thisisyonder.com/",
      "logo": "assets/logos/yonder.png",
      "prices_url": "https://www.thisisyonder.com/yonder-climbing",
      "payg": {
        "adult_peak": 15.0,
        "adult_offpeak": null,
        "concession_peak": 12.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Tue",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 8.0,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £12 / under-18 £10. Student £8 on Tuesdays & Fridays.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.thisisyonder.com/yonder-climbing",
        "method": "image-board",
        "needs_js": true
      },
      "facilities": "Bouldering, yoga, coworking",
      "membership": {
        "full_monthly": 70,
        "concession_monthly": 60
      },
      "address": "4-6 Hookers Road, Walthamstow, London E17 6DP",
      "passes": "10 pass £135 (£110 conc); 5 pass £72",
      "hours": {
        "Mon": [
          "07:00",
          "22:00"
        ],
        "Tue": [
          "07:00",
          "22:00"
        ],
        "Wed": [
          "07:00",
          "22:00"
        ],
        "Thu": [
          "07:00",
          "22:00"
        ],
        "Fri": [
          "07:00",
          "22:00"
        ],
        "Sat": [
          "08:00",
          "18:00"
        ],
        "Sun": [
          "08:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "price_images": [
        "baa9bd35-8434-4687-98e5-cce5868b03ba/PASS+PACKS.jpg",
        "1286907c-514a-46a7-b648-a99ffb9a6eca/MEMBERSHIPS.jpg",
        "4f12153b-a6fa-4ede-a729-cc89a619f2de/PASS+PACKS_1.jpg"
      ],
      "price_image_note": "Prices are image boards on thisisyonder.com/yonder-climbing; auto-check watches whether these image assets are swapped (a change means prices likely changed - re-read the board manually).",
      "events_url": "https://www.thisisyonder.com/events-social-and-courses",
      "instagram": "yonder.climbing",
      "classes_url": "https://www.thisisyonder.com/coaching-courses-intro",
      "class_info": "[The Boulder Experience](https://www.thisisyonder.com/coaching-courses-intro) £25 (1hr intro, incl. kit + day entry). [Ground Up bouldering essentials](https://www.thisisyonder.com/coaching-courses-intro) £85 (3x1.5hr, incl. membership during course + 20% off shoes).",
      "socials": [
        "[Boulder Buds socials](https://www.thisisyonder.com/events-social-and-courses) — open, queer and running-club sessions (see calendar)",
        "[BSL Bouldering Social](https://www.thisisyonder.com/events-social-and-courses) — selected Mondays 18:30-21:30, £9.50 incl. shoes"
      ],
      "ac": "full",
      "ac_note": "air conditioning and fans"
    },
    {
      "id": "the_reach",
      "name": "The Reach",
      "calendar_name": "The Reach",
      "about": "Billed as the home of South London climbing. Run by a company set up in 2003 to take people, especially disadvantaged young people, on outdoor adventures, it opened this big indoor wall in Woolwich in 2010: bouldering, auto-belays, top-roping and lead, with a welcoming, fully qualified team.",
      "brand": "Independent",
      "type": "ropes+bouldering",
      "area": "Woolwich",
      "borough": "Greenwich",
      "zone": 4,
      "postcode": "SE18 5NR",
      "lat": 51.4944,
      "lng": 0.043,
      "website": "https://thereach.org.uk/",
      "logo": "assets/logos/the-reach.png",
      "prices_url": "https://thereach.org.uk/prices",
      "payg": {
        "adult_peak": 15.0,
        "adult_offpeak": 12.0,
        "concession_peak": 12.0,
        "concession_offpeak": 10.0
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "06:00",
        "end": "16:00",
        "concession_only": false,
        "except_bank_holidays": true
      },
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £12 peak / £10 off-peak (students, over-65s, paraclimbers, means-tested benefits). Off-peak Mon-Fri before 4pm.",
      "registration_fee": 5.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://thereach.org.uk/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Ropes (65 routes), lead, top-rope, auto-belay (12), bouldering",
      "membership": {
        "full_monthly": 59,
        "concession_monthly": null
      },
      "address": "Unit 6, Mellish Industrial Estate, Harrington Way, Woolwich, London SE18 5NR",
      "passes": "10-session pack £125 (no expiry)",
      "hours": {
        "Mon": [
          "10:00",
          "22:00"
        ],
        "Tue": [
          "10:00",
          "22:00"
        ],
        "Wed": [
          "10:00",
          "22:00"
        ],
        "Thu": [
          "10:00",
          "22:00"
        ],
        "Fri": [
          "10:00",
          "22:00"
        ],
        "Sat": [
          "10:00",
          "19:00"
        ],
        "Sun": [
          "10:00",
          "19:00"
        ]
      },
      "hours_assumed": false,
      "route_setting_url": "https://thereach.org.uk/walls",
      "events_url": "https://thereach.org.uk/events",
      "instagram": "thereachclimbingwall",
      "classes_url": "https://thereach.org.uk/courses",
      "class_info": "[Taster session](https://thereach.org.uk/courses/taster-session) £20; [Beginners Course](https://thereach.org.uk/courses/reach-beginners-course) £70; [Skills courses](https://thereach.org.uk/courses/all) £25 each; [Learn to Lead](https://thereach.org.uk/courses/learn-lead-climb) £75; [1-to-1 coaching](https://thereach.org.uk/courses/development-coaching-1-1) £120.",
      "concession_eligibility": {
        "eligible_for": [
          "age_65_plus",
          "paraclimber",
          "universal_credit",
          "means_tested"
        ],
        "source": "https://thereach.org.uk/prices"
      },
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 8,
          "label": "Under-18 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://thereach.org.uk/prices"
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 14,
          "label": "BMC member entry",
          "eligible_for": [
            "bmc_member"
          ],
          "source": "https://thereach.org.uk/prices"
        }
      ]
    },
    {
      "id": "rise",
      "name": "Rise Climbing",
      "calendar_name": "Rise",
      "temporarily_closed": "Temporarily closed until further notice (gym website, 26 Oct 2026), after structural problems were found at its Canning Town building.",
      "about": "An independent bouldering gym, training centre, café and chill space in Canning Town, aiming to be a home away from home for the community, with free monthly improvers sessions and social clubs.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Canning Town",
      "borough": "Newham",
      "zone": 3,
      "postcode": "E16 1ZA",
      "lat": 51.5112,
      "lng": 0.0128,
      "website": "https://www.rise-climbing.com/",
      "logo": "assets/logos/rise.png",
      "prices_url": "https://www.rise-climbing.com/entry-memberships",
      "payg": {
        "adult_peak": 16.0,
        "adult_offpeak": 12.5,
        "concession_peak": 12.0,
        "concession_offpeak": 10.5
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "06:00",
        "end": "16:00",
        "concession_only": false,
        "except_bank_holidays": true
      },
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Tue",
            "Thu"
          ],
          "start": "06:00",
          "end": "10:00",
          "price": 7.5,
          "label": "super off-peak"
        },
        {
          "days": [
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 7.5,
          "label": "Student Friday (concession, incl. shoes)"
        },
        {
          "days": [
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 7.5,
          "label": "Board Friday (board only)",
          "calendar_tag": "board only"
        }
      ],
      "student_note": "Concession £12 peak / £10.50 off-peak (Mon-Fri before 4pm, excl. bank holidays). Super off-peak £7.50 Tue & Thu before 10am. Student Fridays £7.50 (incl. shoes); Board Friday £7.50 (board only). Pay-what-you-can available.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.rise-climbing.com/entry-memberships",
        "method": "regex",
        "needs_js": true
      },
      "facilities": "Bouldering, traverse, TB2, MoonBoard, set board, gym/training area, café/bar, showers",
      "membership": {
        "full_monthly": 68.5,
        "concession_monthly": 55.5
      },
      "address": "Unit 6, Caxton Works, Hoy Street, Canning Town, London E16 1ZA",
      "passes": "10 punches £135 (£105 conc, no expiry); 1-month pass £75 (£62 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "22:00"
        ],
        "Tue": [
          "06:00",
          "22:00"
        ],
        "Wed": [
          "10:00",
          "22:00"
        ],
        "Thu": [
          "06:00",
          "22:00"
        ],
        "Fri": [
          "10:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "18:00"
        ],
        "Sun": [
          "09:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.rise-climbing.com/events-socials",
      "instagram": "theriseclimbingproject",
      "classes_url": "https://www.rise-climbing.com/courses-coaching",
      "class_info": "FREE [Improvers classes](https://www.rise-climbing.com/improvers) (monthly, group coaching — just pay entry); [1-to-1 coaching](https://www.rise-climbing.com/private-coaching) £40 members / £65 non (1hr, incl. entry + shoes; +£20 per extra person).",
      "socials": [
        "Free monthly community socials (chess, mahjong, life drawing, karaoke…) — free with entry — [details](https://www.rise-climbing.com/events-socials)"
      ]
    },
    {
      "id": "sen",
      "name": "Sen Climbing",
      "calendar_name": "Sen",
      "about": "A Japanese-run bouldering gym (sen, 千, means \"a thousand\" and stands for endless possibility) bringing the style, quality and atmosphere of Japanese gyms to London. It focuses on the satisfaction of solving problems and personal growth, a place to connect with Japanese culture, and helping strong climbers build careers.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Lambeth North",
      "borough": "Lambeth",
      "zone": 1,
      "postcode": "SE1 7DR",
      "lat": 51.4986,
      "lng": -0.1139,
      "website": "https://www.climbinggymsen.co.uk/",
      "logo": "assets/logos/sen.png",
      "prices_url": "https://www.climbinggymsen.co.uk/",
      "payg": {
        "adult_peak": 16.0,
        "adult_offpeak": null,
        "concession_peak": 14.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £14 for full-time students (physical ID) or Team GB. No off-peak rate.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.climbinggymsen.co.uk/",
        "method": "regex",
        "needs_js": true
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 72.5,
        "concession_monthly": 62.5
      },
      "address": "Railway Arch 210, Newnham Terrace, London SE1 7DR",
      "passes": "10 day passes £135 (£115 conc)",
      "hours": {
        "Mon": [
          "11:00",
          "22:00"
        ],
        "Tue": [
          "11:00",
          "22:00"
        ],
        "Wed": [
          "11:00",
          "22:00"
        ],
        "Thu": [
          "11:00",
          "22:00"
        ],
        "Fri": [
          "11:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "20:00"
        ],
        "Sun": [
          "09:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "climbing_gym_sen",
      "classes_url": "https://www.climbinggymsen.co.uk/firstvisit",
      "class_info": "[Coaching](https://www.climbinggymsen.co.uk/firstvisit) 60-90min: Beginner £40, Intermediate £55, Advanced £65 (+£10-£20 per extra climber).",
      "colour_grades": [
        {
          "colour": "White"
        },
        {
          "colour": "Orange"
        },
        {
          "colour": "Pink"
        },
        {
          "colour": "Yellow"
        },
        {
          "colour": "Green"
        },
        {
          "colour": "Purple"
        }
      ],
      "concession_eligibility": {
        "eligible_for": [
          "team_gb"
        ],
        "source": "https://www.climbinggymsen.co.uk/prices"
      }
    },
    {
      "id": "westway",
      "name": "Westway Climbing Centre",
      "calendar_name": "Westway",
      "about": "London's biggest climbing wall, climbing since 1994 at the Westway Sports & Fitness Centre (run by Everyone Active): 350 routes on 110 rope lines up to 13.5 m, 450 m² of bouldering reset every month, auto-belays and a serious training room. A family-friendly, all-ages centre known for its NICAS and junior coaching.",
      "brand": "Independent",
      "type": "ropes+bouldering",
      "area": "White City / Ladbroke Grove",
      "borough": "Hammersmith & Fulham",
      "zone": 2,
      "postcode": "W10 6RP",
      "lat": 51.5155,
      "lng": -0.2206,
      "website": "https://www.everyoneactive.com/centre/westway-sports-fitness-centre/climbing-centre/",
      "logo": "assets/logos/westway.jpg",
      "prices_url": "https://www.everyoneactive.com/centre/westway-sports-fitness-centre/pricelist/",
      "payg": {
        "adult_peak": 16.5,
        "adult_offpeak": 13.5,
        "concession_peak": 13.0,
        "concession_offpeak": 10.0
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "08:00",
        "end": "17:00",
        "concession_only": false
      },
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £13 peak / £10 off-peak.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-25",
      "scrape": {
        "url": "https://www.everyoneactive.com/centre/westway-sports-fitness-centre/pricelist/",
        "method": "regex",
        "needs_js": true
      },
      "facilities": "Ropes (350+ routes), lead, top-rope, auto-belay (8), bouldering, training rooms/boards",
      "membership": {
        "full_monthly": 82,
        "concession_monthly": 68
      },
      "address": "Westway Sports Centre, 1 Crowthorne Road, London W10 6RP",
      "passes": "5 for £50; 10 for £90; 20 for £170",
      "hours": {
        "Mon": [
          "08:00",
          "21:45"
        ],
        "Tue": [
          "08:00",
          "21:45"
        ],
        "Wed": [
          "08:00",
          "21:45"
        ],
        "Thu": [
          "08:00",
          "21:45"
        ],
        "Fri": [
          "08:00",
          "21:45"
        ],
        "Sat": [
          "08:00",
          "20:00"
        ],
        "Sun": [
          "08:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "westway_climbing",
      "events_url": "https://www.everyoneactive.com/centre/westway-sports-fitness-centre/climbing-events/",
      "classes_url": "https://www.everyoneactive.com/centre/westway-sports-fitness-centre/adult-climbing/",
      "class_info": "[Adult taster](https://www.everyoneactive.com/centre/westway-sports-fitness-centre/adult-climbing/) £30 (90min, incl. shoes + harness); beginner course £120; 1-to-1 coaching from £65/hr.",
      "socials": [
        "[Adult Club Night](https://www.everyoneactive.com/centre/westway-sports-fitness-centre/adult-climbing/) — Mon & Wed 19:00-21:00 (competent rope climbers, free with membership or pay entry)",
        "[Women’s Climbing Morning](https://www.everyoneactive.com/centre/westway-sports-fitness-centre/adult-climbing/) — Wed 10:00-12:00 (instructor-led, free with membership or pay entry)"
      ]
    },
    {
      "id": "climbing_co_fulham",
      "name": "Climbing Co Fulham (City Bouldering)",
      "calendar_name": "Climbing Co",
      "about": "One of London's original bouldering gyms: it opened in 2011 as Urban Ascent, became The Climbing Hangar's London site in 2016, and is now run by City Bouldering as Climbing Co Fulham, keeping its own identity and prices. It sets every Thursday, so the whole gym is new every five weeks, and it's a minute's walk from Parsons Green tube.",
      "brand": "City Bouldering",
      "type": "bouldering",
      "area": "Parsons Green",
      "borough": "Hammersmith & Fulham",
      "zone": 2,
      "postcode": "SW6 4HH",
      "lat": 51.4764,
      "lng": -0.1995,
      "website": "https://www.citybouldering.co.uk/locations/climbing-co-fulham",
      "logo": "assets/logos/city-bouldering.png",
      "prices_url": "https://www.citybouldering.co.uk/pricing",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": null,
        "concession_peak": 14.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Mon"
          ],
          "start": "10:00",
          "end": "16:00",
          "price": 7.5,
          "label": "Bargain",
          "prebook": true
        },
        {
          "days": [
            "Tue"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9.5,
          "label": "Student Saver (concession)"
        }
      ],
      "student_note": "Concession £14 (peak price at all times). Bargain £7.50 Mondays; Student Saver £9.50 Tuesdays. Fulham-only student membership: 3 months £170, 6 months £320, 12 months £590.",
      "registration_fee": 3.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://www.citybouldering.co.uk/pricing",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, training area, showers/changing, café, retail shop",
      "membership": {
        "full_monthly": 59.99,
        "concession_monthly": null
      },
      "address": "5 Parsons Green Depot, 33-35 Parsons Green Lane, London SW6 4HH",
      "passes": "10 climbs £99",
      "hours": {
        "Mon": [
          "07:00",
          "22:00"
        ],
        "Tue": [
          "10:00",
          "22:00"
        ],
        "Wed": [
          "07:00",
          "22:00"
        ],
        "Thu": [
          "10:00",
          "22:00"
        ],
        "Fri": [
          "07:00",
          "21:00"
        ],
        "Sat": [
          "09:00",
          "19:00"
        ],
        "Sun": [
          "09:00",
          "19:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://www.citybouldering.co.uk/climbing-events-for-adults",
      "classes_url": "https://www.citybouldering.co.uk/coaching",
      "class_info": "[Intro to Bouldering](https://www.citybouldering.co.uk/events/intro-to-bouldering) £36 (1hr, incl. 2 weeks free, all 4 sites); [Fundamentals V0-V1](https://www.citybouldering.co.uk/events/fundamentals) £85 (£50 members, all 4 sites); [Intermediate V2-V4](https://www.citybouldering.co.uk/events/technical-foundations) £85 (£50 members, not Fulham); [Advanced Tactics V4-V6](https://www.citybouldering.co.uk/events/elite-tactics) £90 (£60 members); 1hr [private coaching](https://www.citybouldering.co.uk/events/private-coaching) £50 member / £60",
      "socials": [
        "[Send Sisters](https://www.citybouldering.co.uk/events/stratford-send-sisters) (Women+) — Fri 19:00-21:00, £9.50"
      ],
      "restricted_slots": [
        {
          "days": [
            "Fri"
          ],
          "start": "19:00",
          "end": "21:00",
          "price": 9.5,
          "label": "Send Sisters",
          "women_only": true,
          "source": "citybouldering.co.uk event page + user, 2026-11-26"
        }
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "nhs",
          "disabled",
          "carer"
        ],
        "source": "https://www.citybouldering.co.uk/pricing"
      }
    },
    {
      "id": "substation_brixton",
      "name": "Substation Brixton",
      "calendar_name": "Substation",
      "about": "A bouldering and fitness centre in Brixton (with a sister site in Macclesfield) that uses its own grading system: start and top tags with levels 1–6 instead of colour grades, so routes mix hold colours and climbers spread across the wall. Alongside the climbing there's a fitness studio, a wild sauna and plunge, and a café, pizzeria and workspace.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Brixton Hill",
      "borough": "Lambeth",
      "zone": 2,
      "postcode": "SW2 5DZ",
      "lat": 51.4588,
      "lng": -0.1283,
      "website": "https://brixton.substation.co.uk/",
      "logo": "assets/logos/substation.png",
      "prices_url": "https://brixton.substation.co.uk/climbing/book-a-climb",
      "payg": {
        "adult_peak": 18.0,
        "adult_offpeak": 16.0,
        "concession_peak": 15.0,
        "concession_offpeak": 13.0
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "07:00",
        "end": "15:00",
        "concession_only": false,
        "except_bank_holidays": true
      },
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £15 peak / £13 off-peak (over-60s, NHS/emergency services, JSA, disabled, students; ID needed). Off-peak Mon-Fri 7am-3pm.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-25",
      "scrape": {
        "url": "https://brixton.substation.co.uk/climbing/book-a-climb",
        "method": "regex",
        "needs_js": true
      },
      "facilities": "Bouldering, fitness gym, studio classes, sauna/cold plunge, café, showers/lockers, free parking",
      "membership": {
        "full_monthly": 82,
        "concession_monthly": 66
      },
      "address": "Unit 13, Ellerslie Square Industrial Estate, Brixton Hill, London SW2 5DZ",
      "passes": "10x climb pass from £130 (10 climbs for the price of 9)",
      "hours": {
        "Mon": [
          "07:00",
          "22:00"
        ],
        "Tue": [
          "07:00",
          "22:00"
        ],
        "Wed": [
          "07:00",
          "22:00"
        ],
        "Thu": [
          "07:00",
          "22:00"
        ],
        "Fri": [
          "07:00",
          "22:00"
        ],
        "Sat": [
          "08:00",
          "20:00"
        ],
        "Sun": [
          "08:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://brixton.substation.co.uk/events",
      "instagram": "substation.brixton",
      "classes_url": "https://brixton.substation.co.uk/climbing/adult-coaching",
      "class_info": "[Bouldering Basics Course](https://brixton.substation.co.uk/climbing/adult-coaching) £120 (4-week beginner group); [private coaching](https://brixton.substation.co.uk/climbing/adult-coaching) £60/session. Members get 20% off group coaching.",
      "socials": [
        "[Monday Board Social](https://brixton.substation.co.uk/events/monday-board-social) — Mon 6pm+",
        "[Thursday Climbing Social](https://brixton.substation.co.uk/events/everybody-social) — Thu 18:00-20:00 (coached)",
        "[Women's Social](https://brixton.substation.co.uk/events/weekly-womens-social) — Fri 18:30+ (free, no booking)"
      ],
      "date_hours": {
        "2026-12-24": [
          "07:00",
          "16:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [
          "10:00",
          "18:00"
        ],
        "2026-12-27": [
          "10:00",
          "20:00"
        ],
        "2026-12-28": [
          "08:00",
          "20:00"
        ],
        "2026-12-29": [
          "08:00",
          "20:00"
        ],
        "2026-12-30": [
          "08:00",
          "20:00"
        ],
        "2026-12-31": [
          "10:00",
          "18:00"
        ],
        "2027-01-01": [
          "10:00",
          "20:00"
        ]
      },
      "date_hours_source": "brixton.substation.co.uk home page (Christmas hours), seen 2026-12-21"
    },
    {
      "id": "gantry",
      "name": "Gantry Climbing",
      "calendar_name": "Gantry",
      "about": "A brand-new, non-profit independent gym at Canada Water, built around community and aiming to make climbing affordable for everyone, with a fairer-access scheme and a dedicated kids' wall. Full opening hours begin on 2 January 2027. Adults-only hours are 6–10pm on weekdays and 4–7pm at weekends. From 24 December 2026 through 1 January 2027, adults-only hours are 4–6pm on days the gym is open.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Canada Water / Surrey Quays",
      "borough": "Southwark",
      "zone": 2,
      "postcode": "SE16 7LL",
      "lat": 51.4954,
      "lng": -0.0476,
      "website": "https://gantryclimbing.com/",
      "logo": "assets/logos/gantry.png",
      "prices_url": "https://gantryclimbing.com/",
      "payg": {
        "adult_peak": 14.0,
        "adult_offpeak": null,
        "concession_peak": 12.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Wed"
          ],
          "start": "17:00",
          "end": "22:00",
          "price": 6.0,
          "label": "Student Night (concession)"
        },
        {
          "days": [
            "Sun"
          ],
          "start": "15:00",
          "end": "19:00",
          "price": 8.0,
          "label": "Sunday Slayer"
        }
      ],
      "student_note": "Concession £12 (students, teachers, NHS & Blue Light, Forces, carers, Blue Badge, PIP/DLA/Attendance Allowance; bring proof); under-18 £9. Student Night £6 Wednesdays from 5pm (student ID).",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-25",
      "scrape": {
        "url": "https://gantryclimbing.com/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering (120+ problems, V0-V8), training board, circuit wall, gym area, kids wall",
      "membership": {
        "full_monthly": 65,
        "concession_monthly": 55
      },
      "address": "24-26 Surrey Quays Shopping Centre, London SE16 7LL",
      "passes": "10 visits £115 (£100 conc, £75 under-18; valid 12 months); 12 months prepaid £650 (£550 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "22:00"
        ],
        "Tue": [
          "10:00",
          "22:00"
        ],
        "Wed": [
          "10:00",
          "22:00"
        ],
        "Thu": [
          "10:00",
          "22:00"
        ],
        "Fri": [
          "10:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "19:00"
        ],
        "Sun": [
          "09:00",
          "19:00"
        ]
      },
      "hours_assumed": false,
      "concession_eligibility": {
        "eligible_for": [
          "blue_light",
          "nhs",
          "teacher",
          "armed_forces",
          "carer",
          "blue_badge",
          "pip",
          "dla",
          "attendance_allowance"
        ],
        "source": "https://gantryclimbing.com/"
      },
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9,
          "label": "Under-18 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://gantryclimbing.com/"
        }
      ],
      "date_hours": {
        "2026-12-07": [
          "14:00",
          "22:00"
        ],
        "2026-12-08": [
          "14:00",
          "22:00"
        ],
        "2026-12-09": [
          "14:00",
          "22:00"
        ],
        "2026-12-10": [
          "14:00",
          "22:00"
        ],
        "2026-12-11": [
          "14:00",
          "22:00"
        ],
        "2026-12-14": [
          "14:00",
          "22:00"
        ],
        "2026-12-15": [
          "14:00",
          "22:00"
        ],
        "2026-12-16": [
          "14:00",
          "22:00"
        ],
        "2026-12-17": [
          "14:00",
          "22:00"
        ],
        "2026-12-18": [
          "14:00",
          "22:00"
        ],
        "2026-12-21": [
          "14:00",
          "22:00"
        ],
        "2026-12-22": [
          "14:00",
          "22:00"
        ],
        "2026-12-23": [
          "14:00",
          "22:00"
        ],
        "2026-12-24": [
          "10:00",
          "18:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-27": [
          "10:00",
          "18:00"
        ],
        "2026-12-28": [
          "10:00",
          "18:00"
        ],
        "2026-12-29": [
          "10:00",
          "18:00"
        ],
        "2026-12-30": [
          "10:00",
          "18:00"
        ],
        "2026-12-31": [
          "10:00",
          "18:00"
        ],
        "2027-01-01": []
      },
      "date_hours_source": "Gantry Climbing Team’s Opening Hours Update, supplied 2026-12-11"
    },
    {
      "id": "blocfit",
      "name": "Blocfit Brixton",
      "calendar_name": "Blocfit",
      "about": "A bouldering and fitness gym in a Brixton railway arch since 2018. Members get the sauna, a guidebook library, free coffee on weekday mornings (6–8am) and unlimited guest passes for friends trying climbing for the first time.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Brixton / Loughborough Junction",
      "borough": "Lambeth",
      "zone": 2,
      "postcode": "SW9 8RR",
      "lat": 51.4651,
      "lng": -0.1028,
      "website": "https://www.blocfit.co.uk/",
      "logo": "assets/logos/blocfit.png",
      "logo_background": "#4a4a4a",
      "prices_url": "https://www.blocfit.co.uk/prices",
      "payg": {
        "adult_peak": 14.0,
        "adult_offpeak": null,
        "concession_peak": 12.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Wed"
          ],
          "start": "06:00",
          "end": "22:00",
          "price": 7.0,
          "label": "Student Wednesday (concession, incl. shoes)"
        }
      ],
      "student_note": "Concession £12 for students (UniDays not accepted), teachers, Blue Light and Fire & Rescue services; proof required. Student Wednesday £7 including shoe hire. Student rolling membership £42/mo.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-26",
      "scrape": {
        "url": "https://www.blocfit.co.uk/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, fitness gym, sauna (with rolling membership), shoe & chalk hire £4",
      "membership": {
        "full_monthly": 63,
        "concession_monthly": 57
      },
      "address": "Arch 266, 241 Coldharbour Lane, Brixton, London SW9 8RR",
      "passes": "10 entries £125 (£105 conc); 1 month prepaid £69 (£60 conc, no sauna); student rolling membership £42/mo; gym + sauna £50/mo; gym only £30/mo",
      "hours": {
        "Mon": [
          "06:00",
          "22:00"
        ],
        "Tue": [
          "06:00",
          "22:00"
        ],
        "Wed": [
          "06:00",
          "22:00"
        ],
        "Thu": [
          "06:00",
          "22:00"
        ],
        "Fri": [
          "06:00",
          "22:00"
        ],
        "Sat": [
          "10:00",
          "18:00"
        ],
        "Sun": [
          "10:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "blocfit",
      "events_url": "https://www.blocfit.co.uk/events",
      "classes_url": "https://www.blocfit.co.uk/courses-and-coaching",
      "class_info": "[Courses & coaching](https://www.blocfit.co.uk/courses-and-coaching) — see the website for current courses and prices.",
      "concession_eligibility": {
        "eligible_for": [
          "blue_light",
          "teacher",
          "emergency_services_fire"
        ],
        "source": "https://www.blocfit.co.uk/prices"
      }
    },
    {
      "id": "muro",
      "name": "Muro Climbing Peckham",
      "calendar_name": "Muro",
      "about": "An independent, community-focused bouldering wall in a Peckham railway arch by Copeland Park. Deliberately intimate, it aims to be a home-from-home for Peckham's diverse local community, with an open, playful atmosphere for climbers of every level.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Peckham Rye",
      "borough": "Southwark",
      "zone": 2,
      "postcode": "SE15 2AG",
      "lat": 51.4695,
      "lng": -0.0621,
      "website": "https://www.muroclimbing.com/",
      "logo": "assets/logos/muro.png",
      "prices_url": "https://www.muroclimbing.com/",
      "payg": {
        "adult_peak": 16.0,
        "adult_offpeak": null,
        "concession_peak": 12.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £12 for students, teachers, Blue Light and low-income support (JSA, UC etc.). Under-16 £8.50, supervised 1:1 by a parent or guardian. First-time visitors: 3 day passes for the price of 2 (£32, £24 conc).",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-26",
      "scrape": {
        "url": "https://www.muroclimbing.com/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "High-density bouldering wall, competition-height bouldering wall, shoe & chalk hire £4",
      "membership": {
        "full_monthly": 65,
        "concession_monthly": 53
      },
      "address": "Railway Arch, 845 & 846 Brayards Road, London SE15 2AG",
      "passes": "10 entries £135 (£105 conc, 12 months); 1 month prepaid £75 (£65 conc); 6 months prepaid £330; 1 year prepaid £650 (£520 conc); annual flex £55/mo (£43 conc)",
      "hours": {
        "Mon": [
          "11:00",
          "22:00"
        ],
        "Tue": [
          "11:00",
          "22:00"
        ],
        "Wed": [
          "11:00",
          "22:00"
        ],
        "Thu": [
          "11:00",
          "22:00"
        ],
        "Fri": [
          "11:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "18:00"
        ],
        "Sun": [
          "09:00",
          "18:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "muro_peckham",
      "classes_url": "https://www.muroclimbing.com/page/classes-and-coaching",
      "class_info": "[Intro to Bouldering](https://www.muroclimbing.com/page/intro-to-bouldering) coached session for new adult climbers; [Bouldering Fundamentals](https://www.muroclimbing.com/page/bouldering-fundamentals) 3-week technique course; [new climber packages](https://www.muroclimbing.com/page/new-climber-packages) incl. 3 months' unlimited climbing with coaching (£150).",
      "events_url": "https://www.muroclimbing.com/page/events",
      "concession_eligibility": {
        "eligible_for": [
          "blue_light",
          "teacher",
          "universal_credit",
          "jsa"
        ],
        "source": "https://www.muroclimbing.com/"
      },
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 8.5,
          "label": "Under-16 day pass (1:1 supervision)",
          "eligible_for": [
            "age_11_15"
          ],
          "source": "https://www.muroclimbing.com/"
        }
      ]
    },
    {
      "id": "rhino_bromley",
      "name": "Rhino Boulder Bromley",
      "calendar_name": "Rhino",
      "about": "Bromley's climbing hub, built for everyone from first-timers to strong climbers, with quick links to central London and Kent. Climbing, coworking desks and a café in one place, a big youth community, and Climb & Connect: free climbing for referred Bromley residents, funded by the council and the NHS.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Bromley town centre",
      "borough": "Bromley",
      "zone": 5,
      "postcode": "BR1 1TR",
      "lat": 51.4023,
      "lng": 0.0173,
      "website": "https://rhinoboulder.co.uk/",
      "logo": "assets/logos/rhino.png",
      "prices_url": "https://rhinoboulder.co.uk/climbing-prices/",
      "payg": {
        "adult_peak": 15.5,
        "adult_offpeak": null,
        "concession_peak": 12.5,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Fri"
          ],
          "start": "10:00",
          "end": "22:00",
          "price": 9.5,
          "label": "Student Friday (concession, incl. shoes)"
        }
      ],
      "student_note": "Concession £12.50: under-18s, full-time students with in-date ID or enrolment letter (NUS/ISIC not accepted), jobseekers, PIP, over-60s, Blue Light, National Disability or Carers Card. Student Friday £9.50 all day incl. shoe hire (uni, sixth form or college students 16+, no booking). Pay-what-you-can membership for those in greatest need.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-26",
      "scrape": {
        "url": "https://rhinoboulder.co.uk/climbing-prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering only, routes graded by tag colour and reset regularly; dedicated training area; stretch & warm-up area; yoga & Pilates; coworking space with extended hours; café & shop; changing rooms & showers; private lockers; dust extraction; shoe hire £4.50 (free for members), chalk £1. Under-14s climb Mon-Fri until 7pm, weekends until 5pm",
      "membership": {
        "full_monthly": 69.5,
        "concession_monthly": 56
      },
      "address": "Units 6 & 7, The Mall, Bromley BR1 1TR",
      "passes": "10 entries £135 (£109 conc, 6 months); 1-year pass £795 (£640 conc); adult + 1 child £107.50/mo, adult + 2 children £145.50/mo",
      "hours": {
        "Mon": [
          "10:00",
          "22:00"
        ],
        "Tue": [
          "10:00",
          "22:00"
        ],
        "Wed": [
          "10:00",
          "22:00"
        ],
        "Thu": [
          "10:00",
          "22:00"
        ],
        "Fri": [
          "10:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "20:00"
        ],
        "Sun": [
          "09:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "rhinoboulder_bromley",
      "events_url": "https://rhinoboulder.co.uk/news/",
      "classes_url": "https://rhinoboulder.co.uk/classes-courses/",
      "class_info": "[Adult Improvers](https://rhinoboulder.co.uk/classes-courses/) Mondays 7:30-9pm, max 6, £12.50 + entry; [first-time sessions](https://rhinoboulder.co.uk/classes-courses/); [kids climbing](https://rhinoboulder.co.uk/kids-climbing/); [yoga & Pilates](https://rhinoboulder.co.uk/yoga/); [Climb & Connect](https://rhinoboulder.co.uk/climb-connect/).",
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_60_64",
          "age_65_plus",
          "blue_light",
          "jsa",
          "pip",
          "disabled",
          "carer"
        ],
        "source": "https://rhinoboulder.co.uk/climbing-prices/"
      },
      "date_hours": {
        "2026-12-24": [
          "09:00",
          "18:00"
        ],
        "2026-12-25": [],
        "2026-12-26": [],
        "2026-12-27": [
          "09:00",
          "18:00"
        ],
        "2026-12-28": [
          "09:00",
          "20:00"
        ],
        "2026-12-31": [
          "09:00",
          "18:00"
        ],
        "2027-01-01": [
          "10:00",
          "20:00"
        ]
      },
      "date_hours_source": "rhinoboulder.co.uk/opening-times and Instagram festive hours post, seen 2026-12-21; 27 Dec from Instagram only"
    },
    {
      "id": "mount_palace",
      "name": "Mount Palace",
      "calendar_name": "Mount Palace",
      "about": "One of London's oldest, smallest and friendliest climbing centres: a not-for-profit micro gym run by Crystal Palace locals, with roots in a climbing scene going back to 1991 and the Southern Sandstone crags nearby. It keeps prices low on purpose, works with local charities, and every staff member is a qualified roped-climbing instructor. Boulders use Font grades set to match outdoor climbing, so expect them a little stiff.",
      "brand": "Independent",
      "type": "ropes+bouldering",
      "area": "Crystal Palace (National Sports Centre)",
      "borough": "Bromley",
      "zone": 3,
      "postcode": "SE19 2GA",
      "lat": 51.4211,
      "lng": -0.0674,
      "website": "https://www.mountpalace.org/",
      "logo": "assets/logos/mount-palace.png",
      "prices_url": "https://www.mountpalace.org/prices",
      "payg": {
        "adult_peak": 9.0,
        "adult_offpeak": null,
        "concession_peak": 9.0,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "No student or concession rate: everyone 18+ pays the £9 adult pass; under-18s £7.50. Ages 14-22 can get unlimited climbing for £15/month. All climbers also pay a £5 yearly membership.",
      "registration_fee": 5.0,
      "verified": true,
      "last_checked": "2026-10-26",
      "scrape": {
        "url": "https://www.mountpalace.org/prices",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering F3+ to F7A plus two ungraded traverses; four top-rope bays (free harness & rope hire); textured feature wall mimicking Southern Sandstone; training area with 4 m campus board, Beastmaker, strap trainer and weights; topos by the wall; free shoe & chalk hire; showers, changing rooms and lockers (bring a padlock) in the National Sports Centre; free parking. Open in sessions only, closed Fri 3:30-6pm; last entry 1 hour before close",
      "membership": {
        "full_monthly": 35,
        "concession_monthly": null
      },
      "address": "Lower floor, Crystal Palace National Sports Centre, Ledrington Road, London SE19 2GA",
      "passes": "£5 yearly membership for all climbers; 10 passes £72, 5 passes £40.50; ages 14-22 £15/mo unlimited; bouldering mat hire £7.50/day",
      "hours": {
        "Tue": [
          "18:00",
          "21:30"
        ],
        "Wed": [
          "18:00",
          "21:30"
        ],
        "Thu": [
          "18:00",
          "21:30"
        ],
        "Fri": [
          "10:00",
          "21:30"
        ],
        "Sat": [
          "11:00",
          "17:00"
        ],
        "Sun": [
          "11:00",
          "17:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "_mountpalace_",
      "classes_url": "https://www.mountpalace.org/climb",
      "class_info": "[Adult roped climbing workshop](https://www.mountpalace.org/climb) 2 hours, £20, gear included; under-18 term courses £12.50 a lesson ([instructed sessions currently paused](https://www.mountpalace.org/climb)).",
      "restricted_slots": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
            "Sun"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 7.5,
          "label": "Under-18 day pass",
          "eligible_for": [
            "age_11_15",
            "age_16_17"
          ],
          "source": "https://www.mountpalace.org/prices"
        }
      ]
    },
    {
      "id": "the_nest",
      "name": "The Nest",
      "calendar_name": "The Nest",
      "about": "An independent, community-built gym started by two climbing friends and opened in 2019 after a crowdfunding push, to bring climbing to Hillingdon. More community hub than climbing wall: bouldering, a gym, yoga and a café under one roof, with women's socials, board-game nights, a running club and lots of youth and school work. Around 300 members.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Hayes (The Old Vinyl Factory)",
      "borough": "Hillingdon",
      "zone": 5,
      "postcode": "UB3 1DP",
      "lat": 51.5043,
      "lng": -0.4259,
      "website": "https://www.thenestclimbing.co.uk/",
      "logo": "assets/logos/the-nest.png",
      "prices_url": "https://www.thenestclimbing.co.uk/membership",
      "payg": {
        "adult_peak": 15.0,
        "adult_offpeak": null,
        "concession_peak": 12.5,
        "concession_offpeak": null
      },
      "offpeak_window": null,
      "offpeak_assumed": false,
      "magic_slots": [],
      "student_note": "Concession £12.50 (who qualifies isn't stated; ask with ID). First week £20: intro session, shoe hire and 7 days' unlimited climbing and gym. No joining fee.",
      "registration_fee": null,
      "verified": true,
      "last_checked": "2026-10-26",
      "scrape": {
        "url": "https://www.thenestclimbing.co.uk/membership",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "4 m bouldering wall with about 120 problems VB-V8+ (vertical, slab, overhang, cave, traverse), a quarter reset every week; kids' climbing; 3,000 sq ft Technogym gym and free weights; 50+ fitness and yoga classes a month included with membership; café with viewing area and free Wi-Fi; free on-site parking. Shoe hire £2.50, chalk £2.50",
      "membership": {
        "full_monthly": 60,
        "concession_monthly": 49
      },
      "address": "1-7 Material Walk, The Old Vinyl Factory, Hayes UB3 1DP",
      "passes": "10 entries £125 (£105 conc); 3 visits £40 (18 months; refunded if you join within 3 months); 6 months £330 (£265 conc); annual £600 (£480 conc); membership includes gym and classes",
      "hours": {
        "Mon": [
          "06:30",
          "20:00"
        ],
        "Tue": [
          "10:00",
          "20:00"
        ],
        "Wed": [
          "06:30",
          "20:00"
        ],
        "Thu": [
          "10:00",
          "20:00"
        ],
        "Fri": [
          "06:30",
          "20:00"
        ],
        "Sat": [
          "09:00",
          "20:00"
        ],
        "Sun": [
          "09:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "thenestclimbing",
      "events_url": "https://www.thenestclimbing.co.uk/community",
      "classes_url": "https://www.thenestclimbing.co.uk/climbing",
      "class_info": "[First week £20](https://www.thenestclimbing.co.uk/first-visit) incl. intro and 7 days' climbing; [1:1 coaching](https://www.thenestclimbing.co.uk/climbing) £40 (3 for £100); private groups £40 + £20 per extra climber; [kids: NICAS 7-17, holiday clubs, home-school coaching](https://www.thenestclimbing.co.uk/family); [fitness & yoga classes](https://www.thenestclimbing.co.uk/fitness/classes).",
      "socials": [
        "[Women's Social](https://www.thenestclimbing.co.uk/community) — typically Thursdays 18:30, all grades, free for all entrants",
        "[New Sender's Club](https://www.thenestclimbing.co.uk/community) — Thursdays 18:30-19:30, VB-V3 with a coach on hand",
        "[Board Games Night](https://www.thenestclimbing.co.uk/community) — once a month, everyone welcome"
      ]
    },
    {
      "id": "yellow_spider",
      "name": "Yellow Spider Climbing",
      "calendar_name": "Yellow Spider",
      "about": "One of five Spider Climbing centres and strongly family-focused: kids' sessions, holiday climbing, termly clubs, birthday parties and adult-plus-child memberships, alongside adult socials and coaching.",
      "brand": "Independent",
      "type": "bouldering",
      "area": "Carshalton (Oaks Sports Centre)",
      "borough": "Sutton",
      "zone": 6,
      "postcode": "SM5 4AN",
      "lat": 51.3407,
      "lng": -0.1702,
      "website": "https://spiderclimbing.com/yellow-spider/",
      "logo": "assets/logos/yellow-spider.png",
      "prices_url": "https://spiderclimbing.com/yellow-spider/prices-and-memberships/",
      "payg": {
        "adult_peak": 14.0,
        "adult_offpeak": 10.5,
        "concession_peak": 11.5,
        "concession_offpeak": 8.5
      },
      "offpeak_window": {
        "days": [
          "Mon",
          "Tue",
          "Wed",
          "Thu",
          "Fri"
        ],
        "start": "10:00",
        "end": "17:00",
        "concession_only": false,
        "except_bank_holidays": true
      },
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Wed"
          ],
          "start": "10:00",
          "end": "17:00",
          "price": 8.0,
          "label": "Student Wednesday (concession)",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £11.50 peak / £8.50 off-peak: full-time students, over-65s, registered disabled, Fire, Police, Ambulance, Mountain Rescue, Armed Forces, JSA. Student Wednesday £8 off-peak (weekdays 10am-5pm). A June 2026 news post quoted £7.60 for Student Wednesday; the prices page says £8.",
      "registration_fee": 2.5,
      "verified": true,
      "last_checked": "2026-10-26",
      "scrape": {
        "url": "https://spiderclimbing.com/yellow-spider/prices-and-memberships/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Two bouldering rooms (Comp Room and Rob's Room) reset every two weeks on alternating Fridays; easier areas for beginners and harder ones for experienced climbers; arêtes, laybacks and plenty of volumes; shoe hire £3.90, chalk bag £2, free helmet",
      "membership": {
        "full_monthly": 59,
        "concession_monthly": 49
      },
      "address": "Oaks Sports Centre, Woodmansterne Road, Carshalton SM5 4AN",
      "passes": "10 visits £126 (£103.50 conc); +£9/mo for all Spider centres; adult + child £83.50/mo, adult + 2 children £108/mo",
      "hours": {
        "Mon": [
          "10:00",
          "22:00"
        ],
        "Tue": [
          "10:00",
          "22:00"
        ],
        "Wed": [
          "10:00",
          "22:00"
        ],
        "Thu": [
          "10:00",
          "22:00"
        ],
        "Fri": [
          "10:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "19:00"
        ],
        "Sun": [
          "09:00",
          "19:00"
        ]
      },
      "hours_assumed": false,
      "instagram": "yellowspiderclimbing",
      "events_url": "https://spiderclimbing.com/yellow-spider/",
      "route_setting_url": "https://spiderclimbing.com/yellow-spider/route-setting/",
      "classes_url": "https://spiderclimbing.com/yellow-spider/",
      "class_info": "[Bouldering induction](https://spiderclimbing.com/yellow-spider/); [adult coaching & learn to climb](https://spiderclimbing.com/yellow-spider/); private coaching; kids sessions, holiday climbing and termly clubs; adult socials.",
      "concession_eligibility": {
        "eligible_for": [
          "age_65_plus",
          "disabled",
          "emergency_services",
          "mountain_rescue",
          "armed_forces",
          "jsa"
        ],
        "source": "https://spiderclimbing.com/yellow-spider/prices-and-memberships/"
      }
    },
    {
      "id": "lcc_vauxwall_west",
      "name": "VauxWall West (LCC)",
      "calendar_name": "VauxWall West",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Vauxhall",
      "borough": "Lambeth",
      "zone": 1,
      "postcode": "SW8 1SR",
      "lat": 51.4851,
      "lng": -0.1228,
      "website": "https://londonclimbingcentres.co.uk/centre/vauxwest/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "21:00",
          "end": "23:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sat"
          ],
          "start": "08:00",
          "end": "09:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "22:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Sun"
          ],
          "start": "08:00",
          "end": "10:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "Arches 45b-47c, South Lambeth Road, Vauxhall, London SW8 1SR",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "06:00",
          "23:00"
        ],
        "Tue": [
          "06:00",
          "23:00"
        ],
        "Wed": [
          "06:00",
          "23:00"
        ],
        "Thu": [
          "06:00",
          "23:00"
        ],
        "Fri": [
          "06:00",
          "23:00"
        ],
        "Sat": [
          "08:00",
          "22:00"
        ],
        "Sun": [
          "08:00",
          "22:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "londonclimbingcentres",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Women+ Social"
      ],
      "ac": "full",
      "ac_note": "fully air conditioned",
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_vauxwall_east",
      "name": "VauxWall East (LCC)",
      "calendar_name": "VauxWall East",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Vauxhall",
      "borough": "Lambeth",
      "zone": 1,
      "postcode": "SE11 6BD",
      "lat": 51.4923,
      "lng": -0.1146,
      "website": "https://londonclimbingcentres.co.uk/centre/vauxeast/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "09:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "20:00",
          "end": "22:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "19:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Mon"
          ],
          "start": "09:00",
          "end": "16:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "1 Cabanel Place, Lollard Street, London SE11 6BD",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "09:00",
          "22:00"
        ],
        "Tue": [
          "09:00",
          "22:00"
        ],
        "Wed": [
          "09:00",
          "22:00"
        ],
        "Thu": [
          "09:00",
          "22:00"
        ],
        "Fri": [
          "09:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "19:00"
        ],
        "Sun": [
          "09:00",
          "19:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "londonclimbingcentres",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Boulderama — coached bouldering (free)"
      ],
      "ac": "full",
      "ac_note": "air-conditioned (~20°C regulated)",
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_harrowall",
      "name": "HarroWall (LCC)",
      "calendar_name": "HarroWall",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Harrow",
      "borough": "Harrow",
      "zone": 5,
      "postcode": "HA1 4HX",
      "lat": 51.5808,
      "lng": -0.3444,
      "website": "https://londonclimbingcentres.co.uk/centre/harrowall/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu"
          ],
          "start": "21:00",
          "end": "23:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "08:00",
          "end": "10:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "20:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Fri"
          ],
          "start": "20:00",
          "end": "23:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "Unit 2a & 3a, Neptune Trading Estate, Neptune Road, Harrow HA1 4HX",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "23:00"
        ],
        "Tue": [
          "06:00",
          "23:00"
        ],
        "Wed": [
          "10:00",
          "23:00"
        ],
        "Thu": [
          "06:00",
          "23:00"
        ],
        "Fri": [
          "10:00",
          "23:00"
        ],
        "Sat": [
          "08:00",
          "20:00"
        ],
        "Sun": [
          "08:00",
          "20:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "londonclimbingcentres",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Women+ Social"
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_croywall",
      "name": "CroyWall (LCC)",
      "calendar_name": "CroyWall",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Croydon",
      "borough": "Croydon",
      "zone": 5,
      "postcode": "CR0 4WN",
      "lat": 51.374,
      "lng": -0.1157,
      "website": "https://londonclimbingcentres.co.uk/centre/croywall/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 15.5,
        "adult_offpeak": 11.5,
        "concession_peak": 13.5,
        "concession_offpeak": 10.5
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Tue",
            "Wed",
            "Thu"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Tue",
            "Wed",
            "Thu"
          ],
          "start": "20:00",
          "end": "22:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "09:00",
          "end": "12:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "21:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Tue"
          ],
          "start": "06:00",
          "end": "16:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        },
        {
          "days": [
            "Fri"
          ],
          "start": "00:00",
          "end": "23:59",
          "price": 9.5,
          "label": "Student Friday (concession)"
        }
      ],
      "student_note": "Concession £13.50 peak / £10.50 off-peak. Student Fridays £9.50. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, auto-belay",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "Unit 7 New South Quarter, Whitestone Way, Croydon CR0 4WN",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "10:00",
          "22:00"
        ],
        "Tue": [
          "06:00",
          "22:00"
        ],
        "Wed": [
          "10:00",
          "22:00"
        ],
        "Thu": [
          "06:00",
          "22:00"
        ],
        "Fri": [
          "10:00",
          "22:00"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "croywall",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Women+ Social"
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_ravenswall",
      "name": "RavensWall (LCC)",
      "calendar_name": "RavensWall",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Ravenscourt Park",
      "borough": "Hammersmith & Fulham",
      "zone": 2,
      "postcode": "W6 0UQ",
      "lat": 51.4943,
      "lng": -0.2363,
      "website": "https://londonclimbingcentres.co.uk/centre/ravenswall/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "20:00",
          "end": "22:30",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "21:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "Arch 105, Ravenscourt Road, London W6 0UQ",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "06:00",
          "22:30"
        ],
        "Tue": [
          "06:00",
          "22:30"
        ],
        "Wed": [
          "06:00",
          "22:30"
        ],
        "Thu": [
          "06:00",
          "22:30"
        ],
        "Fri": [
          "06:00",
          "22:30"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "londonclimbingcentres",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Boulderama — coached bouldering (free, pay entry)",
        "Improvers Social — Tue 19:00-20:30 (free)",
        "Women+ Social",
        "Board Social (coached)"
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_canarywall",
      "name": "CanaryWall (LCC)",
      "calendar_name": "CanaryWall",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Canary Wharf",
      "borough": "Tower Hamlets",
      "zone": 2,
      "postcode": "E14 8AA",
      "lat": 51.5096,
      "lng": -0.0271,
      "website": "https://londonclimbingcentres.co.uk/centre/canarywall/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "21:00",
          "end": "23:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "19:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Sun"
          ],
          "start": "09:00",
          "end": "11:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "21-23 Trinidad Street, Poplar, London E14 8AA",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "11:00",
          "23:00"
        ],
        "Tue": [
          "06:00",
          "23:00"
        ],
        "Wed": [
          "11:00",
          "23:00"
        ],
        "Thu": [
          "06:00",
          "23:00"
        ],
        "Fri": [
          "11:00",
          "23:00"
        ],
        "Sat": [
          "09:00",
          "19:00"
        ],
        "Sun": [
          "09:00",
          "19:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "canarywall",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Boulderama — coached bouldering (free)",
        "Women+ Social",
        "Board Social (coached)"
      ],
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_bethwall",
      "name": "BethWall Green (LCC)",
      "calendar_name": "BethWall",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Bethnal Green",
      "borough": "Tower Hamlets",
      "zone": 2,
      "postcode": "E2 9QX",
      "lat": 51.5276,
      "lng": -0.0563,
      "website": "https://londonclimbingcentres.co.uk/centre/bethwall/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "21:00",
          "end": "23:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sun"
          ],
          "start": "08:00",
          "end": "10:00",
          "concession_only": false
        },
        {
          "days": [
            "Sat",
            "Sun"
          ],
          "start": "17:00",
          "end": "21:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Sat"
          ],
          "start": "08:00",
          "end": "10:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "Arches 243-247, Hollybush Place, London E2 9QX",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "06:00",
          "23:00"
        ],
        "Tue": [
          "06:00",
          "23:00"
        ],
        "Wed": [
          "06:00",
          "23:00"
        ],
        "Thu": [
          "06:00",
          "23:00"
        ],
        "Fri": [
          "06:00",
          "23:00"
        ],
        "Sat": [
          "08:00",
          "21:00"
        ],
        "Sun": [
          "08:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "londonclimbingcentres",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Boulderama — coached bouldering (free)",
        "Women+ Social",
        "Board Social (Women+)"
      ],
      "ac": "full",
      "ac_note": "fully air conditioned",
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    },
    {
      "id": "lcc_eustonwall",
      "name": "EustonWall (LCC)",
      "calendar_name": "EustonWall",
      "brand": "London Climbing Centres",
      "type": "bouldering",
      "area": "Euston",
      "borough": "Camden",
      "zone": 1,
      "postcode": "NW1 3AX",
      "lat": 51.5244,
      "lng": -0.142,
      "website": "https://londonclimbingcentres.co.uk/centre/eustonwall/",
      "logo": "assets/logos/lcc.png",
      "prices_url": "https://londonclimbingcentres.co.uk/prices/",
      "payg": {
        "adult_peak": 17.0,
        "adult_offpeak": 13.0,
        "concession_peak": 15.0,
        "concession_offpeak": 11.0
      },
      "offpeak_window": [
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "06:00",
          "end": "16:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri"
          ],
          "start": "21:00",
          "end": "23:00",
          "concession_only": false,
          "except_bank_holidays": true
        },
        {
          "days": [
            "Sun"
          ],
          "start": "17:00",
          "end": "21:00",
          "concession_only": false
        }
      ],
      "offpeak_assumed": false,
      "magic_slots": [
        {
          "days": [
            "Sat"
          ],
          "start": "17:00",
          "end": "21:00",
          "price": 8.0,
          "label": "Magic Time",
          "except_bank_holidays": true
        }
      ],
      "student_note": "Concession £15 peak / £11 off-peak. 3-month student membership £205.",
      "registration_fee": 2.0,
      "verified": true,
      "last_checked": "2026-07-01",
      "scrape": {
        "url": "https://londonclimbingcentres.co.uk/prices/",
        "method": "regex",
        "needs_js": false
      },
      "facilities": "Bouldering, Kilter board",
      "membership": {
        "full_monthly": 85,
        "concession_monthly": 75
      },
      "address": "350 Euston Road, London NW1 3AX",
      "passes": "10 punches £139 (£119 conc)",
      "hours": {
        "Mon": [
          "06:00",
          "23:00"
        ],
        "Tue": [
          "06:00",
          "23:00"
        ],
        "Wed": [
          "06:00",
          "23:00"
        ],
        "Thu": [
          "06:00",
          "23:00"
        ],
        "Fri": [
          "06:00",
          "23:00"
        ],
        "Sat": [
          "09:00",
          "21:00"
        ],
        "Sun": [
          "09:00",
          "21:00"
        ]
      },
      "hours_assumed": false,
      "events_url": "https://londonclimbingcentres.co.uk/london-climbing-events/",
      "instagram": "eustonwall",
      "classes_url": "https://londonclimbingcentres.co.uk/classes-courses/",
      "class_info": "[Bouldering Basics](https://londonclimbingcentres.co.uk/classes-courses/) £35 -> £17.50 with code NEW50 (1hr, incl. shoes + registration); [Foundation Course](https://londonclimbingcentres.co.uk/classes-courses/) £80 (3x1hr); [Route Setting Course](https://londonclimbingcentres.co.uk/route-setting-courses/) £150 (full day, 8am-5pm).",
      "socials": [
        "Boulderama — coached bouldering (free)",
        "Women+ Social",
        "Board Social (Women+)"
      ],
      "ac": "full",
      "ac_note": "fully air conditioned",
      "concession_eligibility": {
        "eligible_for": [
          "age_11_15",
          "age_16_17",
          "age_65_plus",
          "apprentice",
          "universal_credit",
          "unemployed",
          "disabled",
          "carer"
        ],
        "source": "https://londonclimbingcentres.co.uk/terms-conditions/#concessions"
      }
    }
  ],
  "limited_promotions": [
    {
      "id": "cb-10-off-winter-sale-10-climb-pass",
      "brand": "City Bouldering",
      "title": "10% off Winter Sale - 10 Climb Pass",
      "details": "10-climb pass, 10% off in the Winter Sale. Was £148 / £130 concession",
      "price": "£133.20 (£117 concession)",
      "valid": "Winter 2026 sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-12-07",
      "status": "active"
    },
    {
      "id": "cb-10-off-winter-sale-20-climb-pass",
      "brand": "City Bouldering",
      "title": "10% off Winter Sale - 20 Climb Pass",
      "details": "20-climb pass, 10% off in the Winter Sale. Was £280 / £246 concession",
      "price": "£252 (£221.40 concession)",
      "valid": "Winter 2026 sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-12-07",
      "status": "active"
    },
    {
      "id": "cb-10-off-winter-sale-6-month-membe",
      "brand": "City Bouldering",
      "title": "10% off Winter Sale - 6 Month Membership",
      "details": "6-month membership, 10% off in the Winter Sale. Was £465 / £400 concession",
      "price": "£418.50 (£360 concession)",
      "valid": "Winter 2026 sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-12-07",
      "status": "active"
    },
    {
      "id": "cb-10-off-winter-sale-12-month-memb",
      "brand": "City Bouldering",
      "title": "10% off Winter Sale - 12 Month Membership",
      "details": "12-month membership, 10% off in the Winter Sale. Was £875 / £765 concession",
      "price": "£787.50 (£688.50 concession)",
      "valid": "Winter 2026 sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-12-07",
      "status": "active"
    },
    {
      "id": "cb-promos-adult-concession-sale-stu",
      "brand": "City Bouldering",
      "title": "Student Sale: 9 months for the price of 6",
      "details": "9 months of unlimited climbing for the price of 6, listed at £400. Student sale; page lists concession eligibility (valid ID) at top.",
      "price": "£400",
      "valid": "Student sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-09-21",
      "status": "active"
    },
    {
      "id": "cb-10-off-student-sale-10-off-10-cl",
      "brand": "City Bouldering",
      "title": "Student Sale: 10% off 10 Climb Pass",
      "details": "10% off the 10 climb pass. Listed at £117 against a standard £130 (10% off £130 = £117). Student sale.",
      "price": "£117 (standard £130)",
      "valid": "Student sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-09-21",
      "status": "active"
    },
    {
      "id": "cb-10-off-student-sale-10-off-20-cl",
      "brand": "City Bouldering",
      "title": "Student Sale: 10% off 20 Climb Pass",
      "details": "10% off the 20 climb pass. Listed at £221.40 against a standard £246 (10% off £246 = £221.40). Student sale.",
      "price": "£221.40 (standard £246)",
      "valid": "Student sale",
      "expires": null,
      "expires_source": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-09-21",
      "status": "active"
    },
    {
      "id": "cb-two-week-taster",
      "brand": "City Bouldering",
      "title": "First-timer: 2 weeks unlimited",
      "details": "2 weeks unlimited entry to the climbing facilities and gym for new customers at Aldgate, White City, Stratford or Climbing Co Fulham",
      "price": "£36",
      "valid": "Ongoing intro offer",
      "expires": null,
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-08-05",
      "status": "active"
    },
    {
      "id": "cb-summer-10pass",
      "brand": "City Bouldering",
      "title": "10% off Summer Sale - 10 Climb Pass",
      "details": "10-climb pass, 10% off. Valid at Aldgate, White City and Stratford (not Fulham). Was £148 / £130 concession",
      "price": "£133.20 (£117 concession)",
      "valid": "Summer 2026 sale",
      "expires": "2026-08-31",
      "expires_source": "In-gym poster reported by user 2026-08-05; not stated on the website",
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-08-04",
      "status": "expired"
    },
    {
      "id": "cb-summer-20pass",
      "brand": "City Bouldering",
      "title": "10% off Summer Sale - 20 Climb Pass",
      "details": "20-climb pass, 10% off. Valid at Aldgate, White City and Stratford (not Fulham). Was £280 / £246 concession",
      "price": "£252 (£221.40 concession)",
      "valid": "Summer 2026 sale",
      "expires": "2026-08-31",
      "expires_source": "In-gym poster reported by user 2026-08-05; not stated on the website",
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-08-04",
      "status": "expired"
    },
    {
      "id": "cb-summer-6mo",
      "brand": "City Bouldering",
      "title": "10% off Summer Sale - 6 Month Membership",
      "details": "6-month membership, 10% off. Memberships are valid at all City Bouldering centres. Was £465 / £400 concession",
      "price": "£418.50 (£360 concession)",
      "valid": "Summer 2026 sale",
      "expires": "2026-08-31",
      "expires_source": "In-gym poster reported by user 2026-08-05; not stated on the website",
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-08-04",
      "status": "expired"
    },
    {
      "id": "cb-summer-12mo",
      "brand": "City Bouldering",
      "title": "10% off Summer Sale - 12 Month Membership",
      "details": "12-month membership, 10% off. Memberships are valid at all City Bouldering centres. Was £875 / £765 concession",
      "price": "£787.50 (£688.50 concession)",
      "valid": "Summer 2026 sale",
      "expires": "2026-08-31",
      "expires_source": "In-gym poster reported by user 2026-08-05; not stated on the website",
      "source": "https://www.citybouldering.co.uk/pricing",
      "first_seen": "2026-08-04",
      "status": "expired"
    },
    {
      "id": "cd-summer-10",
      "brand": "Climbing District",
      "title": "Summer Pass (10 entries)",
      "details": "10-entry pass, use anytime, valid 3 months from purchase No longer listed on the website (checked 2026-10-25).",
      "price": "£99 (£89 concession)",
      "valid": "Summer 2026 seasonal offer",
      "expires": null,
      "source": "https://climbingdistrict.uk/pricing/",
      "first_seen": "2026-07-01",
      "status": "expired"
    },
    {
      "id": "cd-summer-5",
      "brand": "Climbing District",
      "title": "Summer Pass (5 entries)",
      "details": "5-entry pass, valid 2 months from purchase No longer listed on the website (checked 2026-10-25).",
      "price": "£49 (£40 concession)",
      "valid": "Summer 2026 seasonal offer",
      "expires": null,
      "source": "https://climbingdistrict.uk/pricing/",
      "first_seen": "2026-07-01",
      "status": "expired"
    },
    {
      "id": "lcc-first-month",
      "brand": "London Climbing Centres",
      "title": "New-climber discount card",
      "details": "Claim within 3 months of your first visit: £5 off visit two, one month unlimited for £50 incl. shoes, or £20 off La Sportiva Tarantulas (RRP £85). Not valid on the first visit or Magic Time entry",
      "price": "£5 off / £50 month / £20 off shoes",
      "valid": "Ongoing intro offer",
      "expires": null,
      "source": "https://londonclimbingcentres.co.uk/prices/",
      "first_seen": "2026-07-01",
      "status": "active"
    },
    {
      "id": "westway-annual-25",
      "brand": "Independent",
      "title": "Westway: 25% off annual membership",
      "details": "Everyone Active promo on annual climbing memberships (verify current status)",
      "price": "25% off annual",
      "valid": "Check current status",
      "expires": "2024-01-31",
      "expires_source": "https://www.everyoneactive.com/promotion/25-off-annual-climbing-memberships/ (\"Limited-time offer ends January 31st 2024\")",
      "source": "https://www.everyoneactive.com/promotion/25-off-annual-climbing-memberships/",
      "first_seen": "2026-07-01",
      "status": "expired"
    },
    {
      "id": "sub-intro",
      "brand": "Independent",
      "title": "Substation: 2-week intro",
      "details": "2 weeks of unlimited climbing and gym for £30, for customers new to Substation. No contract; starts on the day of payment; membership perks not included. The page was a 404 on 2026-10-25 and was back on 2026-11-02.",
      "price": "£30",
      "valid": "Ongoing intro offer",
      "expires": null,
      "source": "https://brixton.substation.co.uk/climbing/climbing-intro-offer",
      "first_seen": "2026-07-01",
      "status": "active"
    },
    {
      "id": "gantry-founding-30",
      "brand": "Independent",
      "title": "Gantry: founding member 30% off for life",
      "details": "First 50 members on a rolling monthly membership get 30% off for as long as it keeps renewing (pausing allowed). First come, first served; conditions apply. No longer offered (reported 2026-11-06).",
      "price": "£46/mo (£39 concession, £28 under-18; standard £65 / £55 / £40)",
      "valid": "First 50 members",
      "expires": null,
      "expires_source": null,
      "source": "https://gantryclimbing.com/",
      "first_seen": "2026-10-25",
      "status": "expired"
    },
    {
      "id": "cd-new-member-10",
      "brand": "Climbing District",
      "title": "New members: £10 first visit",
      "details": "Homepage banner: 'NEW MEMBER ONLY £10 for your first visit!'. The banner does not say which centres or other conditions apply.",
      "price": "£10",
      "valid": "New customers, first visit",
      "expires": null,
      "expires_source": null,
      "source": "https://climbingdistrict.uk/",
      "first_seen": "2026-10-25",
      "status": "active"
    },
    {
      "id": "sub-oct-50-first-month",
      "brand": "Independent",
      "title": "Substation: 50% off first month's membership",
      "details": "Climbing membership £41 for the first month (normally £82); concession £33 (normally £66); under-18 £27.50 (normally £55). Studio £41 and Combo £52 first month too. Gone by 2026-11-02: the membership page shows the full £82 (£55 U18) first month.",
      "price": "£41 first month (£33 concession)",
      "valid": "October 2026",
      "expires": "2026-10-31",
      "expires_source": "brixton.substation.co.uk site banner, seen 2026-10-25: \"Get 50% off your first month's membership in October\"",
      "source": "https://brixton.substation.co.uk/membership",
      "first_seen": "2026-10-25",
      "status": "expired"
    },
    {
      "id": "font-student-prepaid-oct",
      "brand": "The Font",
      "title": "Student prepaid memberships (3 or 9 months)",
      "details": "Student prepaid memberships with multi-site access: 3 months £175 off-peak or £199 anytime; 9 months £395 off-peak or £450 anytime. Needs student ID shown at reception (or set up in-centre). The page still showed the 'before October 31st' banner on 2026-11-02.",
      "price": "£175 (3 months off-peak) to £450 (9 months anytime)",
      "valid": "Limited time",
      "expires": "2026-10-31",
      "expires_source": "https://www.the-font.co.uk/student-deals (\"Lock yours in before October 31st!\", seen 2026-10-25)",
      "source": "https://www.the-font.co.uk/student-deals",
      "first_seen": "2026-10-25",
      "status": "expired"
    },
    {
      "id": "rise-student-8for7",
      "brand": "Independent",
      "title": "Rise: student 8 months for the price of 7",
      "details": "8-month student membership £385, unlimited climbing for the academic year. Rise's website says the gym is temporarily closed (seen 2026-10-25), so check before buying.",
      "price": "£385",
      "valid": "Students, Sep-Nov 2026",
      "expires": "2026-11-30",
      "expires_source": "https://www.rise-climbing.com/student-offers (\"Offer valid until end of November 2026\", seen 2026-10-25)",
      "source": "https://www.rise-climbing.com/student-offers",
      "first_seen": "2026-10-25",
      "status": "expired"
    },
    {
      "id": "rise-student25",
      "brand": "Independent",
      "title": "Rise: 25% off first month of student membership",
      "details": "Code STUDENT25 takes 25% off the first month of the £55.50 student monthly membership. Rise's website says the gym is temporarily closed (seen 2026-10-25), so check before buying.",
      "price": "£41.63 first month (normally £55.50)",
      "valid": "Students, code STUDENT25",
      "expires": "2026-11-30",
      "expires_source": "https://www.rise-climbing.com/student-offers (\"Offer valid until end of November 2026\", seen 2026-10-25)",
      "source": "https://www.rise-climbing.com/student-offers",
      "first_seen": "2026-10-25",
      "status": "expired"
    }
  ]
};
