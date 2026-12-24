"""
Build the forex.json schema.

- Total reserves including gold (US$): RBI end-March series, src/common/rbi_reserves.py
- Official exchange rate (INR/USD): World Bank PA.NUS.FCRF
"""

import logging

from src.common.rbi_reserves import RESERVES_SOURCE, reserves_series

logger = logging.getLogger(__name__)


def calendar_to_fiscal(cal_year: str) -> str:
    """Convert calendar year to Indian fiscal year string: '2020' -> '2020-21'."""
    y = int(cal_year)
    return f"{y}-{str(y + 1)[-2:]}"


def build_forex(
    wb_exchange_rate: list[dict],
    survey_year: str,
) -> dict:
    """
    Build forex.json.

    Reserves are RBI end-March stocks in US$ billion.
    Exchange rate is INR per 1 USD (annual average).
    """
    reserves = reserves_series()

    exchange_series = [
        {
            "year": calendar_to_fiscal(p["year"]),
            "value": round(p["value"], 2),
        }
        for p in wb_exchange_rate
    ]

    logger.info(f"  reservesUSD: {len(reserves)} data points")
    logger.info(f"  exchangeRate: {len(exchange_series)} data points")

    return {
        "year": survey_year,
        "reservesUSD": {
            "series": reserves,
            "unit": "US$ billion",
            "source": RESERVES_SOURCE,
        },
        "exchangeRate": {
            "series": exchange_series,
            "unit": "INR per USD",
            "source": "World Bank PA.NUS.FCRF",
        },
    }
