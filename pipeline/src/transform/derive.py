"""
Derived metrics: % of total, YoY change, per-capita, human context strings.
"""


def percent_of_total(amount: float, total: float) -> float:
    """Compute percentage of total, rounded to 1 decimal."""
    if total == 0:
        return 0.0
    return round(amount / total * 100, 1)


def yoy_change(current: float, previous: float | None) -> float | None:
    """Compute year-over-year percentage change."""
    if previous is None or previous == 0:
        return None
    return round((current - previous) / previous * 100, 1)


def per_capita(amount_crore: float, population: int) -> float:
    """Convert Rs crore to per-capita Rs."""
    if population <= 0:
        return 0.0
    return round(amount_crore * 1e7 / population, 0)


def per_capita_daily(amount_crore: float, population: int) -> float:
    """Convert Rs crore to per-capita-per-day Rs."""
    if population <= 0:
        return 0.0
    return round(amount_crore * 1e7 / population / 365, 2)


# Descriptions only. Any number shown next to them is computed from the
# budget figure itself, so nothing here can go stale or lack a source.
MINISTRY_CONTEXT = {
    "interest-payments": "interest on past debt",
    "defence": "the armed forces, equipment and defence pensions",
    "rural-development": "rural jobs, housing and roads",
    "agriculture": "farmer income support, crop insurance and research",
    "education": "schools and higher education",
    "health": "public healthcare and medical research",
    "railways": "building and upgrading the railways",
    "home-affairs": "police, border security and Union Territories",
    "road-transport": "national highways",
    "transfers-to-states": "grants and loans to states, on top of their share of taxes",
    "subsidies": "food, fertiliser and cooking gas subsidies",
}

SCHEME_CONTEXT = {
    "vbgramg": "Statutory guarantee of 125 days of wage employment a year for rural households",
    "mgnrega": "Guaranteed wage employment for rural households",
    "pm-kisan": "Income support paid directly to farmer families",
    "pmay-g": "Help for rural families to build a permanent house",
    "samagra-shiksha": "One programme for school education, from pre-primary to class 12",
    "nhm": "Funds primary and public healthcare run by the states",
    "pmgsy": "All-weather roads to unconnected villages",
    "crop-insurance": "Subsidised crop insurance for farmers",
    "mid-day-meal": "Hot cooked meals for children in government schools",
    "ayushman-bharat": "Health insurance cover for hospital treatment",
    "food-subsidy": "Free foodgrain under the National Food Security Act",
}


def human_context(ministry_id: str, amount: float, population: int) -> str:
    """Per-person, per-day cost of a ministry, with what the money is for."""
    daily = per_capita_daily(amount, population)
    return f"Rs {daily:.2f} per person per day for {MINISTRY_CONTEXT[ministry_id]}"
