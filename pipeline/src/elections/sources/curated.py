"""
Elections — Curated data from authoritative sources.

Every figure traces to a primary government or institutional source.
This file is the single source of truth for India's electoral data.

Sources:
  - Election Commission of India (ECI): eci.gov.in — Official results, turnout
  - TCPD Lok Dhaba: github.com/tcpd/tcpd-ld-data-archive — Compiled ECI data
  - ADR / MyNeta: adrindia.org, myneta.info — Candidate affidavit analysis
  - ECI Atlas 2024: eci.gov.in/EBooks/atlas-2024 — turnout, women MPs

Data period: 2nd Lok Sabha (1957) to 18th Lok Sabha (2024)
Total elections covered: 17

Note on accuracy:
  - Seat counts may differ by 1-3 from some sources due to by-elections,
    redistribution of split parties, and speaker nominations.
  - Vote share is rounded to 1 decimal.
  - Party groupings follow ECI recognition categories.
  - The narrative trend (Congress dominance → fragmentation → BJP dominance)
    is robust across all sources.
"""


# ══════════════════════════════════════════════════════════════════════
# NATIONAL TURNOUT — 17 Lok Sabha elections
# Source: ECI Statistical Reports on General Elections
# ══════════════════════════════════════════════════════════════════════

TURNOUT_TREND = [
    # year, turnoutPct, electorsCrore (approximate), lsNumber
    {"year": "1957", "turnout": 47.7, "electors": 19.4, "lsNumber": 2},
    {"year": "1962", "turnout": 55.4, "electors": 21.6, "lsNumber": 3},
    {"year": "1967", "turnout": 61.0, "electors": 25.0, "lsNumber": 4},
    {"year": "1971", "turnout": 55.3, "electors": 27.4, "lsNumber": 5},
    {"year": "1977", "turnout": 60.5, "electors": 32.1, "lsNumber": 6},
    {"year": "1980", "turnout": 56.9, "electors": 35.6, "lsNumber": 7},
    {"year": "1984", "turnout": 64.0, "electors": 40.0, "lsNumber": 8},
    {"year": "1989", "turnout": 62.0, "electors": 49.9, "lsNumber": 9},
    {"year": "1991", "turnout": 55.9, "electors": 51.2, "lsNumber": 10},
    {"year": "1996", "turnout": 57.9, "electors": 59.3, "lsNumber": 11},
    {"year": "1998", "turnout": 62.0, "electors": 60.6, "lsNumber": 12},
    {"year": "1999", "turnout": 60.0, "electors": 62.0, "lsNumber": 13},
    {"year": "2004", "turnout": 58.1, "electors": 67.1, "lsNumber": 14},
    {"year": "2009", "turnout": 58.2, "electors": 71.7, "lsNumber": 15},
    {"year": "2014", "turnout": 66.4, "electors": 83.4, "lsNumber": 16},
    {"year": "2019", "turnout": 67.4, "electors": 91.2, "lsNumber": 17},
    {"year": "2024", "turnout": 66.1, "electors": 98.0, "lsNumber": 18},
]

# Major events for annotated timeline
ELECTION_EVENTS = [
    {"year": "1977", "event": "Post-Emergency: Congress routed"},
    {"year": "1984", "event": "Indira assassination: sympathy wave"},
    {"year": "1989", "event": "Mandal–Mandir politics begins"},
    {"year": "1991", "event": "Rajiv assassination mid-election"},
    {"year": "1996", "event": "Coalition era begins"},
    {"year": "2014", "event": "Modi Wave 1.0: BJP majority"},
    {"year": "2024", "event": "INDIA alliance checks BJP majority"},
]


# ══════════════════════════════════════════════════════════════════════
# STATE-WISE TURNOUT 2024
# Source: ECI — 18th Lok Sabha General Election 2024
# Uses uppercase vehicle registration (RTO) codes per project standard
# ══════════════════════════════════════════════════════════════════════

