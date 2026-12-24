"""
Build the forex.json schema.

- Total reserves including gold (US$): RBI end-March series, src/common/rbi_reserves.py
- Exchange rate (INR/USD), financial-year average: RBI, src/common/rbi_exchange.py
- Exchange rate, calendar-year average: World Bank PA.NUS.FCRF. Kept only to
  convert World Bank calendar-year dollar figures (health spending per person).
"""

import logging

from src.common.rbi_exchange import EXCHANGE_SOURCE, exchange_series
from src.common.rbi_reserves import RESERVES_SOURCE, reserves_series

logger = logging.getLogger(__name__)


def build_forex(
    wb_exchange_rate: list[dict],
    survey_year: str,
) -> dict:
    """
    Build forex.json.

    Reserves are RBI end-March stocks in US$ billion.
    Exchange rate is INR per 1 USD.
    """
    reserves = reserves_series()

    exchange = exchange_series()
    exchange_calendar = [
        {"year": p["year"], "value": round(p["value"], 2)} for p in wb_exchange_rate
    ]

    logger.info(f"  reservesUSD: {len(reserves)} data points")
    logger.info(f"  exchangeRate: {len(exchange)} data points")

    return {
        "year": survey_year,
        "reservesUSD": {
            "series": reserves,
            "unit": "US$ billion",
            "source": RESERVES_SOURCE,
        },
        "exchangeRate": {
            "series": exchange,
            "unit": "INR per USD",
            "source": EXCHANGE_SOURCE,
        },
        "exchangeRateCalendar": {
            "series": exchange_calendar,
            "unit": "INR per USD",
            "source": "World Bank PA.NUS.FCRF",
        },
    }
