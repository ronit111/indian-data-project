"""
MOSPI PLFS (Periodic Labour Force Survey) API wrapper.

Fetches employment indicators from api.mospi.gov.in/api/plfs/getData.

PLFS indicator codes:
  1 = LFPR (Labour Force Participation Rate)
  2 = WPR (Worker Population Ratio)
  3 = UR (Unemployment Rate)
  4 = Percentage distribution of workers (by sector/status)
  5 = Regular wage employees with employment conditions
  6 = Average wage/salary earnings
  7 = Average casual labour wage
  8 = Average self-employment earnings

Key filter codes:
  frequency_code: 1=Annually, 2=Quarterly
  gender_code: 1=male, 2=female, 3=person (total)
  sector_code: 1=rural, 2=urban, 3=rural+urban
  age_code: 1=15+, 2=15-29, 3=15-59, 4=all
  broad_status_employment_code (indicator 4): 3=all self-employed
  year: "PLFS 2025", with the prefix
  weekly_status_code: 1=PS+SS (Usual Status), 2=CWS

These codes changed during 2026: the old ones return "No Data Found", or a
different age group. A breakdown field that does not apply is null or "all".

Source: MOSPI eSankhyiki PLFS API
"""

import logging
from typing import Any

from src.common.mospi_client import fetch
from src.employment.sources.curated import NATIONAL_TOTALS, PLFS_STATE_DATA

logger = logging.getLogger(__name__)

# State name → RTO code mapping for consistency with our pipeline
_STATE_TO_RTO: dict[str, str] = {
    "Andhra Pradesh": "AP",
    "Arunachal Pradesh": "AR",
    "Assam": "AS",
    "Bihar": "BR",
    "Chhattisgarh": "CG",
    "Delhi": "DL",
    "Goa": "GA",
    "Gujarat": "GJ",
    "Haryana": "HR",
    "Himachal Pradesh": "HP",
    "Jharkhand": "JH",
    "Karnataka": "KA",
    "Kerala": "KL",
    "Madhya Pradesh": "MP",
    "Maharashtra": "MH",
    "Manipur": "MN",
    "Meghalaya": "ML",
    "Mizoram": "MZ",
    "Nagaland": "NL",
    "Odisha": "OD",
    "Punjab": "PB",
    "Rajasthan": "RJ",
    "Sikkim": "SK",
    "Tamil Nadu": "TN",
    "Telangana": "TS",
    "Tripura": "TR",
    "Uttar Pradesh": "UP",
    "Uttarakhand": "UK",
    "West Bengal": "WB",
    "Jammu & Kashmir": "JK",
}


# metric -> (indicator, gender, extra filters), all usual status, rural + urban
_AGE_15_PLUS = {"age_code": "1"}
_AGE_YOUTH = {"age_code": "2"}
_SELF_EMPLOYED = {"broad_status_employment_code": "3"}

_STATE_METRICS = {
    "lfpr": ("1", "3", _AGE_15_PLUS),
    "lfprMale": ("1", "1", _AGE_15_PLUS),
    "lfprFemale": ("1", "2", _AGE_15_PLUS),
    "unemploymentRate": ("3", "3", _AGE_15_PLUS),
    "wpr": ("2", "3", _AGE_15_PLUS),
    "selfEmployed": ("4", "3", _SELF_EMPLOYED),
}

_NATIONAL_METRICS = {
    "unemploymentRate": ("3", "3", _AGE_15_PLUS),
    "lfpr": ("1", "3", _AGE_15_PLUS),
    "youthUnemployment": ("3", "3", _AGE_YOUTH),
    "femaleLfpr": ("1", "2", _AGE_15_PLUS),
    "selfEmployedPct": ("4", "3", _SELF_EMPLOYED),
}

# Fields that split a figure into groups; the total has null or "all" in each
_BREAKDOWNS = (
    "religion", "socialGroup", "General_Education", "industry", "industry_section",
    "broad_industry_work", "employee_contract", "enterprise_size", "enterprise_type",
    "nco_division", "nic_division",
)
_AGE_LABEL = {"1": "15 years and above", "2": "15-29 years"}


def _fetch_metric(spec: tuple, year: str) -> dict[str, float]:
    """{state name: value} for one metric; empty if any state is missing or ambiguous."""
    indicator, gender, extra = spec
    records = fetch("plfs", {
        "indicator_code": indicator,
        "frequency_code": "1",
        "gender_code": gender,
        "sector_code": "3",
        "weekly_status_code": "1",
        "year": f"PLFS {year}",
        **extra,
    }, max_pages=10)

    values: dict[str, float] = {}
    for r in records or []:
        if any(str(r.get(f) or "all").lower() != "all" for f in _BREAKDOWNS):
            continue
        # The filters are only codes: confirm the record is what was asked for
        if "age_code" in extra and r.get("AgeGroup") != _AGE_LABEL[extra["age_code"]]:
            return {}
        if "broad_status_employment_code" in extra and "all self employed" not in str(r.get("broad_status_employment")):
            return {}
        try:
            value = float(r["value"])
        except (KeyError, TypeError, ValueError):
            continue
        state = r.get("state", "")
        if values.setdefault(state, value) != value:
            logger.error(f"  PLFS: two totals for {state}, indicator {indicator}")
            return {}
    return values


def fetch_state_employment(year: str) -> list[dict[str, Any]] | None:
    """
    The 30 states of PLFS_STATE_DATA, in the same shape, from the live service.
    None (use the curated table) unless every figure for every state is there:
    a partial answer must never publish a zero.
    """
    tables = {}
    for metric, spec in _STATE_METRICS.items():
        tables[metric] = _fetch_metric(spec, year)
        if any(state not in tables[metric] for state in _STATE_TO_RTO):
            logger.warning(f"PLFS API has no complete {metric} table, will use curated fallback")
            return None

    result = [
        {"id": code, "name": state, **{m: tables[m][state] for m in _STATE_METRICS}}
        for state, code in _STATE_TO_RTO.items()
    ]
    # Same order as the curated table, so a run that changes nothing writes nothing new
    order = [s["id"] for s in PLFS_STATE_DATA]
    result.sort(key=lambda s: order.index(s["id"]))
    logger.info(f"  PLFS state data: {len(result)} states for {year}")
    return result


def fetch_national_totals(year: str) -> dict[str, Any] | None:
    """National headline figures in the shape of NATIONAL_TOTALS, or None if any is missing."""
    totals: dict[str, Any] = {}
    for metric, spec in _NATIONAL_METRICS.items():
        value = _fetch_metric(spec, year).get("All India")
        if value is None:
            logger.warning(f"PLFS API has no national {metric}, will use curated fallback")
            return None
        totals[metric] = value
    # Crore; the service does not give head counts, so the curated figure is the only source
    totals["workforceTotal"] = NATIONAL_TOTALS["workforceTotal"]
    logger.info(f"  PLFS national totals: {len(totals)} metrics for {year}")
    return totals
