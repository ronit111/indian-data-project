"""
Curated state-level data extracted from authoritative Indian government sources.

Sources:
  - RBI Handbook of Statistics on Indian States (2023-24 edition)
    https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook+of+Statistics+on+Indian+States
  - MoSPI: National Statistical Office — State GDP estimates
    https://mospi.gov.in/
  - Finance Commission reports (central transfers)
  - CAG State Finance Audit Reports

Data vintage: FY 2022-23 (latest available with full state coverage)
Base year for constant prices: 2011-12

IMPORTANT: Every number must be cross-checked against primary source documents.
This file is manually curated — automated pipelines cannot reach this data.
"""

# Data vintage
DATA_YEAR = "2022-23"
BASE_YEAR = "2011-12"

# ── STATE GSDP DATA ─────────────────────────────────────────────────────
# Fallback for when the RBI Handbook cannot be read automatically (the November
# 2026 edition of the States Handbook is published as PDF only).
# Source: RBI Handbook of Statistics on Indian States, FY 2022-23, 2011-12 base
#   gsdp: Table 21 (current prices, Rs crore); gsdpConstant: Table 22
#   perCapitaNsdp: Table 19 (Rs); growthRate: change in gsdp over 2021-22 (%)
#   population: lakh, implied from GSDP / perCapitaNsdp, so approximate only
# Zeros mark union territories with no figures in the Handbook.
STATE_GSDP_DATA: list[dict] = [
    {"id": "MH", "name": "Maharashtra", "gsdp": 3641542.9, "gsdpConstant": 2255707.88, "growthRate": 15.83, "perCapitaNsdp": 252289, "population": 1443.4},
    {"id": "TN", "name": "Tamil Nadu", "gsdp": 2372469.27, "gsdpConstant": 1425735.53, "growthRate": 14.47, "perCapitaNsdp": 275272, "population": 861.86},
    {"id": "KA", "name": "Karnataka", "gsdp": 2319696.23, "gsdpConstant": 1380065.42, "growthRate": 16.45, "perCapitaNsdp": 310325, "population": 747.51},
    {"id": "UP", "name": "Uttar Pradesh", "gsdp": 2295763.18, "gsdpConstant": 1333063.65, "growthRate": 13.2, "perCapitaNsdp": 84640, "population": 2712.39},
    {"id": "GJ", "name": "Gujarat", "gsdp": 2203418.97, "gsdpConstant": 1465997.53, "growthRate": 14.71, "perCapitaNsdp": 272451, "population": 808.74},
    {"id": "WB", "name": "West Bengal", "gsdp": 1515564.5, "gsdpConstant": 831251.09, "growthRate": 13.1, "perCapitaNsdp": 137909, "population": 1098.96},
    {"id": "RJ", "name": "Rajasthan", "gsdp": 1356479.87, "gsdpConstant": 779196.09, "growthRate": 13.45, "perCapitaNsdp": 150020, "population": 904.2},
    {"id": "TS", "name": "Telangana", "gsdp": 1310720.67, "gsdpConstant": 718724.86, "growthRate": 16.6, "perCapitaNsdp": 312046, "population": 420.04},
    {"id": "AP", "name": "Andhra Pradesh", "gsdp": 1309463.97, "gsdpConstant": 752796.53, "growthRate": 15.71, "perCapitaNsdp": 219917, "population": 595.44},
    {"id": "MP", "name": "Madhya Pradesh", "gsdp": 1221812.5, "gsdpConstant": 628256.2, "growthRate": 10.96, "perCapitaNsdp": 127947, "population": 954.94},
    {"id": "KL", "name": "Kerala", "gsdp": 1038734.06, "gsdpConstant": 604632.74, "growthRate": 12.36, "perCapitaNsdp": 257307, "population": 403.69},
    {"id": "DL", "name": "Delhi", "gsdp": 999749.39, "gsdpConstant": 613654.37, "growthRate": 14.83, "perCapitaNsdp": 417217, "population": 239.62},
    {"id": "HR", "name": "Haryana", "gsdp": 974732.33, "gsdpConstant": 584170.87, "growthRate": 11.11, "perCapitaNsdp": 289213, "population": 337.03},
    {"id": "BR", "name": "Bihar", "gsdp": 763164.72, "gsdpConstant": 436909.11, "growthRate": 17.88, "perCapitaNsdp": 54637, "population": 1396.79},
    {"id": "OD", "name": "Odisha", "gsdp": 715262.45, "gsdpConstant": 451785.36, "growthRate": 2.84, "perCapitaNsdp": 134612, "population": 531.35},
    {"id": "PB", "name": "Punjab", "gsdp": 692519.25, "gsdpConstant": 468395.55, "growthRate": 10.32, "perCapitaNsdp": 185802, "population": 372.72},
    {"id": "AS", "name": "Assam", "gsdp": 484984.93, "gsdpConstant": 289793.18, "growthRate": 18.08, "perCapitaNsdp": 121573, "population": 398.92},
    {"id": "CG", "name": "Chhattisgarh", "gsdp": 458891.32, "gsdpConstant": 285816.97, "growthRate": 11.49, "perCapitaNsdp": 134996, "population": 339.93},
    {"id": "JH", "name": "Jharkhand", "gsdp": 414307.68, "gsdpConstant": 263530.58, "growthRate": 10.15, "perCapitaNsdp": 95839, "population": 432.3},
    {"id": "UK", "name": "Uttarakhand", "gsdp": 292669.94, "gsdpConstant": 189473.27, "growthRate": 14.79, "perCapitaNsdp": 219850, "population": 133.12},
    {"id": "JK", "name": "Jammu & Kashmir*", "gsdp": 209815.52, "gsdpConstant": 122639.78, "growthRate": 11.27, "perCapitaNsdp": 123614, "population": 169.73},
    {"id": "HP", "name": "Himachal Pradesh", "gsdp": 192026.13, "gsdpConstant": 129186.61, "growthRate": 12.71, "perCapitaNsdp": 214952, "population": 89.33},
    {"id": "GA", "name": "Goa", "gsdp": 93672.38, "gsdpConstant": 59866.75, "growthRate": 15.32, "perCapitaNsdp": 532854, "population": 17.58},
    {"id": "TR", "name": "Tripura", "gsdp": 70633.44, "gsdpConstant": 42633.03, "growthRate": 13.37, "perCapitaNsdp": 153584, "population": 45.99},
    {"id": "ML", "name": "Meghalaya", "gsdp": 46833.8, "gsdpConstant": 27255.01, "growthRate": 16.44, "perCapitaNsdp": 124673, "population": 37.57},
    {"id": "SK", "name": "Sikkim", "gsdp": 42677.45, "gsdpConstant": 22947.96, "growthRate": 13.35, "perCapitaNsdp": 520466, "population": 8.2},
    {"id": "PY", "name": "Puducherry", "gsdp": 42315.29, "gsdpConstant": 25167.25, "growthRate": 3.45, "perCapitaNsdp": 231231, "population": 18.3},
    {"id": "MN", "name": "Manipur", "gsdp": 38524.31, "gsdpConstant": 21174.1, "growthRate": 9.98, "perCapitaNsdp": 107133, "population": 35.96},
    {"id": "AR", "name": "Arunachal Pradesh", "gsdp": 35711.5, "gsdpConstant": 19300.51, "growthRate": 9.19, "perCapitaNsdp": 204469, "population": 17.47},
    {"id": "NL", "name": "Nagaland", "gsdp": 35628.63, "gsdpConstant": 18700.98, "growthRate": 10.42, "perCapitaNsdp": 138889, "population": 25.65},
    {"id": "MZ", "name": "Mizoram", "gsdp": 30184.18, "gsdpConstant": 19661.95, "growthRate": 13.07, "perCapitaNsdp": 213665, "population": 14.13},
    {"id": "AN", "name": "Andaman and Nicobar Islands", "gsdp": 0, "gsdpConstant": 0, "growthRate": 0, "perCapitaNsdp": 0, "population": 0},
    {"id": "CH", "name": "Chandigarh", "gsdp": 0, "gsdpConstant": 0, "growthRate": 0, "perCapitaNsdp": 0, "population": 0},
    {"id": "DN", "name": "Dadra and Nagar Haveli and Daman and Diu", "gsdp": 0, "gsdpConstant": 0, "growthRate": 0, "perCapitaNsdp": 0, "population": 0},
    {"id": "LA", "name": "Ladakh", "gsdp": 0, "gsdpConstant": 0, "growthRate": 0, "perCapitaNsdp": 0, "population": 0},
    {"id": "LD", "name": "Lakshadweep", "gsdp": 0, "gsdpConstant": 0, "growthRate": 0, "perCapitaNsdp": 0, "population": 0},
]


