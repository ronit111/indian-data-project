"""
Crime & Safety — Curated data from authoritative sources.

Every figure traces to a primary government or institutional source.
This file is the single source of truth for India's crime and safety data.

Sources (2024 edition, read from the PDFs on 25 December 2026):
  - NCRB "Crime in India 2024", Volumes I to III: ncrb.gov.in
  - MoRTH "Road Accidents in India 2024" (June 2026): morth.gov.in
  - BPRD "Data on Police Organisations" (as on 01.01.2024): bprd.mha.gov.in
  - I4C (Indian Cyber Crime Coordination Centre): portal complaints, context only.
  File links and page numbers: pipeline/scripts/verify_crime_sources.py, which
  downloads the PDFs and checks the values here against them.

Rule for older years: each year's count and rate come from the latest edition
that prints them. NCRB revises a year for two editions, so 2014 is from the 2016
edition, 2015 from 2017, 2016 from 2018, 2017 from 2019, 2018 from 2020, 2019
from 2021, 2020 and 2021 from 2022 and 2023, and 2022 to 2024 from 2024. Women's
rates come from each edition's snapshot chapter. Rates are as printed, so the
population behind them changes between editions. All road years are from Table
1.6 of the 2024 report, which revised 2015 to 2020.

Note on accuracy:
  - NCRB figures cover cognizable crimes (FIR-based). Actual crime is higher
    due to underreporting, especially for crimes against women and cybercrime.
  - Kerala paradox: High crime rate often reflects better reporting and
    policing, not worse safety. This is annotated in the UI.
  - State IDs use uppercase vehicle registration (RTO) codes per project
    standard. Mapping: OD (Odisha), CG (Chhattisgarh), TS (Telangana).
  - MoRTH road data covers all road accidents (not just FIR-based), so
    totals are higher than NCRB motor vehicle accident counts.
  - 2024 spans the change of law. Offences up to 30 June 2024 are counted under
    the IPC and later ones under the BNS. Some heads are not comparable with 2023:
    simple hurt is no longer counted after June, and snatching and "compelling to
    marry" have moved out of theft and kidnapping into heads of their own.

Derivations explicitly documented inline:
  - STATE_ROAD_FATALITIES.rate (deaths per lakh population): MoRTH publishes
    a state-wise rate only per-10,000-vehicles (Chart 4.3) and a per-lakh-
    population rate only at the all-India level (12.6 in 2024).
    The per-lakh-population *state* rate below is COMPUTED as MoRTH-2024
    persons-killed (Table 5.6) ÷ NCRB-2024 mid-year projected population
    (Crime in India 2024, Table 1A.3), then rounded to 1 dp.
"""


# ══════════════════════════════════════════════════════════════════════
# NATIONAL CRIME TRENDS — 2014–2024
# Source: NCRB "Crime in India" annual reports.
# Table 1.1 of each edition; see the rule for older years above.
# All figures = cognizable crimes (IPC/BNS + SLL).
# ══════════════════════════════════════════════════════════════════════

NATIONAL_CRIME_TREND = [
    {"year": "2014", "total": 4571663, "ipc": 2851563, "sll": 1720100, "rate": 367.5},
    {"year": "2015", "total": 4710676, "ipc": 2949400, "sll": 1761276, "rate": 374.1},
    {"year": "2016", "total": 4831515, "ipc": 2975711, "sll": 1855804, "rate": 379.3},
    {"year": "2017", "total": 5007044, "ipc": 3062579, "sll": 1944465, "rate": 388.6},
    {"year": "2018", "total": 5074635, "ipc": 3132955, "sll": 1941680, "rate": 383.5},
    {"year": "2019", "total": 5156158, "ipc": 3225597, "sll": 1930561, "rate": 385.5},
    {"year": "2020", "total": 6601285, "ipc": 4254356, "sll": 2346929, "rate": 487.8},
    {"year": "2021", "total": 6096310, "ipc": 3663360, "sll": 2432950, "rate": 445.9},
    {"year": "2022", "total": 5824946, "ipc": 3561379, "sll": 2263567, "rate": 422.2},
    {"year": "2023", "total": 6241569, "ipc": 3763102, "sll": 2478467, "rate": 448.3},
    {"year": "2024", "total": 5885867, "ipc": 3544608, "sll": 2341259, "rate": 418.9},
]

