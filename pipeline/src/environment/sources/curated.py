"""
Curated environment data from authoritative Indian government sources.

Sources:
  - CPCB (Central Pollution Control Board) — NAQI portal / ENVIS
    State-wise annual average AQI + top 30 most polluted cities
    https://airquality.cpcb.gov.in/ and https://cpcb.nic.in/
  - India State of Forest Report (ISFR) 2023 — Forest Survey of India
    State/UT-wise forest cover, % geographic area, change from ISFR 2021
    https://fsi.nic.in/isfr-2023
  - Central Electricity Authority (CEA) — All India Installed Capacity reports
    Monthly fuel-wise capacity (MW): coal, gas, nuclear, hydro, solar, wind, biomass, small hydro
    https://cea.nic.in/installed-capacity-report/
  - Central Water Commission (CWC) — Weekly reservoir bulletin of 24 December 2026
    Major reservoir storage by region (% of capacity)
    https://rsms.cwc.gov.in/
  - Central Ground Water Board (CGWB) — Dynamic Ground Water Resources, 2025
    State-wise stage of groundwater extraction
    https://cgwb.gov.in/

IMPORTANT: Every number must be cross-checked against primary source documents.
This file is manually curated.
"""

# ── CPCB — Annual AQI tables REMOVED (untraceable / mislabeled) ──
# These two tables (state-wise annual-average AQI, and a "top 30 polluted
# cities" annual-AQI list) were removed after a data-integrity review found
# them untraceable to any CPCB publication:
#   1. CPCB does NOT publish state-wise annual-average AQI. The NAQI is a
#      *daily, city/station-level* index — there is no annual state rollup,
#      and no "CPCB NAQI Bulletin 2023" containing such a table exists.
#   2. The city list mirrored IQAir's 2023 PM2.5 ranking (Begusarai #1) but
#      relabeled µg/m3 PM2.5 as "AQI" with numbers that match neither CPCB,
#      IQAir, nor any AQI conversion (e.g. Begusarai's real IQAir PM2.5 of
#      118.9 µg/m3 converts to ~AQI 296, not the listed 312).
# The air-quality section now shows only the World Bank PM2.5 annual-mean
# series (traceable) plus a link to CPCB's live NAQI portal. Real-time,
# station-level AQI: https://airquality.cpcb.gov.in/
# Kept as empty lists so existing imports/transform signatures stay intact.

CPCB_AQI_STATES: list[dict] = []

CPCB_AQI_CITIES: list[dict] = []

# ── FSI — India State of Forest Report (ISFR) 2023 ───────────────
# Source: Forest Survey of India (fsi.nic.in/isfr-2023)
# forestCoverKm2: Total forest cover (very dense + moderately dense + open)
# pctGeographicArea: Forest cover as % of state geographic area
# changeKm2: Change from ISFR 2021 (positive = gain, negative = loss)
# National forest cover: 7,15,343 km2 (21.76%). With tree cover: 8,27,357 km2 (25.17%).
#
# All 30 states verified against ISFR 2023 Volume II PDF (Tables 10.X.2 and 10.X.3).
# forestCoverKm2 = Total from Table 10.X.2 (VDF + MDF + OF), rounded to integer.
# changeKm2 = Grand Total "Change w.r.t. 2021 Raster based" from Table 10.X.3.
# pctGeographicArea = "% of Calculated Area by Sol" from Table 10.X.2.
# Verified 2026-03-05 by reading every state chapter from the 382-page PDF.

