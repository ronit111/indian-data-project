"""
Transform sectoral GVA data into the SectorsData schema.

All figures are official and on the 2022-23 base, like the GDP growth series.
"""

_AGRICULTURE = "Agriculture, Livestock, Forestry and Fishing"
_MINING = "Mining and Quarrying"
_MANUFACTURING = "Manufacturing"
_UTILITIES = "Electricity, Gas, Water Supply & Other Utility Services"
_CONSTRUCTION = "Construction"
_TRADE = "Trade, Hotels, Transport, Communication & Services Related to Broadcasting"
_FINANCE = "Financial, Real Estate & Professional Services"
_PUBLIC = "Public Administration, Defence & Other Services"

# (id, name, MoSPI industries)
_SECTORS = [
    ("agriculture", "Agriculture & Allied", [_AGRICULTURE]),
    ("industry", "Industry", [_MINING, _MANUFACTURING, _UTILITIES, _CONSTRUCTION]),
    ("services", "Services", [_TRADE, _FINANCE, _PUBLIC]),
    ("construction", "Construction", [_CONSTRUCTION]),
    ("manufacturing", "Manufacturing", [_MANUFACTURING]),
]


def build_sectors(
    real: dict[str, dict[str, float]],
    nominal: dict[str, float],
    nominal_gdp: float,
    survey_year: str,
    source: str,
) -> dict:
    """
    Build sectors.json: growth in survey_year, average growth over every year the
    2022-23 base covers, and share of nominal GDP.
    """
    sectors = []
    for sector_id, name, industries in _SECTORS:
        years = sorted(real[industries[0]])
        levels = [sum(real[i][y] for i in industries) for y in years]
        growth = [(b / a - 1) * 100 for a, b in zip(levels, levels[1:])]
        sectors.append({
            "id": sector_id,
            "name": name,
            "currentGrowth": round(growth[-1], 1),
            "averageGrowth": round(sum(growth) / len(growth), 1),
            "gvaShare": round(sum(nominal[i] for i in industries) / nominal_gdp * 100, 1),
        })

    return {
        "year": survey_year,
        "averageFrom": years[1],
        "averageTo": years[-1],
        "sectors": sectors,
        "source": source,
    }
