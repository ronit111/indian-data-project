"""
Education Data Pipeline — main entry point.

Stages:
  1. FETCH   — World Bank API + curated UDISE+/ASER data
  2. TRANSFORM — Build output schemas from raw data
  3. VALIDATE — Pydantic model checks
  4. PUBLISH — Write JSON to public/data/education/

Data sources:
  - World Bank Development Indicators (enrollment, literacy, spending, PTR)
  - UDISE+ 2024-25 (state-level schools, teachers, infrastructure)
  - ASER 2024 (state-level learning outcomes)
"""

import logging
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.education.sources.world_bank import fetch_multiple
from src.education.sources.curated import (
    UDISE_2024_25_STATES,
    ASER_2024_STATES,
    NATIONAL_TOTALS,
)
from src.education.transform.enrollment import build_enrollment
from src.education.transform.quality import build_quality
from src.education.transform.spending import build_spending
from src.education.validate.schemas import (
    EducationSummary,
    EnrollmentData,
    QualityData,
    SpendingData,
    EducationIndicatorsData,
    GlossaryData,
)
from src.publish.writer import publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("education-pipeline")

SURVEY_YEAR = "2025-26"


def run_education_pipeline():
    logger.info("=" * 60)
    logger.info(f"Education Data Pipeline — {SURVEY_YEAR}")
    logger.info("=" * 60)

    # ── Stage 1: FETCH ──────────────────────────────────────────────
    logger.info("Stage 1: FETCH")
    logger.info("  Fetching 14 indicators from World Bank API...")

    wb_data = fetch_multiple()

    logger.info(f"  World Bank: {sum(len(v) for v in wb_data.values())} total data points")
    logger.info(f"  Curated: {len(UDISE_2024_25_STATES)} UDISE+ states")
    logger.info(f"  Curated: {len(ASER_2024_STATES)} ASER states")

    # ── Stage 2: TRANSFORM ──────────────────────────────────────────
    logger.info("Stage 2: TRANSFORM")

    enrollment_data = build_enrollment(wb_data, UDISE_2024_25_STATES, SURVEY_YEAR)
    quality_data = build_quality(wb_data, UDISE_2024_25_STATES, ASER_2024_STATES, SURVEY_YEAR)
    spending_data = build_spending(wb_data, SURVEY_YEAR)
    summary_data = _build_summary(wb_data)
    indicators_data = _build_indicators(UDISE_2024_25_STATES, ASER_2024_STATES)
    glossary_data = _build_glossary()

    # ── Stage 3: VALIDATE ───────────────────────────────────────────
    logger.info("Stage 3: VALIDATE")
    errors = []

    validations = [
        ("summary.json", EducationSummary, summary_data),
        ("enrollment.json", EnrollmentData, enrollment_data),
        ("quality.json", QualityData, quality_data),
        ("spending.json", SpendingData, spending_data),
        ("indicators.json", EducationIndicatorsData, indicators_data),
        ("glossary.json", GlossaryData, glossary_data),
    ]

    for name, model, data in validations:
        try:
            model(**data)
            logger.info(f"  {name} ✓")
        except Exception as e:
            errors.append(f"{name}: {e}")
            logger.error(f"  {name} FAILED: {e}")

    if errors:
        logger.error(f"Validation failed with {len(errors)} error(s):")
        for err in errors:
            logger.error(f"  - {err}")
        sys.exit(1)

    # ── Stage 4: PUBLISH ────────────────────────────────────────────
    logger.info("Stage 4: PUBLISH")
    outputs = {
        f"education/{SURVEY_YEAR}/summary.json": summary_data,
        f"education/{SURVEY_YEAR}/enrollment.json": enrollment_data,
        f"education/{SURVEY_YEAR}/quality.json": quality_data,
        f"education/{SURVEY_YEAR}/spending.json": spending_data,
        f"education/{SURVEY_YEAR}/indicators.json": indicators_data,
        f"education/{SURVEY_YEAR}/glossary.json": glossary_data,
    }

    paths = publish_all(outputs)
    # Provenance sidecar: recomputes integrity checks against the
    # JSONs just published; a failing check aborts the run (fail-closed).
    from src.publish.provenance import publish_provenance
    publish_provenance("education", SURVEY_YEAR)
    logger.info(f"Published {len(paths)} files")

    logger.info("=" * 60)
    logger.info("Education pipeline complete!")
    logger.info("=" * 60)