STATE_TURNOUT_2024 = [
    {"id": "LD", "name": "Lakshadweep", "turnout": 85.0},
    {"id": "SK", "name": "Sikkim", "turnout": 83.3},
    {"id": "AS", "name": "Assam", "turnout": 81.9},
    {"id": "TR", "name": "Tripura", "turnout": 81.8},
    {"id": "AP", "name": "Andhra Pradesh", "turnout": 81.8},
    {"id": "AR", "name": "Arunachal Pradesh", "turnout": 81.1},
    {"id": "WB", "name": "West Bengal", "turnout": 79.6},
    {"id": "PY", "name": "Puducherry", "turnout": 79.2},
    {"id": "MN", "name": "Manipur", "turnout": 78.3},
    {"id": "GA", "name": "Goa", "turnout": 77.0},
    {"id": "ML", "name": "Meghalaya", "turnout": 76.9},
    {"id": "OD", "name": "Odisha", "turnout": 74.8},
    {"id": "CG", "name": "Chhattisgarh", "turnout": 72.9},
    {"id": "KL", "name": "Kerala", "turnout": 72.0},
    {"id": "HP", "name": "Himachal Pradesh", "turnout": 71.5},
    {"id": "DN", "name": "Dadra & Nagar Haveli and Daman & Diu", "turnout": 71.4},
    {"id": "LA", "name": "Ladakh", "turnout": 71.2},
    {"id": "KA", "name": "Karnataka", "turnout": 70.9},
    {"id": "TN", "name": "Tamil Nadu", "turnout": 70.1},
    {"id": "CH", "name": "Chandigarh", "turnout": 68.0},
    {"id": "MP", "name": "Madhya Pradesh", "turnout": 67.0},
    {"id": "JH", "name": "Jharkhand", "turnout": 66.8},
    {"id": "TS", "name": "Telangana", "turnout": 66.3},
    {"id": "HR", "name": "Haryana", "turnout": 64.8},
    {"id": "AN", "name": "Andaman & Nicobar", "turnout": 64.2},
    {"id": "PB", "name": "Punjab", "turnout": 62.8},
    {"id": "RJ", "name": "Rajasthan", "turnout": 62.1},
    {"id": "MH", "name": "Maharashtra", "turnout": 61.5},
    {"id": "GJ", "name": "Gujarat", "turnout": 60.7},
    {"id": "DL", "name": "Delhi", "turnout": 58.8},
    {"id": "JK", "name": "Jammu & Kashmir", "turnout": 58.7},
    {"id": "NL", "name": "Nagaland", "turnout": 57.8},
    {"id": "UK", "name": "Uttarakhand", "turnout": 57.7},
    {"id": "MZ", "name": "Mizoram", "turnout": 57.1},
    {"id": "UP", "name": "Uttar Pradesh", "turnout": 57.0},
    {"id": "BR", "name": "Bihar", "turnout": 56.3},
]


# ══════════════════════════════════════════════════════════════════════
# PARTY-WISE SEAT EVOLUTION — grouped categories for stacked area chart
# Source: ECI official results compiled via TCPD Lok Dhaba
#
# Categories (one fixed rule for every year):
#   INC  — INC / Congress(I) only; breakaways such as Congress(O) are Others or Regional
#   BJP  — Bharatiya Janata Party (Jan Sangh pre-1980)
#   Left — CPI, CPI(M), RSP, Forward Bloc, CPI(ML)(L)
#   JD   — Janata Party (BLD symbol in 1977), JNP(S), JD, JD(U), RJD, JD(S), INLD, JD(G)
#   BSP  — Bahujan Samaj Party (from 1989)
#   SP   — Samajwadi Party (from 1996)
#   Others   — Independents and any other party recognised as national that year
#   Regional — every other party
#
# Sum of categories = totalSeats for each election. 1984 includes the 1985 polls
# in Assam and Punjab, and 1991 the 1992 polls in Punjab, as ECI counts them.
# ══════════════════════════════════════════════════════════════════════