FSI_FOREST_STATES = [
    {"id": "MP", "name": "Madhya Pradesh", "forestCoverKm2": 77073, "pctGeographicArea": 25.00, "changeKm2": -371.54},
    {"id": "AR", "name": "Arunachal Pradesh", "forestCoverKm2": 65882, "pctGeographicArea": 78.67, "changeKm2": -91.17},
    {"id": "CG", "name": "Chhattisgarh", "forestCoverKm2": 55812, "pctGeographicArea": 41.28, "changeKm2": -19.13},
    {"id": "MH", "name": "Maharashtra", "forestCoverKm2": 50859, "pctGeographicArea": 16.53, "changeKm2": -54.47},
    {"id": "OD", "name": "Odisha", "forestCoverKm2": 52434, "pctGeographicArea": 33.68, "changeKm2": 151.89},
    {"id": "KA", "name": "Karnataka", "forestCoverKm2": 39254, "pctGeographicArea": 20.47, "changeKm2": 147.70},
    {"id": "UP", "name": "Uttar Pradesh", "forestCoverKm2": 15046, "pctGeographicArea": 6.24, "changeKm2": 118.43},
    {"id": "RJ", "name": "Rajasthan", "forestCoverKm2": 16548, "pctGeographicArea": 4.84, "changeKm2": -83.80},
    {"id": "TN", "name": "Tamil Nadu", "forestCoverKm2": 26450, "pctGeographicArea": 20.34, "changeKm2": -60.96},
    {"id": "AP", "name": "Andhra Pradesh", "forestCoverKm2": 30085, "pctGeographicArea": 18.46, "changeKm2": -138.66},
    {"id": "JH", "name": "Jharkhand", "forestCoverKm2": 23766, "pctGeographicArea": 29.81, "changeKm2": 58.81},
    {"id": "TS", "name": "Telangana", "forestCoverKm2": 21179, "pctGeographicArea": 18.89, "changeKm2": -100.42},
    {"id": "KL", "name": "Kerala", "forestCoverKm2": 22059, "pctGeographicArea": 56.76, "changeKm2": 133.42},
    {"id": "AS", "name": "Assam", "forestCoverKm2": 28314, "pctGeographicArea": 36.10, "changeKm2": -11.76},
    {"id": "MZ", "name": "Mizoram", "forestCoverKm2": 17990, "pctGeographicArea": 85.34, "changeKm2": 241.73},
    {"id": "GJ", "name": "Gujarat", "forestCoverKm2": 15017, "pctGeographicArea": 7.66, "changeKm2": 180.07},
    {"id": "ML", "name": "Meghalaya", "forestCoverKm2": 16967, "pctGeographicArea": 75.65, "changeKm2": -30.00},
    {"id": "NL", "name": "Nagaland", "forestCoverKm2": 12222, "pctGeographicArea": 73.72, "changeKm2": -51.89},
    {"id": "MN", "name": "Manipur", "forestCoverKm2": 16585, "pctGeographicArea": 74.28, "changeKm2": -54.83},
    {"id": "WB", "name": "West Bengal", "forestCoverKm2": 16832, "pctGeographicArea": 18.96, "changeKm2": 50.22},
    {"id": "HP", "name": "Himachal Pradesh", "forestCoverKm2": 15580, "pctGeographicArea": 27.99, "changeKm2": 54.73},
    {"id": "TR", "name": "Tripura", "forestCoverKm2": 7585, "pctGeographicArea": 72.33, "changeKm2": -95.31},
    {"id": "UK", "name": "Uttarakhand", "forestCoverKm2": 24304, "pctGeographicArea": 45.44, "changeKm2": -22.98},
    {"id": "BR", "name": "Bihar", "forestCoverKm2": 7532, "pctGeographicArea": 8.00, "changeKm2": 129.19},
    {"id": "SK", "name": "Sikkim", "forestCoverKm2": 3358, "pctGeographicArea": 47.33, "changeKm2": 5.19},
    {"id": "JK", "name": "Jammu & Kashmir", "forestCoverKm2": 21346, "pctGeographicArea": 39.07, "changeKm2": 83.55},
    {"id": "PB", "name": "Punjab", "forestCoverKm2": 1846, "pctGeographicArea": 3.67, "changeKm2": -0.45},
    {"id": "HR", "name": "Haryana", "forestCoverKm2": 1614, "pctGeographicArea": 3.65, "changeKm2": -13.96},
    {"id": "GA", "name": "Goa", "forestCoverKm2": 2266, "pctGeographicArea": 61.21, "changeKm2": -1.50},
    {"id": "DL", "name": "Delhi", "forestCoverKm2": 195, "pctGeographicArea": 13.17, "changeKm2": -0.08},
]

