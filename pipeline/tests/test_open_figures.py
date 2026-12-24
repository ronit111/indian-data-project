"""Checks for figures that were once shown on two bases or without a source."""

from src.common.rbi_money import M3_GROWTH
from src.crime.sources.curated import JUSTICE_PIPELINE, NATIONAL_CRIME_TREND
from src.economy.sources import mospi_nas as nas
from src.rbi.transform import monetary_policy as mp


def published_growth():
    levels = {y: {"constant_price": k} for y, (_, k) in nas._GDP_PUBLISHED.items()}
    return {p["year"]: p["value"] for p in nas.gdp_growth(levels)}


def test_published_gdp_levels_give_the_growth_mospi_prints():
    # MoSPI press note, 31 August 2026, 2022-23 base
    assert published_growth() == {"2023-24": 7.3, "2024-25": 7.2, "2025-26": 7.8}


def test_old_base_growth_never_reaches_the_new_series():
    assert not set(published_growth()) & set(nas._OLD_BASE_GROWTH)


def test_convictions_and_registrations_are_the_same_kind_and_year():
    latest = NATIONAL_CRIME_TREND[-1]
    assert latest["year"] == JUSTICE_PIPELINE["year"]
    assert round(JUSTICE_PIPELINE["convicted"] / latest["ipc"] * 100) == 24


def test_m3_does_not_use_the_handbook_figure_with_the_moved_date():
    assert M3_GROWTH["2025-26"] == 10.7


def test_mpc_review_date_covers_every_decision():
    assert mp.MPC_MEETING_SCHEDULE == sorted(mp.MPC_MEETING_SCHEDULE)
    assert max(d["date"] for d in mp.REPO_RATE_DECISIONS) <= mp.LAST_MEETING_REVIEWED
    assert mp.LAST_MEETING_REVIEWED in mp.MPC_MEETING_SCHEDULE
