"""
World Bank API client for fetching India healthcare indicators.
Immunization and disease only. Beds, staff and spending come from WHO (who.py);
mortality and life expectancy are in the Census domain.
"""

import sys
from pathlib import Path

# Ensure pipeline root is importable
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent.parent))

from src.common.world_bank import fetch_indicator as _fetch_indicator, fetch_multiple as _fetch_multiple

INDICATORS = {
    "imm_dpt": "SH.IMM.IDPT",
    "imm_measles": "SH.IMM.MEAS",
    "tb_incidence": "SH.TBS.INCD",
    "hiv_prev": "SH.DYN.AIDS.ZS",
    "births_attended": "SH.STA.BRTC.ZS",
}


def fetch_indicator(code: str, start_year: int = 2000, end_year: int = 2025):
    return _fetch_indicator(code, start_year, end_year, precision=2)


def fetch_multiple(
    indicator_keys: list[str] | None = None,
    start_year: int = 2000,
    end_year: int = 2025,
):
    keys = indicator_keys or list(INDICATORS.keys())
    return _fetch_multiple(INDICATORS, keys, start_year, end_year, precision=2)