# ── CEA: installed capacity (MW) on 31 March, 2018-2026 ───────────
# Source: Central Electricity Authority, "All India Installed Capacity of Power
# Stations" for March of each year, National Power Portal (npp.gov.in),
# e.g. .../installcap/2026/MAR/capacity1-2026-03.pdf
# "Total of ALL INDIA" row, plus the renewable break-up table in the same sheet.
# coal includes lignite in every year: the sheets listed the two together until
# 2021 and apart from 2022, so coal alone would show a drop that never happened.
# biomass = biomass/cogeneration + waste to energy. total is CEA's grand total.
# The 2015-2017 sheets are no longer online, so the series starts in 2018.

CEA_ENERGY_MIX = [
    {"year": "2018", "coal": 197171.50, "gas": 24897.46, "diesel": 837.63, "nuclear": 6780.00, "hydro": 45293.42, "solar": 21651.48, "wind": 34046.00, "biomass": 8839.10, "smallHydro": 4485.81, "total": 344002.39},
    {"year": "2019", "coal": 200704.50, "gas": 24937.22, "diesel": 637.63, "nuclear": 6780.00, "hydro": 45399.22, "solar": 28180.71, "wind": 35625.97, "biomass": 9241.80, "smallHydro": 4593.15, "total": 356100.19},
    {"year": "2020", "coal": 205134.50, "gas": 24955.36, "diesel": 509.71, "nuclear": 6780.00, "hydro": 45699.22, "solar": 34627.82, "wind": 37693.75, "biomass": 10022.95, "smallHydro": 4683.16, "total": 370106.46},
    {"year": "2021", "coal": 209294.50, "gas": 24924.01, "diesel": 509.71, "nuclear": 6780.00, "hydro": 46209.22, "solar": 40085.37, "wind": 39247.05, "biomass": 10314.56, "smallHydro": 4786.81, "total": 382151.22},
    {"year": "2022", "coal": 210699.50, "gas": 24899.51, "diesel": 509.71, "nuclear": 6780.00, "hydro": 46722.52, "solar": 53996.54, "wind": 40357.58, "biomass": 10682.36, "smallHydro": 4848.90, "total": 399496.61},
    {"year": "2023", "coal": 211855.50, "gas": 24824.21, "diesel": 589.20, "nuclear": 6780.00, "hydro": 46850.17, "solar": 66780.34, "wind": 42633.13, "biomass": 10802.04, "smallHydro": 4944.30, "total": 416058.89},
    {"year": "2024", "coal": 217589.51, "gas": 25038.21, "diesel": 589.20, "nuclear": 8180.00, "hydro": 46928.17, "solar": 81813.60, "wind": 45886.51, "biomass": 10941.15, "smallHydro": 5003.25, "total": 441969.60},
    {"year": "2025", "coal": 218988.01, "gas": 20132.41, "diesel": 589.20, "nuclear": 8080.00, "hydro": 47728.16, "solar": 105646.49, "wind": 50037.82, "biomass": 11583.32, "smallHydro": 5100.55, "total": 467885.96},
    {"year": "2026", "coal": 228560.01, "gas": 20122.41, "diesel": 589.20, "nuclear": 8780.00, "hydro": 51414.66, "solar": 150260.70, "wind": 56094.84, "biomass": 11746.53, "smallHydro": 5171.36, "total": 532739.72},
]

# ── CWC: live storage of major reservoirs ─────────────────────────
# Source: Central Water Commission, Reservoir Storage Bulletin of 24.12.2026
# https://rsms.cwc.gov.in/admin/storage/bulletins/bulletin-24-12-2026-136.pdf
# storagePct = live storage as % of live capacity at full reservoir level.
# lastYearPct / normalPct = same week last year / average of the last ten years.

CWC_BULLETIN_DATE = "2026-12-24"

