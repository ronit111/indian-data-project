"""The election and state tables must add up and agree with each other."""

from src.elections.sources import curated as e
from src.states.sources.curated import STATE_GSDP_DATA
from src.states.sources.per_capita import PER_CAPITA_NSDP, PER_CAPITA_YEAR
from src.states.transform.gsdp import add_population, latest_per_capita


def _table(first_key: str, second_key: str) -> list[dict]:
    """Find the curated table whose rows carry both keys."""
    for value in vars(e).values():
        if isinstance(value, list) and value and isinstance(value[0], dict):
            if first_key in value[0] and second_key in value[0]:
                return value
    raise AssertionError(f"no table with {first_key} and {second_key}")


def test_seats_add_up_each_year():
    for row in _table("totalSeats", "INC"):
        parts = sum(v for k, v in row.items() if k not in ("year", "totalSeats"))
        assert parts == row["totalSeats"], row["year"]


def test_women_table_uses_the_same_house_size():
    seats = {r["year"]: r["totalSeats"] for r in _table("totalSeats", "INC")}
    for row in _table("womenMPs", "totalSeats"):
        assert row["totalSeats"] == seats[row["year"]], row["year"]
        assert abs(row["womenMPs"] / row["totalSeats"] * 100 - row["pct"]) < 0.06, row["year"]


def test_2024_parties_add_up():
    parties = _table("voteShare", "seats")
    assert sum(p["seats"] for p in parties) == 543
    assert abs(sum(p["voteShare"] for p in parties) - 100) < 0.05


def test_state_turnout_covers_all_36_and_is_sorted():
    rows = e.STATE_TURNOUT_2024
    assert len({r["id"] for r in rows}) == 36
    assert [r["turnout"] for r in rows] == sorted((r["turnout"] for r in rows), reverse=True)
    assert {r["id"] for r in rows} == {s["id"] for s in STATE_GSDP_DATA}


def test_income_per_person_uses_one_year_for_every_state():
    assert len(PER_CAPITA_NSDP) == 31
    rows, year = latest_per_capita(add_population(STATE_GSDP_DATA, "2022-23"), "2022-23")
    assert year == PER_CAPITA_YEAR
    assert sum(r["perCapitaNsdp"] > 0 for r in rows) == 31
