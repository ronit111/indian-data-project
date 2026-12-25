"""The hand-copied environment tables must agree with the totals printed beside them."""

from src.environment.sources.curated import (
    CEA_ENERGY_MIX,
    CGWB_GROUNDWATER_STATES,
    CGWB_NATIONAL,
    CWC_ALL_INDIA,
    CWC_RESERVOIR_STORAGE,
    FSI_FOREST_STATES,
)
from src.environment.transform.water import groundwater_class


def test_capacity_adds_up_to_the_printed_total_every_year():
    assert [int(y["year"]) for y in CEA_ENERGY_MIX] == list(range(2018, 2027))
    for y in CEA_ENERGY_MIX:
        assert abs(sum(v for k, v in y.items() if k not in ("year", "total")) - y["total"]) < 0.05, y["year"]


def test_groundwater_states_add_up_to_the_national_row():
    assert len(CGWB_GROUNDWATER_STATES) == 36
    for key in ("extractableBCM", "extractionBCM"):
        assert abs(sum(s[key] for s in CGWB_GROUNDWATER_STATES) - CGWB_NATIONAL[key]) < 0.1


def test_groundwater_stage_matches_the_volumes():
    for s in CGWB_GROUNDWATER_STATES:
        if s["extractableBCM"] > 1:
            assert abs(s["extractionBCM"] / s["extractableBCM"] * 100 - s["stagePct"]) < 0.7, s["name"]


def test_groundwater_classes_are_the_ones_the_report_lists():
    by_class: dict[str, set] = {}
    for s in CGWB_GROUNDWATER_STATES:
        by_class.setdefault(groundwater_class(s["stagePct"]), set()).add(s["id"])
    assert by_class["Over-Exploited"] == {"PB", "RJ", "HR"}
    assert by_class["Critical"] == {"DL"}
    assert by_class["Semi-Critical"] == {"TN", "PY"}


def test_reservoir_regions_add_up_to_all_india():
    assert sum(r["reservoirCount"] for r in CWC_RESERVOIR_STORAGE) == 178
    assert abs(sum(r["capacityBCM"] for r in CWC_RESERVOIR_STORAGE) - CWC_ALL_INDIA["capacityBCM"]) < 0.01
    for pct, total in (("storagePct", "storageBCM"), ("lastYearPct", "lastYearBCM"), ("normalPct", "normalBCM")):
        assert abs(sum(r[pct] / 100 * r["capacityBCM"] for r in CWC_RESERVOIR_STORAGE) - CWC_ALL_INDIA[total]) < 0.05


def test_forest_change_adds_up_to_the_national_change():
    # ISFR 2023: +156.41 km2. The six union territories not in the table hold the other 4 km2.
    assert abs(sum(s["changeKm2"] for s in FSI_FOREST_STATES) - 152.0) < 0.1
