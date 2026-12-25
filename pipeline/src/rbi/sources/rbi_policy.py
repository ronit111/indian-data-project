"""
Read the policy rates and each rate decision from the RBI website.

  - Rates in force: the "Current Rates" box on https://www.rbi.org.in/
  - Decisions: every "Governor's Statement" listed on the policy page. The rate
    and the stance are printed there in fixed wording.

Nothing is guessed. A decision is used only when its statement gives one rate and
one stance, its change matches the rate before it, and the final rate equals the
one on the RBI homepage. Anything else raises PolicyReadError: the run stops,
the site keeps the last confirmed figures, and the workflow reports the failure.
"""

import logging
import re
import time
from datetime import date, datetime

import requests
from bs4 import BeautifulSoup

from src.common.rbi_handbook import _create_session

logger = logging.getLogger(__name__)

HOME_URL = "https://www.rbi.org.in/"
POLICY_URL = "https://www.rbi.org.in/Scripts/Annualpolicy.aspx"

RATE_LABELS = {
    "repo": "Policy Repo Rate", "sdf": "Standing Deposit Facility Rate",
    "msf": "Marginal Standing Facility Rate", "bank": "Bank Rate", "crr": "CRR", "slr": "SLR",
}
STANCES = ("Neutral", "Accommodative", "Withdrawal of Accommodation", "Calibrated Tightening")

_NAMES = "|".join(STANCES)
_RATE = re.compile(
    r"policy repo rate(?: under the liquidity adjustment facility \(LAF\))? "
    r"(?:by \d+ (?:bps|basis points) to|unchanged at) (\d+\.\d+) per ?cent", re.I)
_STANCE = re.compile(
    rf"(?:retain|continue with|change to|remain|adopt)\w*(?: with)? (?:the |an? )?({_NAMES}) stance"
    rf"|stance (?:of|to|as|from (?:{_NAMES}) to) (?:the )?({_NAMES})", re.I)
_TITLE = re.compile(r"Governor.s Statement\W+([A-Z][a-z]+ \d{1,2}, \d{4})")


class PolicyReadError(RuntimeError):
    """The RBI pages could not be read, or did not agree with each other."""


def _text(html: str) -> str:
    return re.sub(r"\s+", " ", BeautifulSoup(html, "html.parser").get_text(" "))


def parse_current_rates(html: str) -> dict[str, float]:
    text = _text(html)
    rates = {}
    for key, label in RATE_LABELS.items():
        found = re.search(rf"\b{label} : (\d+\.\d+)%", text)
        if not found:
            raise PolicyReadError(f"{label} is not on the RBI homepage")
        rates[key] = float(found.group(1))
    if not 0 < rates["sdf"] <= rates["repo"] <= rates["msf"] < 20:
        raise PolicyReadError(f"The rates on the RBI homepage are out of order: {rates}")
    return rates


def parse_statement_links(html: str) -> dict[str, str]:
    """{ISO date: link} for every Governor's Statement on the policy page."""
    links = {}
    for a in BeautifulSoup(html, "html.parser").find_all("a", href=True):
        found = _TITLE.search(re.sub(r"\s+", " ", a.get_text(" ")))
        if found:
            day = datetime.strptime(found.group(1), "%B %d, %Y").date().isoformat()
            links[day] = requests.compat.urljoin(POLICY_URL, a["href"])
    return links


def parse_statement(html: str) -> tuple[float, str]:
    """(rate, stance) announced in one statement."""
    text = _text(html)
    rates = {float(r) for r in _RATE.findall(text)}
    stances = {(a or b).lower() for a, b in _STANCE.findall(text)}
    if len(rates) != 1 or len(stances) != 1:
        raise PolicyReadError(f"The statement does not give one rate and one stance: {rates}, {stances}")
    return rates.pop(), next(s for s in STANCES if s.lower() in stances)


def _get(session: requests.Session, url: str) -> str:
    for attempt in range(3):
        try:
            response = session.get(url, timeout=30)
            response.raise_for_status()
            return response.text
        except requests.RequestException as e:
            error = e
            time.sleep(5 * attempt)
    raise PolicyReadError(f"Could not open {url}: {error}")


def read_policy(decisions: list[dict], reviewed: str, today: date | None = None) -> dict:
    """
    Bring `decisions` (oldest first) up to date from the RBI website.

    `reviewed` is the date of the last statement already covered. Returns the
    decisions, the new `reviewed` date and the rates in force. A meeting that
    changes neither the rate nor the stance moves `reviewed` and adds no row.
    """
    session = _create_session()
    current = parse_current_rates(_get(session, HOME_URL))
    links = parse_statement_links(_get(session, POLICY_URL))
    if not links:
        raise PolicyReadError("No Governor's Statement is listed on the RBI policy page")

    decisions = list(decisions)
    limit = (today or date.today()).isoformat()
    for day in sorted(d for d in links if reviewed < d <= limit):
        rate, stance = parse_statement(_get(session, links[day]))
        last = decisions[-1]
        if rate != last["rate"] or stance != last["stance"]:
            decisions.append({"date": day, "rate": rate, "change": round(rate - last["rate"], 2), "stance": stance})
            logger.info(f"  New RBI decision: {rate}% ({stance}), {day}")
        reviewed = day

    if decisions[-1]["rate"] != current["repo"]:
        raise PolicyReadError(
            f"The RBI homepage shows {current['repo']}% but the latest statement read gives {decisions[-1]['rate']}%")
    return {"decisions": decisions, "reviewed": reviewed, "rates": current}