CWC_RESERVOIR_STORAGE = [
    {"region": "North", "storagePct": 41.81, "lastYearPct": 74.96, "normalPct": 60.62, "reservoirCount": 11, "capacityBCM": 19.836},
    {"region": "East", "storagePct": 72.04, "lastYearPct": 75.92, "normalPct": 72.53, "reservoirCount": 31, "capacityBCM": 21.853},
    {"region": "West", "storagePct": 59.02, "lastYearPct": 88.83, "normalPct": 75.28, "reservoirCount": 58, "capacityBCM": 38.606},
    {"region": "Central", "storagePct": 69.41, "lastYearPct": 82.66, "normalPct": 72.07, "reservoirCount": 28, "capacityBCM": 48.588},
    {"region": "South", "storagePct": 33.70, "lastYearPct": 76.86, "normalPct": 66.11, "reservoirCount": 50, "capacityBCM": 55.879},
]

# All 178 reservoirs, BCM: storage now, a year ago, ten-year normal, capacity
CWC_ALL_INDIA = {"storageBCM": 99.377, "lastYearBCM": 148.863, "normalBCM": 128.895, "capacityBCM": 184.762}

# ── CGWB: stage of groundwater extraction by state, 2025 assessment ─
# Source: National Compilation on Dynamic Ground Water Resources of India, 2025,
# Annexure I (page 143). https://cgwb.gov.in/cgwbpnm/download/1741
# extractableBCM = water that can be drawn in a year without lowering the store;
# extractionBCM = water drawn; stagePct = the second as % of the first, as printed.
# The class (Safe, Semi-Critical, Critical, Over-Exploited) is set in the transform.

