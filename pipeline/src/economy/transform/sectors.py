"""
Transform sectoral GVA data into the SectorsData schema.

All figures are official and on the 2011-12 base, like the GDP growth series.
"""

# Real GVA at 2011-12 prices, Rs crore, 2020-21 to 2025-26.
# 2020-21 to 2022-23: RBI Handbook of Statistics on Indian Economy, Table 3.
# 2023-24 (first revised), 2024-25 (provisional), 2025-26 (first advance):
# MoSPI First Advance Estimates, 7 January 2026, Statement 3.
# https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc202617752701.pdf
_GVA = {
    "agriculture": [2074212, 2170106, 2305978, 2367287, 2476805, 2554071],
    "mining": [291075, 309276, 319733, 330007, 338884, 336550],
    "manufacturing": [2329160, 2561033, 2516364, 2825935, 2953647, 3161364],
    "utilities": [288213, 317966, 352331, 382776, 405296, 413702],
    "construction": [995371, 1193532, 1302245, 1437788, 1572285, 1682792],
    "trade_transport": [2153888, 2480380, 2785740, 2994536, 3176830, 3415552],
    "finance_realty": [2954130, 3122847, 3459277, 3814586, 4088072, 4494341],
    "public_other": [1601295, 1721699, 1836360, 1998561, 2175628, 2391455],
}

# (id, name, GVA rows, share of nominal GDP in 2025-26)
# Shares: Economic Survey 2025-26, Chapter 1, Table I.2b.
_SECTORS = [
    ("agriculture", "Agriculture & Allied", ["agriculture"], 15.2),
    ("industry", "Industry", ["mining", "manufacturing", "utilities", "construction"], 24.3),
    ("services", "Services", ["trade_transport", "finance_realty", "public_other"], 51.1),
    ("construction", "Construction", ["construction"], 7.8),
    ("manufacturing", "Manufacturing", ["manufacturing"], 12.8),
]


def build_sectors(survey_year: str) -> dict:
    """
    Build sectors.json: 2025-26 growth, five-year average growth (2021-22 to
    2025-26) and share of GDP, all from the official tables above.
    """
    sectors = []
    for sector_id, name, rows, share in _SECTORS:
        levels = [sum(year) for year in zip(*(_GVA[r] for r in rows))]
        growth = [(b / a - 1) * 100 for a, b in zip(levels, levels[1:])]
        sectors.append({
            "id": sector_id,
            "name": name,
            "currentGrowth": round(growth[-1], 1),
            "fiveYearAvg": round(sum(growth) / len(growth), 1),
            "gvaShare": share,
        })

    return {
        "year": survey_year,
        "sectors": sectors,
        "source": "MoSPI First Advance Estimates, January 2026 (2011-12 prices) + RBI Handbook of "
                  "Statistics, Table 3 + Economic Survey 2025-26, Table I.2b",
    }
