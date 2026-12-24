"""
Transform curated RBI monetary policy data into the monetary-policy.json schema.

All data points are sourced from official RBI Monetary Policy Statements
published at: https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx

CRR/SLR/SDF/MSF rates are from RBI's current rates page:
https://www.rbi.org.in/Scripts/BS_NSDPDisplay.aspx

This module uses NO World Bank data. The history below is curated from primary RBI
publications; new decisions are read from the RBI website on every run.
"""

import logging

logger = logging.getLogger(__name__)


def calendar_to_fiscal(cal_year: int) -> str:
    """Convert calendar year to Indian fiscal year string: 2020 -> '2020-21'."""
    return f"{cal_year}-{str(cal_year + 1)[-2:]}"


# ── Curated repo rate decisions ──────────────────────────────────────────
# Source: RBI Monetary Policy Statements (https://www.rbi.org.in)
# Pre-MPC era decisions were made by the RBI Governor unilaterally.
# MPC (Monetary Policy Committee) was constituted in October 2016.

REPO_RATE_DECISIONS = [
    # Pre-MPC era (RBI Governor decisions)
    # Source: RBI press releases 2014-2016. "Not stated": the statement
    # of that day was read and names no stance (prid 30495, 33012, 33372; June 2015
    # in the RBI Bulletin, Id 15612). September 2015: prid 35087.
    {"date": "2014-01-28", "rate": 8.00, "change": 0.25,  "stance": "Not stated"},
    {"date": "2015-01-15", "rate": 7.75, "change": -0.25, "stance": "Not stated"},
    {"date": "2015-03-04", "rate": 7.50, "change": -0.25, "stance": "Not stated"},
    {"date": "2015-06-02", "rate": 7.25, "change": -0.25, "stance": "Not stated"},
    {"date": "2015-09-29", "rate": 6.75, "change": -0.50, "stance": "Accommodative"},
    {"date": "2016-04-05", "rate": 6.50, "change": -0.25, "stance": "Accommodative"},

    # MPC era (Oct 2016 onwards)
    # Source: RBI MPC Statements — https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx
    {"date": "2016-10-04", "rate": 6.25, "change": -0.25, "stance": "Accommodative"},
    {"date": "2017-08-02", "rate": 6.00, "change": -0.25, "stance": "Neutral"},
    {"date": "2018-06-06", "rate": 6.25, "change": 0.25,  "stance": "Neutral"},
    {"date": "2018-08-01", "rate": 6.50, "change": 0.25,  "stance": "Neutral"},
    {"date": "2019-02-07", "rate": 6.25, "change": -0.25, "stance": "Neutral"},
    {"date": "2019-04-04", "rate": 6.00, "change": -0.25, "stance": "Neutral"},
    {"date": "2019-06-06", "rate": 5.75, "change": -0.25, "stance": "Accommodative"},
    {"date": "2019-08-07", "rate": 5.40, "change": -0.35, "stance": "Accommodative"},
    {"date": "2019-10-04", "rate": 5.15, "change": -0.25, "stance": "Accommodative"},

    # COVID emergency cuts
    # Source: RBI emergency MPC statements, March & May 2020
    {"date": "2020-03-27", "rate": 4.40, "change": -0.75, "stance": "Accommodative"},
    {"date": "2020-05-22", "rate": 4.00, "change": -0.40, "stance": "Accommodative"},

    # Post-COVID tightening cycle
    # Source: RBI MPC statements 2022-2023
    {"date": "2022-05-04", "rate": 4.40, "change": 0.40, "stance": "Accommodative, focused on withdrawal"},
    {"date": "2022-06-08", "rate": 4.90, "change": 0.50, "stance": "Withdrawal of Accommodation"},
    {"date": "2022-08-05", "rate": 5.40, "change": 0.50, "stance": "Withdrawal of Accommodation"},
    {"date": "2022-09-30", "rate": 5.90, "change": 0.50, "stance": "Withdrawal of Accommodation"},
    {"date": "2022-12-07", "rate": 6.25, "change": 0.35, "stance": "Withdrawal of Accommodation"},
    {"date": "2023-02-08", "rate": 6.50, "change": 0.25, "stance": "Withdrawal of Accommodation"},

    # 2024-2025 easing cycle
    # Source: RBI MPC statements Oct 2024, Feb 2025
    {"date": "2024-10-09", "rate": 6.50, "change": 0.0,   "stance": "Neutral"},  # stance change only
    {"date": "2025-02-07", "rate": 6.25, "change": -0.25, "stance": "Neutral"},

    # 2025-26 easing cycle — cumulative 125 bps of cuts since Feb 2025;
    # accommodative from April 2025, back to neutral in June 2025. Current rate (5.25%) and the Dec-2025
    # cut are primary-confirmed from the RBI Monetary Policy Report, April 2026
    # (Section I.3 / Executive Summary). Apr/Jun 2025 announcement dates per
    # RBI's published MPC meeting schedule. Holds (Aug/Oct 2025, Feb/Apr 2026)
    # left the rate at the prior level and are omitted.
    {"date": "2025-04-09", "rate": 6.00, "change": -0.25, "stance": "Accommodative"},
    {"date": "2025-06-06", "rate": 5.50, "change": -0.50, "stance": "Neutral"},
    {"date": "2025-12-05", "rate": 5.25, "change": -0.25, "stance": "Neutral"},

    # 2026 tightening. Held at 5.25% in Feb, Apr, Jun and Aug 2026.
    # Source: Governor's Statements, press releases prid=63744 and prid=64117
    {"date": "2026-10-07", "rate": 5.50, "change": 0.25,  "stance": "Calibrated Tightening"},
    {"date": "2026-12-04", "rate": 6.00, "change": 0.50,  "stance": "Calibrated Tightening"},
]


