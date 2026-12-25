from datetime import date

import pytest

from src.common import mospi_cpi_month as cpi
from src.rbi.site_text import answers
from src.rbi.sources import rbi_policy as rbi
from src.rbi.transform.monetary_policy import LAST_MEETING_REVIEWED, published_decisions

HOME = ("Policy Repo Rate : {repo}% Standing Deposit Facility Rate : 5.00% Marginal Standing Facility Rate : 6.50% "
        "Bank Rate : 6.50% CRR : 3.00% SLR : 18.00%")
POLICY = ('<a href="?prid=2">Governor’s Statement: October 7, 2026</a>'
          '<a href="?prid=1">Governor’s Statement: August 05, 2026</a>')
HOLD = ("voted to keep the policy repo rate under the liquidity adjustment facility (LAF) unchanged at 5.25 per cent; "
        "The MPC also decided to continue with the neutral stance.")
RISE = ("to increase the policy repo rate under the liquidity adjustment facility (LAF) by 25 bps to 5.50 per cent. "
        "increase the policy repo rate by 25 basis points to 5.50 per cent. "
        "The MPC also decided to change the stance to calibrated tightening.")
START = [{"date": "2025-12-05", "rate": 5.25, "change": -0.25, "stance": "Neutral"}]


def site(monkeypatch, repo="5.50", october=RISE):
    pages = {rbi.HOME_URL: HOME.format(repo=repo), rbi.POLICY_URL: POLICY}
    monkeypatch.setattr(rbi, "_get", lambda _, url: pages.get(url) or (october if url.endswith("2") else HOLD))
    return rbi.read_policy(START, "2026-06-05", today=date(2026, 10, 8))


def test_a_hold_adds_no_row_and_a_rise_adds_one(monkeypatch):
    got = site(monkeypatch)
    assert got["reviewed"] == "2026-10-07"
    assert got["decisions"][1:] == [
        {"date": "2026-10-07", "rate": 5.5, "change": 0.25, "stance": "Calibrated Tightening"}]


def test_a_rate_the_homepage_does_not_show_is_refused(monkeypatch):
    with pytest.raises(rbi.PolicyReadError):
        site(monkeypatch, repo="5.75")


def test_a_statement_with_unclear_wording_is_refused(monkeypatch):
    with pytest.raises(rbi.PolicyReadError):
        site(monkeypatch, october="The committee discussed the policy repo rate and its stance.")


def test_a_decision_read_earlier_is_not_lost_when_history_is_rebuilt():
    later = {"date": "2027-02-05", "rate": 6.25, "change": 0.25, "stance": "Calibrated Tightening"}
    decisions, reviewed = published_decisions({"decisions": [later], "lastMeetingReviewed": "2027-02-05"})
    assert decisions[-1] == later and reviewed == "2027-02-05"
    assert published_decisions(None)[1] == LAST_MEETING_REVIEWED


def rows(month, headline, food):
    base = {"year": "2027", "month": month, "state": "All India", "sector": "Combined"}
    return [{**base, "division": "CPI (General)", "code": None, "inflation": headline},
            {**base, "division": "Food and beverages", "code": "01.1", "inflation": food}]


def test_newest_inflation_month_wins_and_an_outage_keeps_the_last(monkeypatch):
    known = [{"month": "November 2026", "value": 6.17}]
    monkeypatch.setattr(cpi, "fetch", lambda _, q, **k: rows("January", "5.9", "8.1") if q["month_code"] == "1" else [])
    assert cpi.latest_month(known, today=date(2027, 2, 16))["month"] == "January 2027"
    monkeypatch.setattr(cpi, "fetch", lambda *a, **k: [])
    assert cpi.latest_month(known, today=date(2027, 2, 16)) == known[0]


@pytest.mark.parametrize("value,start", [(6.17, "No."), (6.0, "Yes"), (1.9, "Prices are rising unusually slowly")])
def test_the_inflation_answer_follows_the_target_range(value, start):
    summary = {"cpiMonth": {"month": "May 2027", "value": value, "food": 3.0, "provisional": True},
               "cpiLatest": 2.1, "cpiLatestYear": "2025-26"}
    assert answers(summary, {"decisions": START})["economy-inflation-control"].startswith(start)