# IPC/BNS crime composition, 2024
# Source: NCRB Crime in India 2024, Table 1.2 (crime head-wise). `pct` is the
# published share of all IPC/BNS crimes. "Assault on Women" adds the same five
# heads as before: assault to outrage modesty, sexual harassment, disrobing,
# voyeurism and stalking. other-ipc is the remainder to 35,44,608.
IPC_CRIME_COMPOSITION = [
    {"id": "theft", "name": "Theft", "cases": 621945, "pct": 17.5},
    {"id": "hurt", "name": "Causing Hurt", "cases": 441996, "pct": 12.5},
    {"id": "rash-driving", "name": "Rash Driving", "cases": 435173, "pct": 12.3},
    {"id": "cheating", "name": "Forgery, Cheating & Fraud", "cases": 192382, "pct": 5.4},
    {"id": "negligence-death", "name": "Causing Death by Negligence", "cases": 169493, "pct": 4.8},
    {"id": "obstruction", "name": "Obstructing a Public Way", "cases": 142115, "pct": 4.0},
    {"id": "cruelty-women", "name": "Cruelty by Husband/Relatives", "cases": 120227, "pct": 3.4},
    {"id": "burglary", "name": "Burglary", "cases": 107532, "pct": 3.0},
    {"id": "kidnapping", "name": "Kidnapping & Abduction", "cases": 96079, "pct": 2.7},
    {"id": "assault-women", "name": "Assault on Women", "cases": 83908, "pct": 2.4},
    {"id": "riots", "name": "Riots", "cases": 30348, "pct": 0.9},
    {"id": "rape", "name": "Rape", "cases": 29536, "pct": 0.8},
    {"id": "murder", "name": "Murder", "cases": 27049, "pct": 0.8},
    {"id": "robbery", "name": "Robbery", "cases": 23145, "pct": 0.7},
    {"id": "other-ipc", "name": "Other IPC/BNS Crimes", "cases": 1023680, "pct": 28.9},
]


# ══════════════════════════════════════════════════════════════════════
# STATE-WISE CRIME RATES — 2024
# Source: NCRB Crime in India 2024, Table 1A.3 (Total Cognizable Crimes,
# State/UT-wise). Rate = total cognizable crimes per lakh population (2024).
# Uses uppercase vehicle registration (RTO) codes per project standard.
# ══════════════════════════════════════════════════════════════════════

STATE_CRIME_RATES = [
    {"id": "KL", "name": "Kerala", "rate": 1389.0, "total": 499567},
    {"id": "DL", "name": "Delhi", "rate": 1360.2, "total": 297666},
    {"id": "GJ", "name": "Gujarat", "rate": 847.0, "total": 615407},
    {"id": "TN", "name": "Tamil Nadu", "rate": 655.4, "total": 505754},
    {"id": "HR", "name": "Haryana", "rate": 578.6, "total": 177595},
    {"id": "TS", "name": "Telangana", "rate": 568.9, "total": 217976},
    {"id": "MP", "name": "Madhya Pradesh", "rate": 494.4, "total": 434879},
    {"id": "MH", "name": "Maharashtra", "rate": 477.6, "total": 609823},
    {"id": "OD", "name": "Odisha", "rate": 458.8, "total": 214113},
    {"id": "CG", "name": "Chhattisgarh", "rate": 374.2, "total": 114658},
    {"id": "RJ", "name": "Rajasthan", "rate": 362.0, "total": 297552},
    {"id": "AP", "name": "Andhra Pradesh", "rate": 316.1, "total": 168788},
    {"id": "UP", "name": "Uttar Pradesh", "rate": 296.6, "total": 708399},
    {"id": "KA", "name": "Karnataka", "rate": 290.6, "total": 198331},
    {"id": "MZ", "name": "Mizoram", "rate": 283.7, "total": 3552},
    {"id": "BR", "name": "Bihar", "rate": 272.6, "total": 352155},
    {"id": "UK", "name": "Uttarakhand", "rate": 263.0, "total": 31024},
    {"id": "HP", "name": "Himachal Pradesh", "rate": 238.3, "total": 17915},
    {"id": "PB", "name": "Punjab", "rate": 222.5, "total": 68955},
    {"id": "GA", "name": "Goa", "rate": 208.0, "total": 3297},
    {"id": "JK", "name": "Jammu & Kashmir", "rate": 192.0, "total": 26362},
    {"id": "AR", "name": "Arunachal Pradesh", "rate": 184.2, "total": 2910},
    {"id": "WB", "name": "West Bengal", "rate": 181.3, "total": 180771},
    {"id": "MN", "name": "Manipur", "rate": 162.1, "total": 5284},
    {"id": "JH", "name": "Jharkhand", "rate": 152.0, "total": 60999},
    {"id": "AS", "name": "Assam", "rate": 137.0, "total": 49552},
    {"id": "ML", "name": "Meghalaya", "rate": 117.7, "total": 3986},
    {"id": "SK", "name": "Sikkim", "rate": 99.1, "total": 691},
    {"id": "TR", "name": "Tripura", "rate": 96.2, "total": 4033},
    {"id": "NL", "name": "Nagaland", "rate": 61.6, "total": 1392},
]