SEAT_EVOLUTION = [
    # 1957 (2nd LS, 494 seats) — Congress dominance: 75% of seats
    {"year": "1957", "totalSeats": 494,
     "INC": 371, "BJP": 4, "Left": 29, "JD": 0, "BSP": 0, "SP": 0, "Regional": 29, "Others": 61},

    # 1962 (3rd LS, 494 seats) — Congress holds despite Sino-Indian War
    {"year": "1962", "totalSeats": 494,
     "INC": 361, "BJP": 14, "Left": 33, "JD": 0, "BSP": 0, "SP": 0, "Regional": 30, "Others": 56},

    # 1967 (4th LS, 520 seats) — "Political earthquake": Congress drops below 300
    {"year": "1967", "totalSeats": 520,
     "INC": 283, "BJP": 35, "Left": 44, "JD": 0, "BSP": 0, "SP": 0, "Regional": 43, "Others": 115},

    # 1971 (5th LS, 518 seats) — Indira's "Garibi Hatao" wave: Congress rebounds
    {"year": "1971", "totalSeats": 518,
     "INC": 352, "BJP": 22, "Left": 53, "JD": 0, "BSP": 0, "SP": 0, "Regional": 47, "Others": 44},

    # 1977 (6th LS, 542 seats) — Post-Emergency: Janata wins landslide
    # Janata Party merged Jan Sangh + Congress(O) + BLD + Socialists
    {"year": "1977", "totalSeats": 542,
     "INC": 154, "BJP": 0, "Left": 36, "JD": 295, "BSP": 0, "SP": 0, "Regional": 45, "Others": 12},

    # 1980 (7th LS, 529 results; polls in 13 seats were not completed) — Indira returns, Janata collapses
    # BJP not yet formed (April 1980, election was January 1980)
    {"year": "1980", "totalSeats": 529,
     "INC": 353, "BJP": 0, "Left": 54, "JD": 72, "BSP": 0, "SP": 0, "Regional": 28, "Others": 22},

    # 1984 (8th LS, 541 seats, with Assam and Punjab in 1985) — Post-Indira assassination sympathy wave
    # Congress: 414 seats with the 1985 polls (404 in the main round), its highest; BJP: 2
    {"year": "1984", "totalSeats": 541,
     "INC": 414, "BJP": 2, "Left": 33, "JD": 10, "BSP": 0, "SP": 0, "Regional": 61, "Others": 21},

    # 1989 (9th LS, 529 seats) — V.P. Singh's Janata Dal, BJP's rise begins
    {"year": "1989", "totalSeats": 529,
     "INC": 197, "BJP": 85, "Left": 52, "JD": 143, "BSP": 3, "SP": 0, "Regional": 36, "Others": 13},

    # 1991 (10th LS, 534 seats, with Punjab in 1992) — Mandal + Mandir, Rajiv assassination mid-election
    {"year": "1991", "totalSeats": 534,
     "INC": 244, "BJP": 120, "Left": 56, "JD": 65, "BSP": 3, "SP": 0, "Regional": 45, "Others": 1},

    # 1996 (11th LS, 543 seats) — Hung Parliament, coalition era begins
    {"year": "1996", "totalSeats": 543,
     "INC": 140, "BJP": 161, "Left": 52, "JD": 46, "BSP": 11, "SP": 17, "Regional": 99, "Others": 17},

    # 1998 (12th LS, 543 seats) — Vajpayee's BJP-led NDA
    {"year": "1998", "totalSeats": 543,
     "INC": 141, "BJP": 182, "Left": 48, "JD": 28, "BSP": 5, "SP": 20, "Regional": 101, "Others": 18},

    # 1999 (13th LS, 543 seats) — Kargil war + Vajpayee, NDA returns
    {"year": "1999", "totalSeats": 543,
     "INC": 114, "BJP": 182, "Left": 43, "JD": 34, "BSP": 14, "SP": 26, "Regional": 124, "Others": 6},

    # 2004 (14th LS, 543 seats) — UPA surprise win, "India Shining" backfires
    {"year": "2004", "totalSeats": 543,
     "INC": 145, "BJP": 138, "Left": 59, "JD": 35, "BSP": 19, "SP": 36, "Regional": 106, "Others": 5},

    # 2009 (15th LS, 543 seats) — UPA-2, stronger mandate
    {"year": "2009", "totalSeats": 543,
     "INC": 206, "BJP": 116, "Left": 24, "JD": 27, "BSP": 21, "SP": 23, "Regional": 117, "Others": 9},

    # 2014 (16th LS, 543 seats) — Modi Wave: first single-party majority in 30 years
    # BSP: 0 seats despite 4.1% vote share (FPTP distortion)
    {"year": "2014", "totalSeats": 543,
     "INC": 44, "BJP": 282, "Left": 11, "JD": 10, "BSP": 0, "SP": 5, "Regional": 188, "Others": 3},

    # 2019 (17th LS, 543 seats) — Modi Wave 2.0: even stronger
    {"year": "2019", "totalSeats": 543,
     "INC": 52, "BJP": 303, "Left": 6, "JD": 17, "BSP": 10, "SP": 5, "Regional": 146, "Others": 4},

    # 2024 (18th LS, 543 seats) — INDIA alliance checks BJP majority
    # BJP: 240 (below 272 majority), INC: 99 (doubles from 2019)
    {"year": "2024", "totalSeats": 543,
     "INC": 99, "BJP": 240, "Left": 9, "JD": 18, "BSP": 0, "SP": 37, "Regional": 133, "Others": 7},
]