def _build_summary(wb_data: dict) -> dict:
    """Build summary.json for the hub page card."""
    edu_spend_ts = wb_data.get("edu_spend_gdp", [])
    latest_spend = edu_spend_ts[-1]["value"] if edu_spend_ts else 3.5

    sorted_states = sorted(UDISE_2024_25_STATES, key=lambda s: s["totalStudents"], reverse=True)
    top5 = [{"name": s["name"], "students": s["totalStudents"]} for s in sorted_states[:5]]

    return {
        "year": SURVEY_YEAR,
        "totalStudents": NATIONAL_TOTALS["totalStudents"],
        "totalSchools": NATIONAL_TOTALS["totalSchools"],
        "totalTeachers": NATIONAL_TOTALS["totalTeachers"],
        "gerPrimary": NATIONAL_TOTALS["gerPrimary"],
        "gerSecondary": NATIONAL_TOTALS["gerSecondary"],
        "ptrNational": NATIONAL_TOTALS["ptrNational"],
        "educationSpendGDP": round(latest_spend, 1),
        "topEnrolledStates": top5,
        "lastUpdated": date.today().isoformat(),
        "source": "UDISE+ 2024-25 + World Bank + ASER 2024",
    }


def _build_indicators(udise_states: list[dict], aser_states: list[dict]) -> dict:
    """Build indicators.json for the explorer page."""
    indicators = []

    # Enrollment category
    indicators.append({
        "id": "ger_primary",
        "name": "Gross Enrollment Ratio (Primary)",
        "category": "enrollment",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["gerPrimary"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "ger_secondary",
        "name": "Gross Enrollment Ratio (Secondary)",
        "category": "enrollment",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["gerSecondary"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "ger_higher_sec",
        "name": "Gross Enrollment Ratio (Higher Secondary)",
        "category": "enrollment",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["gerHigherSec"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "dropout_primary",
        "name": "Dropout Rate (Primary)",
        "category": "enrollment",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["dropoutPrimary"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "dropout_secondary",
        "name": "Dropout Rate (Secondary)",
        "category": "enrollment",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["dropoutSecondary"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })

    # Quality category
    indicators.append({
        "id": "can_read_std2",
        "name": "Can Read Std II Text (Std III children)",
        "category": "quality",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["canReadStd2"]} for s in aser_states],
        "source": "ASER 2024",
    })
    indicators.append({
        "id": "can_do_subtraction",
        "name": "Can Do Subtraction (Std III children)",
        "category": "quality",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["canDoSubtraction"]} for s in aser_states],
        "source": "ASER 2024",
    })
    # Infrastructure category
    indicators.append({
        "id": "ptr",
        "name": "Pupil-Teacher Ratio",
        "category": "infrastructure",
        "unit": "",
        "states": [{"id": s["id"], "name": s["name"], "value": s["ptr"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "schools_computers",
        "name": "Schools with Computers",
        "category": "infrastructure",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["schoolsWithComputers"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "schools_internet",
        "name": "Schools with Internet",
        "category": "infrastructure",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["schoolsWithInternet"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "girls_toilets",
        "name": "Schools with Functional Girls' Toilets",
        "category": "infrastructure",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["girlsToilets"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })

    # Spending category
    indicators.append({
        "id": "total_students",
        "name": "Total Students Enrolled",
        "category": "spending",
        "unit": "",
        "states": [{"id": s["id"], "name": s["name"], "value": s["totalStudents"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })
    indicators.append({
        "id": "total_teachers",
        "name": "Total Teachers",
        "category": "spending",
        "unit": "",
        "states": [{"id": s["id"], "name": s["name"], "value": s["totalTeachers"]} for s in udise_states],
        "source": "UDISE+ 2024-25",
    })

    return {
        "year": SURVEY_YEAR,
        "indicators": indicators,
    }


def _build_glossary() -> dict:
    """Build glossary.json with curated education terms."""
    return {
        "domain": "education",
        "year": SURVEY_YEAR,
        "terms": [
            {
                "id": "ger",
                "term": "Gross Enrollment Ratio (GER)",
                "simple": "The total number of students enrolled at a level, as a percentage of the age-appropriate population.",
                "detail": "GER can exceed 100% because it includes over-age and under-age students (repeaters, late starters). India's primary GER is ~91% (UDISE+ 2024-25). UDISE+ says figures from 2022-23 are not strictly comparable with earlier years. UNESCO's figure, used for the long trend line, is about 111% because it counts more primary pupils. Secondary GER at ~79% reveals the drop-off. GER doesn't measure whether enrolled students actually attend or learn — that's where ASER and attendance data matter.",
                "inContext": "India's primary GER: ~91% (UDISE+ 2024-25). Secondary: ~79%. Higher secondary: ~58%.",
                "relatedTerms": ["ner", "dropout-rate", "udise"],
            },
            {
                "id": "ner",
                "term": "Net Enrollment Ratio (NER)",
                "simple": "The percentage of age-appropriate children enrolled at the correct school level.",
                "detail": "Unlike GER, NER only counts children of the official age group. It can never exceed 100%. NER gives a truer picture of access: if GER is 105% but NER is 92%, it means 8% of age-appropriate children are out of school while some older children are still in primary. India reports both, but UDISE+ primarily uses GER.",
                "inContext": "NER can never exceed GER. India's primary GER is ~91% (UDISE+ 2024-25)",
                "relatedTerms": ["ger", "out-of-school"],
            },
            {
                "id": "dropout-rate",
                "term": "Dropout Rate",
                "simple": "The percentage of students who leave school before completing a level.",
                "detail": "Calculated from UDISE+ transition rates: the percentage of students enrolled in one year who don't appear in the next year's records. India's primary dropout is low (0.3%, UDISE+ 2024-25) but it climbs to 3.5% at upper primary and 11.5% at secondary — the cliff comes after Class 8. Dropouts are driven by economic pressure (child labor), distance to school, quality perception, and for girls, early marriage.",
                "inContext": "India: Primary dropout 0.3% → Upper Primary 3.5% → Secondary 11.5% (UDISE+ 2024-25)",
                "relatedTerms": ["ger", "out-of-school", "rte"],
            },
            {
                "id": "ptr",
                "term": "Pupil-Teacher Ratio (PTR)",
                "simple": "The average number of students per teacher.",
                "detail": "RTE Act mandates PTR of 30:1 for primary and 35:1 for upper primary. National average is 24:1, but this masks gaps: Jharkhand has 36:1 while Himachal Pradesh has 14:1. A high PTR means less individual attention, more rote learning, and lower learning outcomes. PTR also doesn't capture teacher absenteeism.",
                "inContext": "National PTR: 24:1. Bihar: 30:1. HP: 14:1. RTE target: 30:1.",
                "relatedTerms": ["rte", "udise", "aser"],
            },
            {
                "id": "aser",
                "term": "ASER (Annual Status of Education Report)",
                "simple": "The largest citizen-led survey of children's learning levels in rural India.",
                "detail": "Conducted by Pratham since 2005, ASER tests children (ages 3-16) at their homes, not schools, giving an unbiased snapshot of actual learning. It tests basic reading (Can a Std III child read a Std II text?) and arithmetic (Can they do subtraction?). In 2024, 27.1% of rural Class 3 children could read a Class 2 text: 23.4% in government schools and 35.5% in private schools. The government-school figure is the highest since the survey began, so levels are recovering after COVID but remain low.",
                "inContext": "ASER 2024: 27.1% of Std III children in rural India can read at Std II level (government schools: 23.4%)",
                "relatedTerms": ["learning-outcomes", "ptr", "nep"],
            },
            {
                "id": "learning-outcomes",
                "term": "Learning Outcomes",
                "simple": "What children actually know and can do, as opposed to just being enrolled in school.",
                "detail": "India's education story has two chapters: access (largely solved: 98.1% of rural children aged 6-14 are enrolled, ASER 2024) and quality (the crisis). ASER 2024 shows that 51% of rural Class V students can't read a Class II text. NAS (National Achievement Survey) by NCERT and ASER by Pratham are the two main assessment systems. NEP 2020 shifts focus from input metrics (schools built, teachers hired) to outcome metrics (foundational literacy and numeracy by Class 3).",
                "inContext": "India has near-universal enrollment but a severe learning crisis",
                "relatedTerms": ["aser", "nep", "foundational-literacy"],
            },
            {
                "id": "rte",
                "term": "Right to Education (RTE) Act",
                "simple": "A 2009 law guaranteeing free and compulsory education for all children aged 6-14.",
                "detail": "The RTE Act made India one of 135 countries to make education a fundamental right. Key provisions: no child can be held back or expelled until Class VIII, PTR caps (30:1 primary), infrastructure norms (drinking water, toilets, boundary walls), 25% reservation for disadvantaged children in private schools. Impact: enrollment surged, but the no-detention policy (repealed 2019) may have weakened learning incentives.",
                "inContext": "RTE covers ages 6-14 (Classes I-VIII). Enacted 2009, fully operational 2010.",
                "relatedTerms": ["dropout-rate", "ptr", "nep"],
            },
            {
                "id": "nep",
                "term": "National Education Policy (NEP) 2020",
                "simple": "India's new education policy replacing the 34-year-old policy, restructuring schooling into a 5+3+3+4 model.",
                "detail": "NEP 2020 replaces the 10+2 structure with 5+3+3+4 (Foundational: ages 3-8, Preparatory: 8-11, Middle: 11-14, Secondary: 14-18). Key goals: foundational literacy/numeracy by Class 3, mother tongue instruction until Class 5, coding from Class 6, flexible board exams, 6% of GDP target for education spending (about 4.2% in 2023). Implementation is phased and varies by state.",
                "inContext": "NEP 2020 targets: 100% GER by 2030, 6% GDP education spending, mother tongue instruction",
                "relatedTerms": ["rte", "foundational-literacy", "education-spending"],
            },
            {
                "id": "udise",
                "term": "UDISE+ (Unified District Information System for Education Plus)",
                "simple": "India's comprehensive school census, covering every school from pre-primary to higher secondary.",
                "detail": "UDISE+ collects data from 14.71 lakh schools annually — enrollment, teachers, infrastructure, examination results. It's the primary data source for education planning. The '+' signifies real-time data entry (since 2018-19) vs. the older paper-based system. UDISE+ is to education what the Census is to demographics: the foundational administrative dataset.",
                "inContext": "UDISE+ 2024-25: 14.71 lakh schools, 1.01 crore teachers, 24.69 crore students",
                "relatedTerms": ["ger", "ptr", "rte"],
            },
            {
                "id": "foundational-literacy",
                "term": "Foundational Literacy and Numeracy (FLN)",
                "simple": "The ability to read with understanding and perform basic math by the end of Class 3.",
                "detail": "NEP 2020 identifies FLN as the most urgent education priority. The NIPUN Bharat mission (2021) targets universal FLN by 2026-27. Without foundational skills, later schooling is ineffective — a child who can't read in Class 3 is unlikely to catch up. In ASER 2024, 51% of rural Class V students could not read a Class II text.",
                "inContext": "NIPUN Bharat target: Every child achieves FLN by end of Class 3 by 2026-27",
                "relatedTerms": ["aser", "learning-outcomes", "nep"],
            },
            {
                "id": "out-of-school",
                "term": "Out-of-School Children",
                "simple": "Children of school age who are not enrolled in any educational institution.",
                "detail": "In rural India, 1.9% of children aged 6-14 were not enrolled in 2024, rising to 7.9% at ages 15-16 (ASER 2024). Counts that subtract enrolment from population swing widely when the enrolment source changes, so this site does not publish one.",
                "inContext": "Rural India, 2024: 1.9% of ages 6-14 and 7.9% of ages 15-16 not enrolled (ASER 2024)",
                "relatedTerms": ["rte", "dropout-rate", "ger"],
            },
            {
                "id": "education-spending",
                "term": "Education Spending (% of GDP)",
                "simple": "How much of the country's total economic output is spent on education by the government.",
                "detail": "India spends about 4.2% of GDP on education — below the NEP 2020 target of 6% and close to the global average of ~4%. The Kothari Commission (1966) first recommended 6%. For context: the US spends ~5%, UK ~5.5%, Brazil ~6%. Low spending per student means overcrowded classrooms, undertrained teachers, and poor infrastructure in government schools.",
                "inContext": "India: ~4.2% GDP. NEP target: 6%. Global average: ~4%.",
                "relatedTerms": ["nep", "ptr", "udise"],
            },
            {
                "id": "mid-day-meal",
                "term": "Mid-Day Meal Scheme (PM POSHAN)",
                "simple": "Government programme providing free hot meals to students in government schools to boost attendance and nutrition.",
                "detail": "Launched in 1995, now the world's largest school feeding program, covering ~12 crore children daily. Renamed PM POSHAN Shakti Nirman in 2021. Impact: enrollment increased 15%, attendance improved, reduced classroom hunger, narrowed gender gap (girls' enrollment rose faster in covered schools). Quality varies widely by state. Budget: ~₹12,000 crore/year.",
                "inContext": "PM POSHAN serves ~12 crore children daily in 11.8 lakh schools",
                "relatedTerms": ["rte", "dropout-rate"],
            },
            {
                "id": "private-schools",
                "term": "Private School Enrollment",
                "simple": "The share of students attending privately-managed schools rather than government schools.",
                "detail": "40% of Indian school students attend private unaided recognised schools: 9.89 crore of 24.72 crore (UDISE+ 2025-26). In rural India, 35.5% of private-school Class 3 children can read a Class 2 text against 23.4% in government schools; in Class 5 it is 59.3% against 44.8% (ASER 2024). These are raw figures, not adjusted for family background.",
                "inContext": "40% of students attend private unaided schools (UDISE+ 2025-26). Rural reading gap with government schools: 12 points in Class 3, 14.5 in Class 5 (ASER 2024).",
                "relatedTerms": ["rte", "learning-outcomes", "aser"],
            },
        ],
    }


if __name__ == "__main__":
    run_education_pipeline()