# ══════════════════════════════════════════════════════════════════════
# CRIMES AGAINST WOMEN — national trends + breakdown
# Source: NCRB Crime in India 2024, Chapter 3A (Table 3A.1, 3A.2).
# ══════════════════════════════════════════════════════════════════════

WOMEN_CRIME_TREND = [
    {"year": "2014", "total": 339457, "rate": 56.6},
    {"year": "2015", "total": 329243, "rate": 54.2},
    {"year": "2016", "total": 338954, "rate": 55.2},
    {"year": "2017", "total": 359849, "rate": 57.9},
    {"year": "2018", "total": 378236, "rate": 58.8},
    {"year": "2019", "total": 405326, "rate": 62.3},
    {"year": "2020", "total": 371503, "rate": 56.5},
    {"year": "2021", "total": 428278, "rate": 64.5},
    {"year": "2022", "total": 445256, "rate": 66.4},
    {"year": "2023", "total": 448211, "rate": 66.2},
    {"year": "2024", "total": 441534, "rate": 64.6},
]

# Crimes against women by head, 2024
# Source: NCRB Crime in India 2024, Table 3A.2. "Assault, Harassment & Stalking"
# adds five heads: assault to outrage modesty 48,303, sexual harassment 15,609,
# disrobing 8,409, voyeurism 1,722 and stalking 9,865. Abduction to compel
# marriage was inside kidnapping until 2023 (88,605 then). other-women is the
# remainder to 4,41,534.
WOMEN_CRIME_TYPES = [
    {"id": "cruelty", "name": "Cruelty by Husband/Relatives", "cases": 120227, "pct": 27.2},
    {"id": "assault", "name": "Assault, Harassment & Stalking", "cases": 83908, "pct": 19.0},
    {"id": "kidnapping", "name": "Kidnapping & Abduction of Women", "cases": 67829, "pct": 15.4},
    {"id": "pocso", "name": "POCSO (Child Sexual Offences)", "cases": 67809, "pct": 15.4},
    {"id": "rape", "name": "Rape", "cases": 29536, "pct": 6.7},
    {"id": "forced-marriage", "name": "Abduction to Compel Marriage", "cases": 28949, "pct": 6.6},
    {"id": "dowry-death", "name": "Dowry Deaths", "cases": 5737, "pct": 1.3},
    {"id": "other-women", "name": "Other Crimes Against Women", "cases": 37539, "pct": 8.5},
]

