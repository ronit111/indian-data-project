"""
The latest month of consumer price inflation, from the MoSPI data service.

All India, rural and urban combined, base 2024=100, change on a year earlier.
MoSPI publishes each month around the 12th of the next one and calls the newest
month provisional.
"""

import calendar
import logging
from datetime import date

from src.common.mospi_client import fetch

logger = logging.getLogger(__name__)

SOURCE = "MoSPI, Consumer Price Index (base 2024=100)"
SOURCE_URL = "https://esankhyiki.mospi.gov.in/"


def _month_number(label: str) -> int:
    """'November 2026' as a number that sorts by date."""
    name, year = label.split()
    return int(year) * 12 + list(calendar.month_name).index(name)


def _read(year: int, month: int) -> dict | None:
    rows = fetch("cpi_2024", {
        "base_year": "2024", "year": str(year), "month_code": str(month), "state_code": "1", "sector_code": "3",
    }, max_pages=1, limit=100)
    label = f"{calendar.month_name[month]} {year}"

    def pick(**want):
        found = [r for r in rows if all(r.get(k) == v for k, v in want.items())]
        return float(found[0]["inflation"]) if len(found) == 1 and found[0].get("inflation") else None

    common = {"month": calendar.month_name[month], "year": str(year), "state": "All India", "sector": "Combined"}
    headline = pick(division="CPI (General)", code=None, **common)
    food = pick(code="01.1", **common)
    if headline is None or food is None:
        return None
    return {"month": label, "value": headline, "food": food, "provisional": True,
            "source": SOURCE, "sourceUrl": SOURCE_URL}


def latest_month(known: list[dict], today: date | None = None) -> dict:
    """The newest month MoSPI has published, or the newest of `known` if it cannot be read."""
    newest = max(known, key=lambda k: _month_number(k["month"]))
    today = today or date.today()
    for back in range(1, 4):
        year, month = divmod(today.year * 12 + today.month - 1 - back, 12)
        found = _read(year, month + 1)
        if found:
            if _month_number(found["month"]) >= _month_number(newest["month"]):
                return found
            break
    logger.warning(f"  MoSPI has nothing newer; keeping {newest['month']}")
    return newest
