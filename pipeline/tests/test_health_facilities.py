"""State health tables must add up to the all-India totals printed in the report."""

from src.healthcare.sources import health_dynamics as hd
from src.healthcare.sources.who import to_series


def column_sums(table):
    return [sum(col) for col in zip(*table.values())]


def test_columns_add_up_to_printed_totals():
    assert column_sums(hd.FACILITIES) == hd.FACILITIES_PRINTED
    assert column_sums(hd.BEDS) == hd.BEDS_PRINTED
    assert column_sums(hd.DOCTORS) == hd.DOCTORS_PRINTED


def test_every_state_and_union_territory_is_present():
    for table in (hd.FACILITIES, hd.BEDS, hd.DOCTORS):
        assert set(table) == set(hd.NAMES) and len(table) == 36


def test_known_rows():
    rows = {r["id"]: r for r in hd.state_infrastructure()}
    assert rows["BR"]["bedsPerLakh"] == 31 and rows["TN"]["bedsPerLakh"] == 166
    assert rows["KL"]["phcs"] == 781 + 170
    assert rows["DL"]["govtDoctorsPerLakh"] is None
    assert hd.national_beds_per_1000() == 0.75


def test_who_counts_become_per_thousand():
    rows = [{"TimeDim": 2024, "NumericValue": 9.55}, {"TimeDim": 1999, "NumericValue": 5},
            {"TimeDim": 2023, "NumericValue": None}]
    assert to_series(rows, 10) == [{"year": "2024", "value": 0.955}]