# State-wise crime against women rate (per lakh women population) — 2024
# Source: NCRB Crime in India 2024, Table 3A.1 (col 7 = rate, col 5 = total 2024).
STATE_WOMEN_CRIME_RATES = [
    {"id": "DL", "name": "Delhi", "rate": 130.7, "total": 13396},
    {"id": "TS", "name": "Telangana", "rate": 128.6, "total": 24495},
    {"id": "OD", "name": "Odisha", "rate": 118.3, "total": 27449},
    {"id": "HR", "name": "Haryana", "rate": 96.4, "total": 13945},
    {"id": "RJ", "name": "Rajasthan", "rate": 91.3, "total": 36563},
    {"id": "KL", "name": "Kerala", "rate": 80.5, "total": 15037},
    {"id": "MH", "name": "Maharashtra", "rate": 78.3, "total": 47954},
    {"id": "MP", "name": "Madhya Pradesh", "rate": 77.0, "total": 32832},
    {"id": "AP", "name": "Andhra Pradesh", "rate": 74.7, "total": 19952},
    {"id": "WB", "name": "West Bengal", "rate": 70.3, "total": 34360},
    {"id": "AS", "name": "Assam", "rate": 59.3, "total": 10546},
    {"id": "KA", "name": "Karnataka", "rate": 59.3, "total": 19945},
    {"id": "UK", "name": "Uttarakhand", "rate": 58.2, "total": 3342},
    {"id": "UP", "name": "Uttar Pradesh", "rate": 58.0, "total": 66398},
    {"id": "CG", "name": "Chhattisgarh", "rate": 56.3, "total": 8601},
    {"id": "JK", "name": "Jammu & Kashmir", "rate": 51.4, "total": 3366},
    {"id": "GA", "name": "Goa", "rate": 45.2, "total": 356},
    {"id": "BR", "name": "Bihar", "rate": 44.1, "total": 27359},
    {"id": "HP", "name": "Himachal Pradesh", "rate": 43.3, "total": 1605},
    {"id": "AR", "name": "Arunachal Pradesh", "rate": 41.8, "total": 321},
    {"id": "MZ", "name": "Mizoram", "rate": 41.7, "total": 259},
    {"id": "SK", "name": "Sikkim", "rate": 39.7, "total": 131},
    {"id": "ML", "name": "Meghalaya", "rate": 38.9, "total": 658},
    {"id": "PB", "name": "Punjab", "rate": 36.3, "total": 5348},
    {"id": "TR", "name": "Tripura", "rate": 34.7, "total": 716},
    {"id": "JH", "name": "Jharkhand", "rate": 32.5, "total": 6367},
    {"id": "TN", "name": "Tamil Nadu", "rate": 29.4, "total": 11363},
    {"id": "GJ", "name": "Gujarat", "rate": 22.0, "total": 7606},
    {"id": "MN", "name": "Manipur", "rate": 12.0, "total": 195},
    {"id": "NL", "name": "Nagaland", "rate": 5.1, "total": 56},
]


# ══════════════════════════════════════════════════════════════════════
# ROAD ACCIDENTS — national trends
# Source: MoRTH "Road Accidents in India 2024".
# MoRTH figures are more comprehensive than NCRB motor vehicle FIRs.
# ══════════════════════════════════════════════════════════════════════

ROAD_ACCIDENT_TREND = [
    {"year": "2014", "accidents": 489400, "killed": 139671, "injured": 493474},
    {"year": "2015", "accidents": 505770, "killed": 146555, "injured": 503608},
    {"year": "2016", "accidents": 484756, "killed": 151192, "injured": 497806},
    {"year": "2017", "accidents": 469242, "killed": 150003, "injured": 467389},
    {"year": "2018", "accidents": 470403, "killed": 157593, "injured": 464715},
    {"year": "2019", "accidents": 456959, "killed": 158984, "injured": 449360},
    {"year": "2020", "accidents": 372181, "killed": 138383, "injured": 346747},
    {"year": "2021", "accidents": 412432, "killed": 153972, "injured": 384448},
    {"year": "2022", "accidents": 461312, "killed": 168491, "injured": 443366},
    {"year": "2023", "accidents": 480583, "killed": 172890, "injured": 462825},
    {"year": "2024", "accidents": 487707, "killed": 177175, "injured": 471441},
]

