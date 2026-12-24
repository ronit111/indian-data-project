"""
Build infrastructure.json from WHO national series and the ministry's state tables.
"""

import logging

logger = logging.getLogger(__name__)


def build_infrastructure(series: dict, states: list[dict], year: str, as_on: str) -> dict:
    logger.info(f"  Infrastructure: {len(series['physicians'])} doctor points, {len(states)} states")
    return {
        "year": year,
        "physiciansTimeSeries": series["physicians"],
        "nursesTimeSeries": series["nurses"],
        "stateInfrastructure": states,
        "stateAsOn": as_on,
        "source": "World Health Organization + Health Dynamics of India 2024-25 (health ministry)",
    }