# ══════════════════════════════════════════════════════════════════════
# 2024 DETAILED PARTY RESULTS — for WaffleChart + bar chart
# Source: ECI statistical report on the 2024 general election (seats: Report 18;
# votes: Reports 20-22). voteShare = share of valid votes, NOTA excluded.
# Party colors are section-scoped (not CSS variables)
# ══════════════════════════════════════════════════════════════════════

RESULTS_2024_PARTIES = [
    {"party": "BJP", "fullName": "Bharatiya Janata Party", "seats": 240, "voteShare": 36.93, "color": "#FF6B35", "alliance": "NDA"},
    {"party": "INC", "fullName": "Indian National Congress", "seats": 99, "voteShare": 21.4, "color": "#00BFFF", "alliance": "INDIA"},
    {"party": "SP", "fullName": "Samajwadi Party", "seats": 37, "voteShare": 4.62, "color": "#22C55E", "alliance": "INDIA"},
    {"party": "TMC", "fullName": "All India Trinamool Congress", "seats": 29, "voteShare": 4.42, "color": "#16A34A", "alliance": "INDIA"},
    {"party": "DMK", "fullName": "Dravida Munnetra Kazhagam", "seats": 22, "voteShare": 1.84, "color": "#DC2626", "alliance": "INDIA"},
    {"party": "TDP", "fullName": "Telugu Desam Party", "seats": 16, "voteShare": 2.0, "color": "#FBBF24", "alliance": "NDA"},
    {"party": "JD(U)", "fullName": "Janata Dal (United)", "seats": 12, "voteShare": 1.26, "color": "#6D28D9", "alliance": "NDA"},
    {"party": "SS(UBT)", "fullName": "Shiv Sena (UBT)", "seats": 9, "voteShare": 1.5, "color": "#EA580C", "alliance": "INDIA"},
    {"party": "NCP(SP)", "fullName": "NCP (Sharadchandra Pawar)", "seats": 8, "voteShare": 0.93, "color": "#3B82F6", "alliance": "INDIA"},
    {"party": "SS", "fullName": "Shiv Sena", "seats": 7, "voteShare": 1.16, "color": "#F97316", "alliance": "NDA"},
    {"party": "LJP(RV)", "fullName": "Lok Janshakti Party (Ram Vilas)", "seats": 5, "voteShare": 0.44, "color": "#0EA5E9", "alliance": "NDA"},
    {"party": "YSRCP", "fullName": "YSR Congress Party", "seats": 4, "voteShare": 2.08, "color": "#7C3AED", "alliance": "—"},
    {"party": "RJD", "fullName": "Rashtriya Janata Dal", "seats": 4, "voteShare": 1.58, "color": "#059669", "alliance": "INDIA"},
    {"party": "CPI(M)", "fullName": "Communist Party of India (Marxist)", "seats": 4, "voteShare": 1.78, "color": "#DC2626", "alliance": "INDIA"},
    {"party": "AAP", "fullName": "Aam Aadmi Party", "seats": 3, "voteShare": 1.12, "color": "#2563EB", "alliance": "INDIA"},
    {"party": "JMM", "fullName": "Jharkhand Mukti Morcha", "seats": 3, "voteShare": 0.42, "color": "#14B8A6", "alliance": "INDIA"},
    {"party": "JD(S)", "fullName": "Janata Dal (Secular)", "seats": 2, "voteShare": 0.34, "color": "#65A30D", "alliance": "NDA"},
    {"party": "NCP", "fullName": "Nationalist Congress Party", "seats": 1, "voteShare": 0.32, "color": "#0284C7", "alliance": "NDA"},
    {"party": "JSP", "fullName": "Jana Sena Party", "seats": 2, "voteShare": 0.23, "color": "#E11D48", "alliance": "NDA"},
    {"party": "RLD", "fullName": "Rashtriya Lok Dal", "seats": 2, "voteShare": 0.14, "color": "#16A34A", "alliance": "NDA"},
    {"party": "IUML", "fullName": "Indian Union Muslim League", "seats": 3, "voteShare": 0.27, "color": "#15803D", "alliance": "INDIA"},
    {"party": "VCK", "fullName": "Viduthalai Chiruthaigal Katchi", "seats": 2, "voteShare": 0.15, "color": "#B91C1C", "alliance": "INDIA"},
    {"party": "CPI(ML)(L)", "fullName": "CPI (Marxist-Leninist) Liberation", "seats": 2, "voteShare": 0.27, "color": "#EF4444", "alliance": "INDIA"},
    {"party": "CPI", "fullName": "Communist Party of India", "seats": 2, "voteShare": 0.49, "color": "#DC2626", "alliance": "INDIA"},
    {"party": "JKNC", "fullName": "Jammu & Kashmir National Conference", "seats": 2, "voteShare": 0.18, "color": "#DC2626", "alliance": "INDIA"},
    {"party": "AJSU", "fullName": "AJSU Party", "seats": 1, "voteShare": 0.07, "color": "#2563EB", "alliance": "NDA"},
    {"party": "AGP", "fullName": "Asom Gana Parishad", "seats": 1, "voteShare": 0.2, "color": "#2563EB", "alliance": "NDA"},  # Barpeta — verified 2026-07 (was missing; NDA sum was 292 vs official 293)
    {"party": "HAM(S)", "fullName": "Hindustani Awam Morcha (Secular)", "seats": 1, "voteShare": 0.08, "color": "#7C3AED", "alliance": "NDA"},
    {"party": "SKM", "fullName": "Sikkim Krantikari Morcha", "seats": 1, "voteShare": 0.03, "color": "#F59E0B", "alliance": "NDA"},
    {"party": "UPPL", "fullName": "United People's Party Liberal", "seats": 1, "voteShare": 0.08, "color": "#0891B2", "alliance": "NDA"},
    {"party": "ADAL", "fullName": "Apna Dal (Soneylal)", "seats": 1, "voteShare": 0.13, "color": "#CA8A04", "alliance": "NDA"},
    {"party": "KEC", "fullName": "Kerala Congress", "seats": 1, "voteShare": 0.06, "color": "#047857", "alliance": "INDIA"},
    {"party": "RSP", "fullName": "Revolutionary Socialist Party", "seats": 1, "voteShare": 0.09, "color": "#BE123C", "alliance": "INDIA"},
    {"party": "MDMK", "fullName": "Marumalarchi Dravida Munnetra Kazhagam", "seats": 1, "voteShare": 0.08, "color": "#DC2626", "alliance": "INDIA"},
    {"party": "BAP", "fullName": "Bharat Adivasi Party", "seats": 1, "voteShare": 0.2, "color": "#B91C1C", "alliance": "INDIA"},
    {"party": "RLP", "fullName": "Rashtriya Loktantrik Party", "seats": 1, "voteShare": 0.09, "color": "#F59E0B", "alliance": "INDIA"},
    {"party": "AIMIM", "fullName": "All India Majlis-e-Ittehadul Muslimeen", "seats": 1, "voteShare": 0.22, "color": "#15803D", "alliance": "—"},
    {"party": "ZPM", "fullName": "Zoram People's Movement", "seats": 1, "voteShare": 0.03, "color": "#14B8A6", "alliance": "—"},
    {"party": "AIADMK", "fullName": "All India Anna Dravida Munnetra Kazhagam", "seats": 0, "voteShare": 1.4, "color": "#15803D", "alliance": "—"},
    {"party": "IND", "fullName": "Independents", "seats": 7, "voteShare": 2.79, "color": "#6B7280", "alliance": "—"},
    # OTH: residual for parties that contested but won few/no seats (BSP 0 seats/2.06%, etc.)
    # Seats: 543 - 293(NDA) - 234(INDIA) - 13(named Others+IND) = 3
    {"party": "OTH", "fullName": "Other Parties", "seats": 3, "voteShare": 8.58, "color": "#9CA3AF", "alliance": "—"},
]


