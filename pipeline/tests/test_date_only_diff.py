"""Tests for the run-date-only diff check used before the auto-commit."""

from src.common.date_only_diff import strip_run_dates


SUMMARY = {"totalExpenditure": 5065345, "lastUpdated": "2026-06-02"}

PROVENANCE = {
    "generated": "2026-07-03",
    "figures": {
        "summary.totalExpenditure": {
            "value": 5065345,
            "chain": [
                {"kind": "document", "name": "AFS", "published": "2025-02-01"},
                {"kind": "curation", "published": "2026-06-02"},
                {"kind": "check", "status": "pass"},
            ],
        }
    },
}


def _with(obj, **changes):
    import copy
    out = copy.deepcopy(obj)
    out.update(changes)
    return out


def test_date_stamp_only_change_is_ignored():
    assert strip_run_dates(SUMMARY) == strip_run_dates(_with(SUMMARY, lastUpdated="2026-12-23"))


def test_figure_change_is_detected():
    assert strip_run_dates(SUMMARY) != strip_run_dates(_with(SUMMARY, totalExpenditure=5065346))


def test_provenance_run_dates_are_ignored():
    import copy
    new = copy.deepcopy(PROVENANCE)
    new["generated"] = "2026-12-23"
    new["figures"]["summary.totalExpenditure"]["chain"][1]["published"] = "2026-12-23"
    assert strip_run_dates(PROVENANCE) == strip_run_dates(new)


def test_official_document_date_change_is_detected():
    import copy
    new = copy.deepcopy(PROVENANCE)
    new["figures"]["summary.totalExpenditure"]["chain"][0]["published"] = "2026-02-01"
    assert strip_run_dates(PROVENANCE) != strip_run_dates(new)


def test_nested_last_updated_is_kept():
    old = {"series": [{"lastUpdated": "2026-01-01", "v": 1}]}
    new = {"series": [{"lastUpdated": "2026-02-01", "v": 1}]}
    assert strip_run_dates(old) != strip_run_dates(new)
