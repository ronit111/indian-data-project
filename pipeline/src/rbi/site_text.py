"""
Keep the sentences that quote the latest repo rate and inflation in step with the data.

The question list, llms.txt and the plain-HTML part of index.html are static files
that search engines read, so they cannot take the numbers from the JSON. Each run
rewrites these lines. A line that cannot be found stops the run, so none goes stale.
"""

import json
import logging
import re
from datetime import date

from src.publish.writer import PROJECT_ROOT

logger = logging.getLogger(__name__)


def _long_date(iso: str) -> str:
    d = date.fromisoformat(iso)
    return f"{d.day} {d:%B %Y}"


def answers(summary: dict, policy: dict) -> dict[str, str]:
    """Question id: answer, for the questions about the current rate and inflation."""
    cpi, latest = summary["cpiMonth"], policy["decisions"][0]
    note = "MoSPI, provisional" if cpi["provisional"] else "MoSPI"
    if cpi["value"] > 6:
        verdict, place = "No.", "above the top of"
    elif cpi["value"] < 2:
        verdict, place = "Prices are rising unusually slowly.", "below"
    else:
        verdict, place = "Yes, by the RBI's measure.", "inside"
    average = f"It averaged {summary['cpiLatest']}% in {summary['cpiLatestYear']}."

    changed = next(d for d in policy["decisions"] if d["change"])
    before = changed["rate"] - changed["change"]
    word = "raised" if changed["change"] > 0 else "cut"
    when = _long_date(changed["date"])
    return {
        "economy-prices-rising":
            f"Food prices were {abs(cpi['food']):.2f}% {'higher' if cpi['food'] >= 0 else 'lower'} in {cpi['month']} than a year earlier, "
            f"against {cpi['value']:.2f}% for all consumer prices ({note}).",
        "economy-inflation-control":
            f"{verdict} CPI inflation was {cpi['value']:.2f}% in {cpi['month']} ({note}), "
            f"{place} RBI's 2-6% target range. {average}",
        "rbi-repo-rate":
            f"The RBI repo rate is {latest['rate']:.2f}%, {word} from {before:.2f}% on {when}.",
        "rbi-fd-rates":
            f"FD rates tend to follow the repo rate, with a lag. The RBI last {word} it on {when}, "
            f"to {latest['rate']:.2f}%.",
    }


def lines(summary: dict, policy: dict) -> dict[str, list[tuple[str, str]]]:
    """File: (pattern, replacement) pairs."""
    cpi, latest = summary["cpiMonth"], policy["decisions"][0]
    note = "provisional, MoSPI" if cpi["provisional"] else "MoSPI"
    inflation = (f"{cpi['value']:.2f}% ({cpi['month']}, {note}); "
                 f"{summary['cpiLatest']}% average for {summary['cpiLatestYear']} (RBI)")
    repo = f"{latest['rate']:.2f}% ({latest['stance'].lower()}, as of {_long_date(latest['date'])})"
    ratios = f"CRR: {summary['crr']:.2f}%, SLR: {summary['slr']:.2f}%"
    return {
        "public/llms.txt": [
            (r"^- CPI inflation: .*$", f"- CPI inflation: {inflation}"),
            (r"^- Repo rate: .*$", f"- Repo rate: {repo}"),
            (r"^- CRR: .*$", f"- {ratios}"),
            (r"^- \d+ repo rate decisions tracked", f"- {len(policy['decisions'])} repo rate decisions tracked"),
        ],
        "index.html": [
            (r"<li>CPI Inflation: .*</li>", f"<li>CPI Inflation: {inflation}</li>"),
            (r"<li>Repo Rate: .*</li>", f"<li>Repo Rate: {repo}</li>"),
            (r"<li>CRR: .*</li>", f"<li>{ratios}</li>"),
        ],
    }


def update_site_text(summary: dict, policy: dict) -> None:
    path = PROJECT_ROOT / "public/data/questions.json"
    questions = json.loads(path.read_text(encoding="utf-8"))
    by_id = {q["id"]: q for q in questions}
    for qid, answer in answers(summary, policy).items():
        by_id[qid]["answer"] = answer
    path.write_text(json.dumps(questions, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    for name, pairs in lines(summary, policy).items():
        path = PROJECT_ROOT / name
        text = path.read_text(encoding="utf-8")
        for pattern, new in pairs:
            text, found = re.subn(pattern, lambda _: new, text, flags=re.M)
            if not found:
                raise ValueError(f"{name}: no line matches {pattern}")
        path.write_text(text, encoding="utf-8")
    logger.info("  Updated the question list, llms.txt and index.html")
