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


def test_crime_totals_add_up():
    from src.crime.sources import curated as c

    assert all(t["ipc"] + t["sll"] == t["total"] for t in c.NATIONAL_CRIME_TREND)
    assert sum(x["cases"] for x in c.IPC_CRIME_COMPOSITION) == c.NATIONAL_CRIME_TREND[-1]["ipc"]
    assert sum(x["cases"] for x in c.WOMEN_CRIME_TYPES) == c.WOMEN_CRIME_TREND[-1]["total"]
    assert sum(x["cases"] for x in c.CYBERCRIME_TYPES) == c.CYBERCRIME_TREND[-1]["cases"]
    j = c.JUSTICE_PIPELINE
    assert j["convicted"] + j["acquitted"] + j["discharged"] == j["casesTrialCompleted"]
    assert sum(c.PENDING_TRIALS_BY_AGE.values()) == j["pendingTrial"]


def test_every_crime_series_ends_in_the_same_year():
    from src.crime.sources import curated as c

    series = (c.NATIONAL_CRIME_TREND, c.WOMEN_CRIME_TREND, c.ROAD_ACCIDENT_TREND, c.CYBERCRIME_TREND)
    assert {t[-1]["year"] for t in series} == {c.JUSTICE_PIPELINE["year"]}


def test_m3_does_not_use_the_handbook_figure_with_the_moved_date():
    assert M3_GROWTH["2025-26"] == 10.7


def test_mpc_review_date_covers_every_decision():
    assert mp.MPC_MEETING_SCHEDULE == sorted(mp.MPC_MEETING_SCHEDULE)
    assert max(d["date"] for d in mp.REPO_RATE_DECISIONS) <= mp.LAST_MEETING_REVIEWED
    assert mp.LAST_MEETING_REVIEWED in mp.MPC_MEETING_SCHEDULE


def test_partial_financial_year_gets_no_category_average():
    """2025-26 has only April to December on the old CPI base."""
    from src.economy.sources.mospi import TARGET_GROUPS, _compute_fy_averages

    key = next(iter(TARGET_GROUPS))
    months = [f"2025-{m:02d}" for m in range(4, 13)]
    partial = {m: {key: {"inflation": -0.8}} for m in months}
    assert key not in _compute_fy_averages(partial)
    full = partial | {f"2026-{m:02d}": {key: {"inflation": -0.8}} for m in (1, 2, 3)}
    assert _compute_fy_averages(full)[key] == -0.8


def test_exchange_rate_is_a_financial_year_average():
    from src.rbi.transform.forex import build_forex

    forex = build_forex([{"year": "2025", "value": 87.16}], "2025-26")
    assert forex["exchangeRate"]["series"][-1] == {"year": "2025-26", "value": 88.31}
    assert forex["exchangeRateCalendar"]["series"] == [{"year": "2025", "value": 87.16}]


def test_cyber_complaints_and_firs_are_one_set():
    from src.crime.sources.curated import I4C_CONTEXT

    assert I4C_CONTEXT["period"] == "2021–2025"
    assert 0.029 < I4C_CONTEXT["firs"] / I4C_CONTEXT["complaints"] < 0.030


def test_dnh_and_dd_sum_to_the_merged_projection():
    from src.census.sources.curated import NPC_2026_PROJECTIONS

    pop = {s["id"]: s["population"] for s in NPC_2026_PROJECTIONS}
    assert (pop["DN"], pop["DD"], pop["DN"] + pop["DD"]) == (859000, 734000, 1593000)


def test_month_with_a_rate_but_no_index_counts(monkeypatch):
    """MoSPI gives housing a rate but no index for April to September 2019."""
    from src.economy.sources import mospi

    row = {"group": "Housing", "subgroup": "Housing-Overall", "state": "All India", "index": None, "inflation": "4.76"}
    monkeypatch.setattr(mospi, "fetch_single_page", lambda *a, page, **k: ([row] if page == 1 else [], {}))
    month = mospi._fetch_month(2019, 4)
    assert month[("Housing", "Housing-Overall")]["inflation"] == 4.76


def test_state_populations_add_up_to_the_official_total():
    """Table 14 prints India at 1,381,005 thousand on 1 October 2022."""
    from src.states.sources.population import _THOUSANDS, population_lakh

    assert len(_THOUSANDS) == 36
    assert abs(sum(population_lakh(s, "2022-23") for s in _THOUSANDS) - 13810.05) < 0.5


def test_a_wrong_state_population_stops_the_states_pipeline():
    import pytest
    from src.states.transform.gsdp import add_population

    row = {"id": "BR", "name": "Bihar", "gsdp": 763164.72, "perCapitaNsdp": 54637}
    assert add_population([row], "2022-23")[0]["population"] == 1259.91
    with pytest.raises(ValueError):
        add_population([{**row, "id": "UP"}], "2022-23")
