"""The PLFS reader must return whole tables or nothing."""

from src.employment.sources import mospi_plfs
from src.employment.sources.curated import NATIONAL_TOTALS, PLFS_STATE_DATA

STATES = {s["name"]: s for s in PLFS_STATE_DATA}


def _service(params, drop=None):
    """Answers like api.mospi.gov.in did in December 2026, breakdown rows included."""
    age = {"1": "15 years and above", "2": "15-29 years"}.get(params.get("age_code"))
    metric = {
        ("1", "3"): "lfpr", ("1", "1"): "lfprMale", ("1", "2"): "lfprFemale",
        ("2", "3"): "wpr", ("3", "3"): "unemploymentRate", ("4", "3"): "selfEmployed",
    }[(params["indicator_code"], params["gender_code"])]
    base = {"AgeGroup": age, "religion": None}
    if metric == "selfEmployed":
        base = {"broad_status_employment": "3.all self employed", "industry": None}
    rows = [{**base, "state": "All India", "value": "50.0", "religion": "all"},
            {**base, "state": "All India", "value": "99.0", "religion": "Islam"}]
    rows += [{**base, "state": n, "value": str(s[metric])} for n, s in STATES.items() if n != drop]
    return rows


def test_reads_every_state_and_skips_breakdowns(monkeypatch):
    seen = []
    monkeypatch.setattr(mospi_plfs, "fetch", lambda _e, p, max_pages: seen.append(p) or _service(p))
    got = {s["id"]: s for s in mospi_plfs.fetch_state_employment("2025")}
    assert got == {s["id"]: {k: s[k] for k in got[s["id"]]} for s in PLFS_STATE_DATA}
    assert all(p["year"] == "PLFS 2025" for p in seen)
    national = mospi_plfs.fetch_national_totals("2025")
    assert set(national) == set(NATIONAL_TOTALS)
    assert national["lfpr"] == 50.0


def test_a_missing_state_means_no_table(monkeypatch):
    monkeypatch.setattr(mospi_plfs, "fetch", lambda _e, p, max_pages: _service(p, drop="Kerala"))
    assert mospi_plfs.fetch_state_employment("2025") is None


def test_no_answer_means_fallback(monkeypatch):
    monkeypatch.setattr(mospi_plfs, "fetch", lambda _e, p, max_pages: [])
    assert mospi_plfs.fetch_state_employment("2025") is None
    assert mospi_plfs.fetch_national_totals("2025") is None
