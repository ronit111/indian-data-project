"""
Build gdp-growth.json from MoSPI real GDP growth.

`series` is on the 2022-23 base, the same base as nominal GDP and the sector figures.
`earlierSeries` is the 2011-12 base history for the years before that. MoSPI has not
published a back series on the new base, so the two stay separate: a step between them
is partly a change of method, not a change in the economy.
"""


def build_gdp_growth(
    growth: list[dict],
    old_base_growth: list[dict],
    survey_year: str,
    source: str,
) -> dict:
    first_new = min(p["year"] for p in growth)
    return {
        "year": survey_year,
        "indicator": "Real GDP Growth Rate",
        "unit": "percent",
        "baseYear": "2022-23",
        "series": growth,
        "earlierSeries": {
            "baseYear": "2011-12",
            "series": [p for p in old_base_growth if p["year"] < first_new],
            "source": "MoSPI NAS API (api.mospi.gov.in/api/nas/getNASData), 2011-12 base",
        },
        "source": source,
    }