# ══════════════════════════════════════════════════════════════════════
# WOMEN IN PARLIAMENT — 17 elections
# Source: ECI Atlas 2024, Table 41.2 (women elected, 1957-2024)
# ══════════════════════════════════════════════════════════════════════

WOMEN_MPS_TREND = [
    {"year": "1957", "totalSeats": 494, "womenMPs": 22, "pct": 4.5},
    {"year": "1962", "totalSeats": 494, "womenMPs": 31, "pct": 6.3},
    {"year": "1967", "totalSeats": 520, "womenMPs": 29, "pct": 5.6},
    {"year": "1971", "totalSeats": 518, "womenMPs": 29, "pct": 5.6},
    {"year": "1977", "totalSeats": 542, "womenMPs": 19, "pct": 3.5},
    {"year": "1980", "totalSeats": 529, "womenMPs": 28, "pct": 5.3},
    {"year": "1984", "totalSeats": 541, "womenMPs": 43, "pct": 7.9},
    {"year": "1989", "totalSeats": 529, "womenMPs": 29, "pct": 5.5},
    {"year": "1991", "totalSeats": 534, "womenMPs": 39, "pct": 7.3},
    {"year": "1996", "totalSeats": 543, "womenMPs": 40, "pct": 7.4},
    {"year": "1998", "totalSeats": 543, "womenMPs": 43, "pct": 7.9},
    {"year": "1999", "totalSeats": 543, "womenMPs": 49, "pct": 9.0},
    {"year": "2004", "totalSeats": 543, "womenMPs": 45, "pct": 8.3},
    {"year": "2009", "totalSeats": 543, "womenMPs": 59, "pct": 10.9},
    {"year": "2014", "totalSeats": 543, "womenMPs": 62, "pct": 11.4},
    {"year": "2019", "totalSeats": 543, "womenMPs": 78, "pct": 14.4},
    {"year": "2024", "totalSeats": 543, "womenMPs": 74, "pct": 13.6},
]