# Cause-wise breakdown of road accidents — 2024 (% share of total accidents)
# Source: MoRTH Road Accidents in India 2024, Table 3.1 (Road Accidents by
# Type of Traffic Rule Violation). MoRTH groups all remaining violations
# (incl. overloading) under "Others".
ROAD_ACCIDENT_CAUSES = [
    {"id": "overspeeding", "name": "Over-speeding", "pct": 70.74},
    {"id": "wrong-side", "name": "Driving on Wrong Side / Lane Indiscipline", "pct": 4.62},
    {"id": "drunk-driving", "name": "Drunken Driving", "pct": 1.7},
    {"id": "mobile-use", "name": "Use of Mobile Phone", "pct": 1.01},
    {"id": "red-light", "name": "Jumping Red Light", "pct": 0.32},
    {"id": "other-causes", "name": "Other Causes", "pct": 21.61},
]

# State-wise road accident fatality rate (deaths per lakh population) — 2024
# `killed`: MoRTH Road Accidents in India 2024, Table 5.6 (verbatim).
# `rate`:   COMPUTED = killed ÷ NCRB-2024 mid-year projected population
#           (Crime in India 2024, Table 1A.3, in lakhs), rounded to 1 dp —
#           because MoRTH publishes a per-lakh-population rate only at the
#           all-India level (12.6 in 2024), not state-wise. See module docstring.
STATE_ROAD_FATALITIES = [
    {"id": "TN", "name": "Tamil Nadu", "rate": 23.9, "killed": 18449},
    {"id": "CG", "name": "Chhattisgarh", "rate": 22.7, "killed": 6945},
    {"id": "TS", "name": "Telangana", "rate": 20.7, "killed": 7949},
    {"id": "KA", "name": "Karnataka", "rate": 18.2, "killed": 12390},
    {"id": "GA", "name": "Goa", "rate": 18.0, "killed": 286},
    {"id": "MP", "name": "Madhya Pradesh", "rate": 16.8, "killed": 14791},
    {"id": "AP", "name": "Andhra Pradesh", "rate": 15.6, "killed": 8346},
    {"id": "PB", "name": "Punjab", "rate": 15.4, "killed": 4759},
    {"id": "HR", "name": "Haryana", "rate": 15.3, "killed": 4689},
    {"id": "RJ", "name": "Rajasthan", "rate": 14.3, "killed": 11790},
    {"id": "OD", "name": "Odisha", "rate": 13.2, "killed": 6142},
    {"id": "MH", "name": "Maharashtra", "rate": 12.3, "killed": 15715},
    {"id": "HP", "name": "Himachal Pradesh", "rate": 11.6, "killed": 869},
    {"id": "KL", "name": "Kerala", "rate": 10.8, "killed": 3880},
    {"id": "AR", "name": "Arunachal Pradesh", "rate": 10.6, "killed": 168},
    {"id": "GJ", "name": "Gujarat", "rate": 10.6, "killed": 7717},
    {"id": "JH", "name": "Jharkhand", "rate": 10.3, "killed": 4114},
    {"id": "UP", "name": "Uttar Pradesh", "rate": 10.1, "killed": 24118},
    {"id": "SK", "name": "Sikkim", "rate": 9.6, "killed": 67},
    {"id": "AS", "name": "Assam", "rate": 9.3, "killed": 3351},
    {"id": "UK", "name": "Uttarakhand", "rate": 9.2, "killed": 1090},
    {"id": "MZ", "name": "Mizoram", "rate": 8.8, "killed": 110},
    {"id": "BR", "name": "Bihar", "rate": 7.2, "killed": 9347},
    {"id": "DL", "name": "Delhi", "rate": 7.1, "killed": 1551},
    {"id": "WB", "name": "West Bengal", "rate": 6.7, "killed": 6676},
    {"id": "JK", "name": "Jammu & Kashmir", "rate": 6.1, "killed": 831},
    {"id": "ML", "name": "Meghalaya", "rate": 5.8, "killed": 197},
    {"id": "TR", "name": "Tripura", "rate": 5.4, "killed": 226},
    {"id": "NL", "name": "Nagaland", "rate": 2.7, "killed": 62},
    {"id": "MN", "name": "Manipur", "rate": 2.2, "killed": 72},
]