# ── STATE GSDP HISTORY (Top 10 by GSDP) ─────────────────────────────────
# Source: Table 21, current prices, Rs crore
STATE_GSDP_HISTORY: list[dict] = [
    {"id": "MH", "name": "Maharashtra", "gsdp": [{"year": "2022-23", "value": 3641542.9}, {"year": "2023-24", "value": 4055847.23}, {"year": "2024-25", "value": 4531518.42}]},
    {"id": "TN", "name": "Tamil Nadu", "gsdp": [{"year": "2022-23", "value": 2372469.27}, {"year": "2023-24", "value": 2688963.32}, {"year": "2024-25", "value": 3118590.3}]},
    {"id": "KA", "name": "Karnataka", "gsdp": [{"year": "2022-23", "value": 2319696.23}, {"year": "2023-24", "value": 2557241.35}, {"year": "2024-25", "value": 2883903.23}]},
    {"id": "UP", "name": "Uttar Pradesh", "gsdp": [{"year": "2022-23", "value": 2295763.18}, {"year": "2023-24", "value": 2642877.02}, {"year": "2024-25", "value": 2978223.51}]},
    {"id": "GJ", "name": "Gujarat", "gsdp": [{"year": "2022-23", "value": 2203418.97}]},
    {"id": "WB", "name": "West Bengal", "gsdp": [{"year": "2022-23", "value": 1515564.5}, {"year": "2023-24", "value": 1651373.73}, {"year": "2024-25", "value": 1815009.91}]},
    {"id": "RJ", "name": "Rajasthan", "gsdp": [{"year": "2022-23", "value": 1356479.87}, {"year": "2023-24", "value": 1521509.65}, {"year": "2024-25", "value": 1704338.55}]},
    {"id": "TS", "name": "Telangana", "gsdp": [{"year": "2022-23", "value": 1310720.67}, {"year": "2023-24", "value": 1461835.94}, {"year": "2024-25", "value": 1640901.43}]},
    {"id": "AP", "name": "Andhra Pradesh", "gsdp": [{"year": "2022-23", "value": 1309463.97}, {"year": "2023-24", "value": 1422093.9}, {"year": "2024-25", "value": 1593061.98}]},
    {"id": "MP", "name": "Madhya Pradesh", "gsdp": [{"year": "2022-23", "value": 1221812.5}, {"year": "2023-24", "value": 1353808.97}, {"year": "2024-25", "value": 1503395.4}]},
]


