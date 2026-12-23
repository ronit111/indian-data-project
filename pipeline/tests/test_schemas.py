"""
Validate pipeline output JSON files against Pydantic models.
Run after the pipeline has produced output files.
"""

import json
from pathlib import Path

import pytest

# Add pipeline src to path
import sys
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.extract.curated import BUDGET_YEARS, LATEST_BUDGET_YEAR, load_budget
from src.validate.schemas import (
    BudgetSummary,
    ExpenditureData,
    ExpenditureSharesData,
    ReceiptsData,
    SankeyData,
    SchemesData,
    StatewiseData,
    TreemapData,
    YearIndex,
)

DATA_DIR = Path(__file__).parent.parent.parent / "public" / "data"
TAX_DIR = DATA_DIR / "tax-calculator"


@pytest.fixture(params=BUDGET_YEARS)
def budget_dir(request) -> Path:
    return DATA_DIR / "budget" / request.param


def load_json(path: Path) -> dict:
    with open(path) as f:
        return json.load(f)


class TestBudgetSummary:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "summary.json")
        summary = BudgetSummary(**data)
        assert summary.year == budget_dir.name
        assert summary.totalExpenditure > 0
        assert summary.population == load_budget(budget_dir.name)["summary"]["population"]

    def test_per_capita_reasonable(self, budget_dir):
        data = load_json(budget_dir / "summary.json")
        summary = BudgetSummary(**data)
        # Per capita should be in the tens of thousands
        assert 10_000 < summary.perCapitaExpenditure < 100_000
        assert 10 < summary.perCapitaDailyExpenditure < 500


class TestReceipts:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "receipts.json")
        receipts = ReceiptsData(**data)
        assert len(receipts.categories) > 0

    def test_percentages_sum(self, budget_dir):
        data = load_json(budget_dir / "receipts.json")
        total_pct = sum(c["percentOfTotal"] for c in data["categories"])
        assert abs(total_pct - 100) < 1


class TestExpenditure:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "expenditure.json")
        exp = ExpenditureData(**data)
        assert len(exp.ministries) > 0

    def test_no_negative_amounts(self, budget_dir):
        data = load_json(budget_dir / "expenditure.json")
        for m in data["ministries"]:
            assert m["budgetEstimate"] >= 0
            assert m["perCapita"] >= 0

    def test_ministries_sum_reasonable(self, budget_dir):
        data = load_json(budget_dir / "expenditure.json")
        total = data["total"]
        ministry_sum = sum(m["budgetEstimate"] for m in data["ministries"])
        # Named ministries should cover at least three quarters of the total
        assert ministry_sum / total > 0.75


class TestSankey:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "sankey.json")
        sankey = SankeyData(**data)
        assert len(sankey.nodes) > 0
        assert len(sankey.links) > 0

    def test_has_center_node(self, budget_dir):
        data = load_json(budget_dir / "sankey.json")
        center_nodes = [n for n in data["nodes"] if n["group"] == "center"]
        assert len(center_nodes) == 1

    def test_links_reference_valid_nodes(self, budget_dir):
        data = load_json(budget_dir / "sankey.json")
        node_ids = {n["id"] for n in data["nodes"]}
        for link in data["links"]:
            assert link["source"] in node_ids
            assert link["target"] in node_ids


class TestTreemap:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "treemap.json")
        treemap = TreemapData(**data)
        assert treemap.root.id == "root"
        assert len(treemap.root.children) > 0


class TestStatewise:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "statewise.json")
        sw = StatewiseData(**data)
        assert len(sw.states) > 0

    def test_transfers_sum(self, budget_dir):
        data = load_json(budget_dir / "statewise.json")
        state_sum = sum(s["transfer"] for s in data["states"])
        assert abs(state_sum - data["totalTransfers"]) / data["totalTransfers"] < 0.02


class TestSchemes:
    def test_validates(self, budget_dir):
        data = load_json(budget_dir / "schemes.json")
        schemes = SchemesData(**data)
        assert len(schemes.schemes) > 0

    def test_all_have_human_context(self, budget_dir):
        data = load_json(budget_dir / "schemes.json")
        for s in data["schemes"]:
            assert len(s["humanContext"]) > 10


class TestTaxSlabs:
    def test_file_exists(self):
        assert (TAX_DIR / "slabs.json").exists()

    def test_has_both_regimes(self):
        data = load_json(TAX_DIR / "slabs.json")
        assert "new" in data["regimes"]
        assert "old" in data["regimes"]

    def test_new_regime_slabs(self):
        data = load_json(TAX_DIR / "slabs.json")
        slabs = data["regimes"]["new"]["slabs"]
        assert len(slabs) == 7
        assert slabs[0]["rate"] == 0
        assert slabs[-1]["to"] is None


    def test_rates_are_for_the_latest_budget(self):
        assert load_json(TAX_DIR / "slabs.json")["financialYear"] == LATEST_BUDGET_YEAR

    def test_new_regime_surcharge_is_capped_at_25(self):
        data = load_json(TAX_DIR / "slabs.json")
        assert data["regimes"]["new"]["surchargeMaxRate"] == 25


class TestExpenditureShares:
    def test_validates(self):
        data = load_json(TAX_DIR / "expenditure-shares.json")
        shares = ExpenditureSharesData(**data)
        assert len(shares.shares) > 0

    def test_percentages_sum(self):
        data = load_json(TAX_DIR / "expenditure-shares.json")
        total = sum(s["percentOfExpenditure"] for s in data["shares"])
        assert abs(total - 100) < 1


class TestYearsIndex:
    def test_validates(self):
        data = load_json(DATA_DIR / "years.json")
        idx = YearIndex(**data)
        assert idx.latest == LATEST_BUDGET_YEAR
        assert idx.years == BUDGET_YEARS