# ══════════════════════════════════════════════════════════════════════
# CYBERCRIME — national trends
# Source: NCRB Crime in India 2024, Chapter 9A.
# Note: NCRB counts FIR-registered cybercrimes. I4C complaint portal
# numbers are much higher and NOT comparable.
# ══════════════════════════════════════════════════════════════════════

CYBERCRIME_TREND = [
    {"year": "2017", "cases": 21796, "rate": 1.7},
    {"year": "2018", "cases": 27248, "rate": 2.1},
    {"year": "2019", "cases": 44735, "rate": 3.3},
    {"year": "2020", "cases": 50035, "rate": 3.7},
    {"year": "2021", "cases": 52974, "rate": 3.9},
    {"year": "2022", "cases": 65893, "rate": 4.8},
    {"year": "2023", "cases": 86420, "rate": 6.2},
    {"year": "2024", "cases": 101928, "rate": 7.3},
]

# Cybercrime motives, 2024. Source: NCRB Crime in India 2024, Table 9A.3.
# other-cyber is the remainder to 1,01,928.
CYBERCRIME_TYPES = [
    {"id": "fraud", "name": "Fraud", "cases": 73987, "pct": 72.6},
    {"id": "sexual", "name": "Sexual Exploitation", "cases": 3190, "pct": 3.1},
    {"id": "extortion", "name": "Extortion", "cases": 2536, "pct": 2.5},
    {"id": "other-cyber", "name": "Other Motives", "cases": 22215, "pct": 21.8},
]

# I4C complaint portal context (NOT the NCRB count above)
# Source: Ministry of Home Affairs, Lok Sabha Unstarred Question 251, answered
# 21 July 2026: "from the year 2021 to 2025, the total number of financial frauds
# complaints on NCRP are more than 6589201, the total amount reported is more than
# Rs 55050 Crores ... and the number of FIRs registered is more than 195760."
# Complaints, loss and FIRs are one set over one period, so they can be compared.
# The earlier 22.68 lakh was dated 2022; press reports of another reply give it as
# the 2024 total (2022: 10,29,026). That reply no longer opens, so it is not used.
I4C_CONTEXT = {
    "period": "2021–2025",
    "complaints": 6589201,
    "firs": 195760,
    "financialLossCrore": 55050,
    "note": "Financial fraud only, reported by citizens to the national portal (cybercrime.gov.in) "
            "and helpline 1930. NCRB counts FIRs for every kind of cybercrime, one year at a time, "
            "so the two should not be compared.",
    "sourceUrl": "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU251_hTDkTd.pdf",
}


# ══════════════════════════════════════════════════════════════════════
# POLICE INFRASTRUCTURE
# Source: BPRD "Data on Police Organisations" (as on 01.01.2024)
# ══════════════════════════════════════════════════════════════════════

POLICE_NATIONAL = {
    "sanctionedStrength": 2755274,  # Table 3.1.1, All-India (Civil+DAR+Special Armed+IRB)
    "actualStrength": 2162436,      # Table 3.1.1, All-India actual
    "vacancyPct": 21.52,            # derived: 5,92,838 vacancy / 27,55,274 sanctioned
    "sanctionedRatePerLakh": 197.44,  # Table 2.1.3, All-India sanctioned per lakh (PPR)
    "actualRatePerLakh": 154.96,      # Table 2.1.3, All-India actual per lakh
    "womenPolicePct": 12.60,          # % women in actual total police force
    "womenPoliceTotal": 272535,
    "source": "BPRD Data on Police Organisations (as on 01.01.2024)",
}