# ── STATE REVENUE DATA ──────────────────────────────────────────────────
# Source: RBI Handbook of Statistics on Indian States, Tables 24-28
# Own tax revenue, central transfers, total revenue (Rs crore)
# Self-sufficiency ratio = own tax revenue / total revenue × 100
#
# PLACEHOLDER — To be populated by Codex from RBI Handbook data
STATE_REVENUE_DATA: list[dict] = [
    {"id": "AP", "name": "Andhra Pradesh", "ownTaxRevenue": 78026, "centralTransfers": 74325, "totalRevenue": 157768, "selfSufficiencyRatio": 49.5},
    {"id": "AR", "name": "Arunachal Pradesh", "ownTaxRevenue": 2237, "centralTransfers": 20534, "totalRevenue": 23789, "selfSufficiencyRatio": 9.4},
    {"id": "AS", "name": "Assam", "ownTaxRevenue": 24502, "centralTransfers": 59480, "totalRevenue": 89743, "selfSufficiencyRatio": 27.3},
    {"id": "BR", "name": "Bihar", "ownTaxRevenue": 44018, "centralTransfers": 124535, "totalRevenue": 172688, "selfSufficiencyRatio": 25.5},
    {"id": "CG", "name": "Chhattisgarh", "ownTaxRevenue": 33122, "centralTransfers": 45507, "totalRevenue": 93877, "selfSufficiencyRatio": 35.3},
    {"id": "GA", "name": "Goa", "ownTaxRevenue": 7825, "centralTransfers": 5589, "totalRevenue": 17283, "selfSufficiencyRatio": 45.3},
    {"id": "GJ", "name": "Gujarat", "ownTaxRevenue": 124810, "centralTransfers": 56164, "totalRevenue": 199408, "selfSufficiencyRatio": 62.6},
    {"id": "HR", "name": "Haryana", "ownTaxRevenue": 62961, "centralTransfers": 17490, "totalRevenue": 89194, "selfSufficiencyRatio": 70.6},
    {"id": "HP", "name": "Himachal Pradesh", "ownTaxRevenue": 10595, "centralTransfers": 24618, "totalRevenue": 38089, "selfSufficiencyRatio": 27.8},
    {"id": "JH", "name": "Jharkhand", "ownTaxRevenue": 25118, "centralTransfers": 42298, "totalRevenue": 80246, "selfSufficiencyRatio": 31.3},
    {"id": "KA", "name": "Karnataka", "ownTaxRevenue": 143702, "centralTransfers": 71464, "totalRevenue": 229080, "selfSufficiencyRatio": 62.7},
    {"id": "KL", "name": "Kerala", "ownTaxRevenue": 71968, "centralTransfers": 45639, "totalRevenue": 132725, "selfSufficiencyRatio": 54.2},
    {"id": "MP", "name": "Madhya Pradesh", "ownTaxRevenue": 72611, "centralTransfers": 111497, "totalRevenue": 203986, "selfSufficiencyRatio": 35.6},
    {"id": "MH", "name": "Maharashtra", "ownTaxRevenue": 277486, "centralTransfers": 111415, "totalRevenue": 405677, "selfSufficiencyRatio": 68.4},
    {"id": "MN", "name": "Manipur", "ownTaxRevenue": 1879, "centralTransfers": 13556, "totalRevenue": 15893, "selfSufficiencyRatio": 11.8},
    {"id": "ML", "name": "Meghalaya", "ownTaxRevenue": 2651, "centralTransfers": 11712, "totalRevenue": 14820, "selfSufficiencyRatio": 17.9},
    {"id": "MZ", "name": "Mizoram", "ownTaxRevenue": 1102, "centralTransfers": 8152, "totalRevenue": 10282, "selfSufficiencyRatio": 10.7},
    {"id": "NL", "name": "Nagaland", "ownTaxRevenue": 1462, "centralTransfers": 12159, "totalRevenue": 14099, "selfSufficiencyRatio": 10.4},
    {"id": "OD", "name": "Odisha", "ownTaxRevenue": 46554, "centralTransfers": 61188, "totalRevenue": 150462, "selfSufficiencyRatio": 30.9},
    {"id": "PB", "name": "Punjab", "ownTaxRevenue": 42243, "centralTransfers": 39141, "totalRevenue": 87616, "selfSufficiencyRatio": 48.2},
    {"id": "RJ", "name": "Rajasthan", "ownTaxRevenue": 87346, "centralTransfers": 87078, "totalRevenue": 194988, "selfSufficiencyRatio": 44.8},
    {"id": "SK", "name": "Sikkim", "ownTaxRevenue": 1497, "centralTransfers": 5631, "totalRevenue": 8104, "selfSufficiencyRatio": 18.5},
    {"id": "TN", "name": "Tamil Nadu", "ownTaxRevenue": 150223, "centralTransfers": 76465, "totalRevenue": 243749, "selfSufficiencyRatio": 61.6},
    {"id": "TS", "name": "Telangana", "ownTaxRevenue": 106949, "centralTransfers": 32848, "totalRevenue": 159351, "selfSufficiencyRatio": 67.1},
    {"id": "TR", "name": "Tripura", "ownTaxRevenue": 2597, "centralTransfers": 15310, "totalRevenue": 18309, "selfSufficiencyRatio": 14.2},
    {"id": "UP", "name": "Uttar Pradesh", "ownTaxRevenue": 174087, "centralTransfers": 229665, "totalRevenue": 417241, "selfSufficiencyRatio": 41.7},
    {"id": "UK", "name": "Uttarakhand", "ownTaxRevenue": 17103, "centralTransfers": 27613, "totalRevenue": 49083, "selfSufficiencyRatio": 34.8},
    {"id": "WB", "name": "West Bengal", "ownTaxRevenue": 83609, "centralTransfers": 109738, "totalRevenue": 195544, "selfSufficiencyRatio": 42.8},
    {"id": "AN", "name": "Andaman and Nicobar Islands", "ownTaxRevenue": 0, "centralTransfers": 0, "totalRevenue": 0, "selfSufficiencyRatio": 0.0},
    {"id": "CH", "name": "Chandigarh", "ownTaxRevenue": 0, "centralTransfers": 0, "totalRevenue": 0, "selfSufficiencyRatio": 0.0},
    {"id": "DN", "name": "Dadra and Nagar Haveli and Daman and Diu", "ownTaxRevenue": 0, "centralTransfers": 0, "totalRevenue": 0, "selfSufficiencyRatio": 0.0},
    {"id": "DL", "name": "Delhi", "ownTaxRevenue": 47363, "centralTransfers": 14759, "totalRevenue": 62703, "selfSufficiencyRatio": 75.5},
    {"id": "JK", "name": "Jammu and Kashmir", "ownTaxRevenue": 12335, "centralTransfers": 51493, "totalRevenue": 68976, "selfSufficiencyRatio": 17.9},
    {"id": "LA", "name": "Ladakh", "ownTaxRevenue": 0, "centralTransfers": 0, "totalRevenue": 0, "selfSufficiencyRatio": 0.0},
    {"id": "LD", "name": "Lakshadweep", "ownTaxRevenue": 0, "centralTransfers": 0, "totalRevenue": 0, "selfSufficiencyRatio": 0.0},
    {"id": "PY", "name": "Puducherry", "ownTaxRevenue": 4297, "centralTransfers": 3374, "totalRevenue": 9635, "selfSufficiencyRatio": 44.6},
]