CGWB_GROUNDWATER_STATES = [
    {"id": "PB", "name": "Punjab", "extractableBCM": 16.8, "extractionBCM": 26.27, "stagePct": 156.36},
    {"id": "RJ", "name": "Rajasthan", "extractableBCM": 11.62, "extractionBCM": 17.1, "stagePct": 147.11},
    {"id": "HR", "name": "Haryana", "extractableBCM": 9.3, "extractionBCM": 12.72, "stagePct": 136.75},
    {"id": "DL", "name": "Delhi", "extractableBCM": 0.35, "extractionBCM": 0.32, "stagePct": 92.1},
    {"id": "PY", "name": "Puducherry", "extractableBCM": 0.17, "extractionBCM": 0.13, "stagePct": 75.98},
    {"id": "TN", "name": "Tamil Nadu", "extractableBCM": 20.46, "extractionBCM": 15.04, "stagePct": 73.5},
    {"id": "UP", "name": "Uttar Pradesh", "extractableBCM": 66.97, "extractionBCM": 46.89, "stagePct": 70.0},
    {"id": "CH", "name": "Chandigarh", "extractableBCM": 0.05, "extractionBCM": 0.03, "stagePct": 67.0},
    {"id": "KA", "name": "Karnataka", "extractableBCM": 17.41, "extractionBCM": 11.58, "stagePct": 66.49},
    {"id": "MP", "name": "Madhya Pradesh", "extractableBCM": 34.15, "extractionBCM": 20.26, "stagePct": 59.32},
    {"id": "LD", "name": "Lakshadweep", "extractableBCM": 0.01, "extractionBCM": 0.0, "stagePct": 57.79},
    {"id": "GJ", "name": "Gujarat", "extractableBCM": 25.61, "extractionBCM": 14.33, "stagePct": 55.95},
    {"id": "UK", "name": "Uttarakhand", "extractableBCM": 1.95, "extractionBCM": 1.05, "stagePct": 53.92},
    {"id": "MH", "name": "Maharashtra", "extractableBCM": 31.99, "extractionBCM": 16.57, "stagePct": 51.79},
    {"id": "KL", "name": "Kerala", "extractableBCM": 4.93, "extractionBCM": 2.46, "stagePct": 49.95},
    {"id": "OD", "name": "Odisha", "extractableBCM": 16.02, "extractionBCM": 7.81, "stagePct": 48.75},
    {"id": "CG", "name": "Chhattisgarh", "extractableBCM": 13.07, "extractionBCM": 6.3, "stagePct": 48.18},
    {"id": "TS", "name": "Telangana", "extractableBCM": 19.84, "extractionBCM": 9.26, "stagePct": 46.69},
    {"id": "BR", "name": "Bihar", "extractableBCM": 31.32, "extractionBCM": 14.47, "stagePct": 46.2},
    {"id": "WB", "name": "West Bengal", "extractableBCM": 23.5, "extractionBCM": 10.62, "stagePct": 45.19},
    {"id": "DN", "name": "Dadra & Nagar Haveli and Daman & Diu", "extractableBCM": 0.12, "extractionBCM": 0.05, "stagePct": 40.45},
    {"id": "HP", "name": "Himachal Pradesh", "extractableBCM": 1.01, "extractionBCM": 0.39, "stagePct": 38.5},
    {"id": "JH", "name": "Jharkhand", "extractableBCM": 5.63, "extractionBCM": 1.85, "stagePct": 32.89},
    {"id": "AP", "name": "Andhra Pradesh", "extractableBCM": 25.02, "extractionBCM": 7.88, "stagePct": 31.51},
    {"id": "LA", "name": "Ladakh", "extractableBCM": 0.06, "extractionBCM": 0.02, "stagePct": 30.93},
    {"id": "JK", "name": "Jammu & Kashmir", "extractableBCM": 2.07, "extractionBCM": 0.51, "stagePct": 24.73},
    {"id": "GA", "name": "Goa", "extractableBCM": 0.31, "extractionBCM": 0.07, "stagePct": 23.3},
    {"id": "AS", "name": "Assam", "extractableBCM": 20.29, "extractionBCM": 2.93, "stagePct": 14.45},
    {"id": "TR", "name": "Tripura", "extractableBCM": 1.24, "extractionBCM": 0.12, "stagePct": 10.06},
    {"id": "MN", "name": "Manipur", "extractableBCM": 0.4, "extractionBCM": 0.04, "stagePct": 9.09},
    {"id": "SK", "name": "Sikkim", "extractableBCM": 0.22, "extractionBCM": 0.01, "stagePct": 5.87},
    {"id": "ML", "name": "Meghalaya", "extractableBCM": 1.54, "extractionBCM": 0.08, "stagePct": 5.24},
    {"id": "NL", "name": "Nagaland", "extractableBCM": 0.5, "extractionBCM": 0.02, "stagePct": 4.72},
    {"id": "MZ", "name": "Mizoram", "extractableBCM": 0.19, "extractionBCM": 0.01, "stagePct": 4.03},
    {"id": "AN", "name": "Andaman & Nicobar", "extractableBCM": 0.35, "extractionBCM": 0.01, "stagePct": 2.27},
    {"id": "AR", "name": "Arunachal Pradesh", "extractableBCM": 3.29, "extractionBCM": 0.01, "stagePct": 0.41},
]

# National row of the same table (BCM), and blocks by class (section 6.4)
CGWB_NATIONAL = {
    "stagePct": 60.63, "rechargeBCM": 448.52, "extractableBCM": 407.75,
    "extractionBCM": 247.22, "irrigationBCM": 215.10,
    "units": 6762, "overExploitedUnits": 730,
}

# ── National headline numbers ──────────────────────────────────────
# Renewable and coal shares are worked out from the latest CEA row in main.py.
# The three World Bank figures below are used only when its API is down;
# otherwise main.py takes the latest point of each series.

NATIONAL_TOTALS = {
    "forestPct": 21.76,     # ISFR 2023, forest cover alone (7,15,343 km2). 25.17% adds tree cover.
    "co2PerCapita": 2.2,    # tonnes, World Bank 2024 (EN.GHG.CO2.PC.CE.AR5 = 2.17, excluding land use)
    "pm25": 54.1,           # ug/m3, World Bank 2023 (54.05)
    "ghgTotal": 3720.9,     # Mt CO2e, World Bank 2023 (EN.GHG.ALL.LU.MT.CE.AR5, including land use)
}