# ══════════════════════════════════════════════════════════════════════
# ADR CANDIDATE ANALYSIS — Lok Sabha 2024
# Source: Association for Democratic Reforms (ADR) / MyNeta.info
# Analysis of self-sworn affidavits of 543 winning candidates
# ══════════════════════════════════════════════════════════════════════

ADR_SUMMARY = {
    "totalMPs": 543,
    "criminalCases": {
        "any": 251,          # MPs with ANY criminal case
        "serious": 170,      # Murder, attempt to murder, kidnapping, robbery etc.
        "pctAny": 46,
        "pctSerious": 31,
    },
    "assets": {
        "avgCrore": 46.34,    # Average declared assets (ADR 2024 Lok Sabha report)
        # NOTE: ADR publishes ONLY the average (Rs 46.34 cr) for the 543 winners,
        # not a median. The previous medianCrore=29.8 was unsourced/fabricated and
        # has been removed (both 2026-06 verification passes + ADR press release /
        # crorepati analysis confirm no published median). Do not reintroduce
        # without a primary ADR figure.
    },
    "education": {
        "postGradAndAbove": 32,   # % with post-graduate or higher
        "graduate": 45,           # % with graduate degree
        "belowGraduate": 23,     # % below graduation, incl. 17 diploma holders (ADR p.36: 175 / 245 / 123 MPs)
    },
}

# Top wealthiest MPs by declared assets (2024 affidavits)
# Source: ADR/MyNeta Lok Sabha 2024 report
# PDF: https://adrindia.org/sites/default/files/Lok_Sabha_Elections_2024_Criminal_and_Financial_background_details_of_Winning_Candidates_Finalver_English%20(1).pdf
#
# Verified against ADR PDF: "Top 10 winning candidates with highest assets" (page 32)
# PDF: adrindia.org — Lok Sabha Elections 2024, Criminal and Financial Background
# Downloaded and parsed 2026-03-04. Every entry confirmed as Lok Sabha WINNER.
ADR_TOP_WEALTHIEST = [
    {"rank": 1, "name": "Dr. Chandra Sekhar Pemmasani", "constituency": "Guntur (AP)", "party": "TDP", "assetsCrore": 5705},
    {"rank": 2, "name": "Konda Vishweshwar Reddy", "constituency": "Chevella (TS)", "party": "BJP", "assetsCrore": 4568},
    {"rank": 3, "name": "Naveen Jindal", "constituency": "Kurukshetra (HR)", "party": "BJP", "assetsCrore": 1241},
    {"rank": 4, "name": "Prabhakar Reddy Vemireddy", "constituency": "Nellore (AP)", "party": "TDP", "assetsCrore": 716},
    {"rank": 5, "name": "C. M. Ramesh", "constituency": "Anakapalle (AP)", "party": "BJP", "assetsCrore": 497},
    {"rank": 6, "name": "Jyotiraditya M. Scindia", "constituency": "Guna (MP)", "party": "BJP", "assetsCrore": 424},
    {"rank": 7, "name": "Chhatrapati Shahu Shahaji", "constituency": "Kolhapur (MH)", "party": "INC", "assetsCrore": 342},
    {"rank": 8, "name": "Sribharat Mathukumili", "constituency": "Visakhapatnam (AP)", "party": "TDP", "assetsCrore": 298},
    {"rank": 9, "name": "Hemamalini Dharmendra Deol", "constituency": "Mathura (UP)", "party": "BJP", "assetsCrore": 278},
    {"rank": 10, "name": "Dr. Prabha Mallikarjun", "constituency": "Davanagere (KA)", "party": "INC", "assetsCrore": 241},
]