# State-wise police-population ratio (per lakh) — as on 01.01.2024
# Source: BPRD DoPO 2024, Table 2.1.3 (TOTAL sanctioned / actual per lakh).
STATE_POLICE_RATIO = [
    {"id": "NL", "name": "Nagaland", "sanctioned": 1191.26, "actual": 1124.16},
    {"id": "MN", "name": "Manipur", "sanctioned": 1084.0, "actual": 915.9},
    {"id": "SK", "name": "Sikkim", "sanctioned": 990.9, "actual": 830.92},
    {"id": "AR", "name": "Arunachal Pradesh", "sanctioned": 959.27, "actual": 706.88},
    {"id": "MZ", "name": "Mizoram", "sanctioned": 902.41, "actual": 576.21},
    {"id": "GA", "name": "Goa", "sanctioned": 685.5, "actual": 564.22},
    {"id": "TR", "name": "Tripura", "sanctioned": 712.73, "actual": 539.62},
    {"id": "JK", "name": "Jammu & Kashmir", "sanctioned": 675.53, "actual": 488.58},
    {"id": "ML", "name": "Meghalaya", "sanctioned": 486.74, "actual": 392.69},
    {"id": "DL", "name": "Delhi", "sanctioned": 436.58, "actual": 369.73},
    {"id": "HP", "name": "Himachal Pradesh", "sanctioned": 260.85, "actual": 234.06},
    {"id": "PB", "name": "Punjab", "sanctioned": 276.62, "actual": 232.63},
    {"id": "CG", "name": "Chhattisgarh", "sanctioned": 270.09, "actual": 213.89},
    {"id": "HR", "name": "Haryana", "sanctioned": 291.64, "actual": 211.67},
    {"id": "UK", "name": "Uttarakhand", "sanctioned": 198.03, "actual": 174.24},
    {"id": "AS", "name": "Assam", "sanctioned": 194.41, "actual": 167.11},
    {"id": "AP", "name": "Andhra Pradesh", "sanctioned": 206.87, "actual": 166.18},
    {"id": "MH", "name": "Maharashtra", "sanctioned": 187.07, "actual": 163.08},
    {"id": "TS", "name": "Telangana", "sanctioned": 225.39, "actual": 161.39},
    {"id": "TN", "name": "Tamil Nadu", "sanctioned": 171.98, "actual": 160.12},
    {"id": "KL", "name": "Kerala", "sanctioned": 172.04, "actual": 153.2},
    {"id": "JH", "name": "Jharkhand", "sanctioned": 208.51, "actual": 151.8},
    {"id": "KA", "name": "Karnataka", "sanctioned": 166.11, "actual": 140.6},
    {"id": "UP", "name": "Uttar Pradesh", "sanctioned": 181.33, "actual": 134.33},
    {"id": "GJ", "name": "Gujarat", "sanctioned": 172.42, "actual": 131.72},
    {"id": "OD", "name": "Odisha", "sanctioned": 150.24, "actual": 126.5},
    {"id": "MP", "name": "Madhya Pradesh", "sanctioned": 143.82, "actual": 122.94},
    {"id": "RJ", "name": "Rajasthan", "sanctioned": 143.27, "actual": 118.52},
    {"id": "WB", "name": "West Bengal", "sanctioned": 167.37, "actual": 106.05},
    {"id": "BR", "name": "Bihar", "sanctioned": 133.4, "actual": 80.15},
]


# ══════════════════════════════════════════════════════════════════════
# JUSTICE PIPELINE — the funnel from FIR to conviction (IPC crimes)
# Source: NCRB Crime in India 2024 — police disposal (Part I snapshot Y +
# Part III Table 18A.1 col 3-6/19) and court disposal (Part III Table 18A.1).
# All figures are CASE-level and internally consistent for 2024.
# ══════════════════════════════════════════════════════════════════════