# ── Meetings checked ─────────────────────────────────────────────────────
# The decisions above are complete up to this date, holds included. Later ones are
# read from the RBI website by sources/rbi_policy.py and kept in the published file.
# The freshness monitor fails while a scheduled meeting is later than the last one read.
LAST_MEETING_REVIEWED = "2026-12-04"

# Last day of each scheduled meeting, 2026-27. Add the next year's dates when the
# RBI publishes them (usually late March); the monitor asks for them.
MPC_MEETING_SCHEDULE = [
    "2026-04-08", "2026-06-05", "2026-08-05",
    "2026-10-07", "2026-12-04", "2027-02-05",
]
MPC_SCHEDULE_SOURCE = "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=62422"


# ── CRR history (fiscal year end values) ─────────────────────────────────
# Source: RBI Handbook of Statistics on Indian Economy, Table 40 (rate in force at the end of March)
# https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23865
# Dec 2024: cut 50bps to 4.00% (phased: Dec 14 to 4.25%, Dec 28 to 4.00%)
CRR_HISTORY = [
    {"year": "2014-15", "value": 4.00},
    {"year": "2015-16", "value": 4.00},
    {"year": "2016-17", "value": 4.00},
    {"year": "2017-18", "value": 4.00},
    {"year": "2018-19", "value": 4.00},
    {"year": "2019-20", "value": 3.00},
    {"year": "2020-21", "value": 3.50},   # 3.00 from 28 March 2020; 3.50 from 27 March 2021
    {"year": "2021-22", "value": 4.00},   # Restored in phases
    {"year": "2022-23", "value": 4.50},   # Hiked May 2022
    {"year": "2023-24", "value": 4.50},
    {"year": "2024-25", "value": 4.00},   # Cut 50bps Dec 2024
    {"year": "2025-26", "value": 3.00},   # Cut 100bps to 3.0% (announced Jun 6 2025, phased Sep-Nov 2025)
    {"year": "2026-27", "value": 3.00},   # Unchanged as of Dec 2026 (rbi.org.in, current rates)
]


def published_decisions(published: dict | None) -> tuple[list[dict], str]:
    """The history above plus any later decision already published, oldest first."""
    decisions = sorted(REPO_RATE_DECISIONS, key=lambda d: d["date"])
    if not published:
        return decisions, LAST_MEETING_REVIEWED
    later = [d for d in published["decisions"] if d["date"] > LAST_MEETING_REVIEWED]
    return (decisions + sorted(later, key=lambda d: d["date"]),
            max(LAST_MEETING_REVIEWED, published["lastMeetingReviewed"]))


def crr_history(crr: float, reviewed: str) -> list[dict]:
    """CRR by financial year, with the year in progress set to the rate in force."""
    year, month = int(reviewed[:4]), int(reviewed[5:7])
    current = calendar_to_fiscal(year if month >= 4 else year - 1)
    return [r for r in CRR_HISTORY if r["year"] < current] + [{"year": current, "value": crr}]


def build_monetary_policy(survey_year: str, decisions: list[dict], reviewed: str, crr: float) -> dict:
    """
    Build monetary-policy.json from RBI rate decisions.

    Returns the full repo rate decision history, current stance, and
    CRR history for charting the policy rate trajectory.
    """
    # Sort decisions newest-first for the JSON (frontend shows newest first)
    decisions_sorted = sorted(decisions, key=lambda d: d["date"], reverse=True)

    current = decisions_sorted[0]

    logger.info(
        f"  Current repo rate: {current['rate']}% ({current['stance']}) "
        f"as of {current['date']}"
    )

    return {
        "year": survey_year,
        "currentRate": current["rate"],
        "currentStance": current["stance"],
        "decisions": decisions_sorted,
        "lastMeetingReviewed": reviewed,
        "meetingSchedule": MPC_MEETING_SCHEDULE,
        "meetingScheduleSource": MPC_SCHEDULE_SOURCE,
        "crrHistory": crr_history(crr, reviewed),
        "source": "RBI Monetary Policy Statements — https://www.rbi.org.in",
    }