# ── STATE FISCAL DATA ───────────────────────────────────────────────────
# Source: RBI Handbook of Statistics on Indian States (November 2026 edition)
#   deficitCrore: Table 160, Gross Fiscal Deficit, 2022-23 actuals (minus = surplus)
#   liabilitiesCrore: Table 172, Outstanding Liabilities, end-March 2023
# https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook+of+Statistics+on+Indian+States
# Kept to 2022-23 so it matches the GSDP year on the page. The five union
# territories without a legislature have no accounts here and are left out.
STATE_FISCAL_DATA: list[dict] = [
    {"id": "AP", "name": "Andhra Pradesh", "deficitCrore": 52508, "liabilitiesCrore": 431988.7},
    {"id": "AR", "name": "Arunachal Pradesh", "deficitCrore": 1738, "liabilitiesCrore": 18057.6},
    {"id": "AS", "name": "Assam", "deficitCrore": 28405, "liabilitiesCrore": 129203.6},
    {"id": "BR", "name": "Bihar", "deficitCrore": 44823, "liabilitiesCrore": 293412.6},
    {"id": "CG", "name": "Chhattisgarh", "deficitCrore": 4691, "liabilitiesCrore": 109135.0},
    {"id": "GA", "name": "Goa", "deficitCrore": 1044, "liabilitiesCrore": 30394.8},
    {"id": "GJ", "name": "Gujarat", "deficitCrore": 16846, "liabilitiesCrore": 422941.7},
    {"id": "HR", "name": "Haryana", "deficitCrore": 31027, "liabilitiesCrore": 309146.1},
    {"id": "HP", "name": "Himachal Pradesh", "deficitCrore": 12380, "liabilitiesCrore": 86596.0},
    {"id": "JH", "name": "Jharkhand", "deficitCrore": 4617, "liabilitiesCrore": 118524.0},
    {"id": "KA", "name": "Karnataka", "deficitCrore": 46622, "liabilitiesCrore": 569471.1},
    {"id": "KL", "name": "Kerala", "deficitCrore": 25555, "liabilitiesCrore": 387797.9},
    {"id": "MP", "name": "Madhya Pradesh", "deficitCrore": 41203, "liabilitiesCrore": 365907.9},
    {"id": "MH", "name": "Maharashtra", "deficitCrore": 67602, "liabilitiesCrore": 660880.1},
    {"id": "MN", "name": "Manipur", "deficitCrore": 1757, "liabilitiesCrore": 17127.1},
    {"id": "ML", "name": "Meghalaya", "deficitCrore": 2796, "liabilitiesCrore": 19984.9},
    {"id": "MZ", "name": "Mizoram", "deficitCrore": 1108, "liabilitiesCrore": 11418.5},
    {"id": "NL", "name": "Nagaland", "deficitCrore": 1563, "liabilitiesCrore": 16980.4},
    {"id": "OD", "name": "Odisha", "deficitCrore": 15219, "liabilitiesCrore": 148238.4},
    {"id": "PB", "name": "Punjab", "deficitCrore": 33930, "liabilitiesCrore": 320595.6},
    {"id": "RJ", "name": "Rajasthan", "deficitCrore": 51029, "liabilitiesCrore": 506561.5},
    {"id": "SK", "name": "Sikkim", "deficitCrore": 1903, "liabilitiesCrore": 13345.5},
    {"id": "TN", "name": "Tamil Nadu", "deficitCrore": 81886, "liabilitiesCrore": 758931.5},
    {"id": "TS", "name": "Telangana", "deficitCrore": 32557, "liabilitiesCrore": 349727.6},
    {"id": "TR", "name": "Tripura", "deficitCrore": 1513, "liabilitiesCrore": 22721.3},
    {"id": "UP", "name": "Uttar Pradesh", "deficitCrore": 64636, "liabilitiesCrore": 693865.3},
    {"id": "UK", "name": "Uttarakhand", "deficitCrore": 2949, "liabilitiesCrore": 80636.3},
    {"id": "WB", "name": "West Bengal", "deficitCrore": 49786, "liabilitiesCrore": 598353.6},
    {"id": "DL", "name": "Delhi", "deficitCrore": -4565, "liabilitiesCrore": 15789.1},
    {"id": "JK", "name": "Jammu and Kashmir", "deficitCrore": 4855, "liabilitiesCrore": 72665.4},
    {"id": "PY", "name": "Puducherry", "deficitCrore": -349, "liabilitiesCrore": 12287.1},
]
