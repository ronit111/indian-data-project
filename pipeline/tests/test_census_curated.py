"""Census 2011 rows must be the final counts, on one set of borders."""

from src.census.sources.curated import CENSUS_2011_LITERACY, CENSUS_2011_STATES

INDIA_2011 = 1_210_854_977  # Primary Census Abstract, final


def test_states_add_up_to_india():
    assert len(CENSUS_2011_STATES) == 36
    assert sum(s["population"] for s in CENSUS_2011_STATES) == INDIA_2011


def test_urban_share_adds_up_to_india():
    urban = sum(s["population"] * s["urbanPercent"] / 100 for s in CENSUS_2011_STATES)
    assert abs(urban / INDIA_2011 * 100 - 31.14) < 0.01
    for s in CENSUS_2011_STATES:
        assert abs(s["urbanPercent"] + s["ruralPercent"] - 100) < 0.011, s["name"]


def test_literacy_sits_between_women_and_men():
    for s in CENSUS_2011_STATES:
        assert s["literacyFemale"] < s["literacyTotal"] < s["literacyMale"], s["name"]
    assert CENSUS_2011_LITERACY == {"total": 72.98, "male": 80.88, "female": 64.63}