# Top MPs by number of declared criminal cases (2024 winning candidates only)
# Source: ADR / MyNeta — self-sworn affidavits of the 543 Lok Sabha 2024 winners,
#         "Winners with declared criminal cases" sorted by number of cases.
#         myneta.info/LokSabha2024 (winner crime analysis).
#
# REBUILT 2026-06: The prior list was heavily contaminated — only Pappu Yadav was a
# genuine entry (and at the wrong rank), ranks 2-4 of the real list were absent, and
# several rows carried wrong party/constituency. Rank-1 case count was also wrong
# (204 → 88 per the MyNeta affidavit). Rebuilt from the MyNeta winners-by-criminal-
# cases ranking; double-confirmed across both 2026-06 verification passes.
# Note: ranks 6 and 7 are tied at 36 cases (MyNeta listing order preserved).
ADR_TOP_CRIMINAL = [
    {"rank": 1, "name": "Dean Kuriakose", "constituency": "Idukki (KL)", "party": "INC", "cases": 88},
    {"rank": 2, "name": "Shafi Parambil", "constituency": "Vadakara (KL)", "party": "INC", "cases": 47},
    {"rank": 3, "name": "Eatala Rajender", "constituency": "Malkajgiri (TS)", "party": "BJP", "cases": 45},
    {"rank": 4, "name": "Bandi Sanjay Kumar", "constituency": "Karimnagar (TS)", "party": "BJP", "cases": 42},
    {"rank": 5, "name": "Rajesh Ranjan (Pappu Yadav)", "constituency": "Purnia (BR)", "party": "IND", "cases": 41},
    {"rank": 6, "name": "Dhairyasheel Mohite-Patil", "constituency": "Madha (MH)", "party": "NCP(SP)", "cases": 36},
    {"rank": 7, "name": "Chandrashekhar Azad", "constituency": "Nagina (UP)", "party": "ASP", "cases": 36},
    {"rank": 8, "name": "M. Raghunandan Rao", "constituency": "Medak (TS)", "party": "BJP", "cases": 29},
    {"rank": 9, "name": "Babu Singh Kushwaha", "constituency": "Jaunpur (UP)", "party": "SP", "cases": 25},
    {"rank": 10, "name": "Shantanu Thakur", "constituency": "Bangaon (WB)", "party": "BJP", "cases": 23},
]


# ══════════════════════════════════════════════════════════════════════
# NATIONAL SUMMARY TOTALS
# Source: ECI + ADR
# ══════════════════════════════════════════════════════════════════════

NATIONAL_TOTALS = {
    "turnout2024": 66.1,
    "totalElectorsCrore": 97.98,
    "totalVotersCrore": 64.64,
    "bjpSeats2024": 240,
    "incSeats2024": 99,
    "ndaSeats2024": 293,
    "indiaAllianceSeats2024": 234,
    "womenMPs2024": 74,
    "womenMPsPct2024": 13.6,
    "criminalPct": 46,
    "seriousCriminalPct": 31,
    "avgAssetsCrore": 46.34,   # ADR 2024 Lok Sabha report (Rs 46,34,93,300 / 543 = Rs 46.34 crore)
    "totalConstituencies": 543,
}


# ══════════════════════════════════════════════════════════════════════
# STATE-LEVEL INDICATORS — for Explorer page
# Source: ECI 2024 + ADR 2024
# ══════════════════════════════════════════════════════════════════════

# Turnout by state is already in STATE_TURNOUT_2024 above.
# Additional state-level data can be added here as needed.