JUSTICE_PIPELINE = {
    "year": "2024",
    # FIR → Investigation → Chargesheet → Trial → Conviction (IPC/BNS cases)
    "totalCasesForInvestigation": 5124205,  # 15,75,201 pending + 35,44,608 new + 4,396 reopened
    "casesInvestigated": 3521488,           # cases disposed of by police
    "chargesheetFiled": 2540668,            # cases chargesheeted (= cases sent for trial)
    "chargesheetRate": 72.1,                # chargesheeted / disposed by police

    "pendingAtStart": 15887092,            # cases pending trial from the previous year (Table 18A.1)
    "totalCasesForTrial": 18427760,         # Table 18A.1: 1,58,87,092 pending + 25,40,668 new
    "casesTrialCompleted": 1584487,         # cases in which trials were completed
    "convicted": 845098,                    # CASES convicted (Table 18A.1)
    "acquitted": 680610,                    # CASES acquitted (excl. discharged)
    "discharged": 58779,                    # CASES discharged
    "convictionRate": 53.3,                 # cases convicted / trials completed (NCRB official)

    "pendingInvestigation": 1596735,        # cases pending investigation at year end (Table 17A.1)
    "pendingTrial": 16644622,               # cases pending trial at year end (Table 18A.1)
    "pendencyRate": 90.3,                   # % pending of total cases at courts

    "source": "NCRB Crime in India 2024, Tables 17A.1 and 18A.1 (disposal of IPC/BNS cases by police and courts), 18A.5 (trial length, all laws) and 18A.7 (age of pending IPC/BNS cases); judges per million: Ministry of Law and Justice, Rajya Sabha question 704, 5 February 2026",
}

# How long trials take and how old the pending cases are, 2024
# Source: NCRB Crime in India 2024, Volume III. Shares are computed from the
# case counts below. Table 18A.5 covers IPC/BNS and SLL trials together; Table
# 18A.7 covers IPC/BNS cases. NCRB publishes no average duration, so none is shown.
# Judges: Ministry of Law and Justice, Rajya Sabha question 704, 5 February 2026
# (sanctioned posts per million people, 2011 census). The 50 per million target is
# the Law Commission's (120th Report), endorsed by the Supreme Court.
TRIALS_COMPLETED_BY_DURATION = {  # Table 18A.5, all India
    "under1Month": 169851, "1to3Months": 311476, "3to6Months": 387906,
    "6to12Months": 701679, "1to3Years": 1032684, "3to5Years": 525274,
    "5to10Years": 224736, "over10Years": 56705,
}
PENDING_TRIALS_BY_AGE = {  # Table 18A.7, total IPC/BNS
    "under6Months": 1932832, "6to12Months": 2480981, "1to3Years": 6202773,
    "3to5Years": 3972064, "5to10Years": 1663356, "over10Years": 392616,
}


def _share(table: dict[str, int], *bands: str) -> float:
    return round(sum(table[b] for b in bands) / sum(table.values()) * 100, 1)


TRIAL_DURATION = {
    "completedOver1YearPct": _share(TRIALS_COMPLETED_BY_DURATION, "1to3Years", "3to5Years", "5to10Years", "over10Years"),
    "completedOver3YearsPct": _share(TRIALS_COMPLETED_BY_DURATION, "3to5Years", "5to10Years", "over10Years"),
    "pendingOver3YearsPct": _share(PENDING_TRIALS_BY_AGE, "3to5Years", "5to10Years", "over10Years"),
    "pendingOver5YearsPct": _share(PENDING_TRIALS_BY_AGE, "5to10Years", "over10Years"),
    "pendingOver10YearsPct": _share(PENDING_TRIALS_BY_AGE, "over10Years"),
    "judgesPerMillion": 22,
    "judgesPerMillionTarget": 50,
}


# ══════════════════════════════════════════════════════════════════════
# NATIONAL SUMMARY TOTALS — 2024
# Source: NCRB CII 2024 + MoRTH RAI 2024 + BPRD DoPO 2024
# Used for hub card stat pills and hero section.
# ══════════════════════════════════════════════════════════════════════

NATIONAL_TOTALS = {
    "totalCrimes": 5885867,
    "crimeRate": 418.9,
    "roadDeaths": 177175,
    "cybercrimes": 101928,
    "convictionRatePct": 53.3,
    "chargesheetRatePct": 72.1,
    "policeRatioActual": 154.96,
    "womenCrimes": 441534,
    "womenCrimeRate": 64.6,
    "pendingTrialCases": 16644622,
    "dataYear": "2024",
}
