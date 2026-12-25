"""
Healthcare Data Pipeline — main entry point.

Stages:
  1. FETCH   — WHO and World Bank APIs + the ministry's state tables + NFHS
  2. TRANSFORM — Build output schemas from raw data
  3. VALIDATE — Pydantic model checks
  4. PUBLISH — Write JSON to public/data/healthcare/

Data sources:
  - World Health Organization (doctors, nurses, health spending)
  - World Bank Development Indicators (immunization, TB, HIV, births)
  - Health Dynamics of India 2024-25, health ministry (state facilities, beds, doctors)
  - NFHS-6 2023-24 (state-level immunization coverage)

Note: This domain focuses on infrastructure + spending + disease burden.
Mortality (IMR, MMR, U5MR) and life expectancy are in the Census domain.
"""

import logging
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.healthcare.sources.world_bank import fetch_multiple
from src.healthcare.sources.who import fetch_india, fetch_world_physicians
from src.healthcare.sources.curated import IMMUNIZATION_STATES
from src.healthcare.sources.health_dynamics import AS_ON, SOURCE as STATE_SOURCE, national_beds_per_1000, state_infrastructure
from src.healthcare.transform.infrastructure import build_infrastructure
from src.healthcare.transform.spending import build_health_spending
from src.healthcare.transform.disease import build_disease
from src.healthcare.validate.schemas import (
    HealthcareSummary,
    InfrastructureData,
    HealthSpendingData,
    DiseaseData,
    HealthcareIndicatorsData,
    GlossaryData,
)
from src.publish.writer import publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("healthcare-pipeline")

SURVEY_YEAR = "2025-26"


def run_healthcare_pipeline():
    logger.info("=" * 60)
    logger.info(f"Healthcare Data Pipeline — {SURVEY_YEAR}")
    logger.info("=" * 60)

    # ── Stage 1: FETCH ──────────────────────────────────────────────
    logger.info("Stage 1: FETCH")
    who_data = fetch_india()
    world_physicians = fetch_world_physicians()
    wb_data = fetch_multiple()
    states = state_infrastructure()

    logger.info(f"  World Bank: {sum(len(v) for v in wb_data.values())} total data points")
    logger.info(f"  Curated: {len(states)} states")
    logger.info(f"  Curated: {len(IMMUNIZATION_STATES)} immunization states")

    # ── Stage 2: TRANSFORM ──────────────────────────────────────────
    logger.info("Stage 2: TRANSFORM")

    infrastructure_data = build_infrastructure(who_data, states, SURVEY_YEAR, AS_ON)
    spending_data = build_health_spending(who_data, SURVEY_YEAR)
    disease_data = build_disease(wb_data, IMMUNIZATION_STATES, SURVEY_YEAR)
    summary_data = _build_summary(who_data, wb_data, world_physicians)
    indicators_data = _build_indicators(states, IMMUNIZATION_STATES)
    glossary_data = _build_glossary()

    # ── Stage 3: VALIDATE ───────────────────────────────────────────
    logger.info("Stage 3: VALIDATE")
    errors = []

    validations = [
        ("summary.json", HealthcareSummary, summary_data),
        ("infrastructure.json", InfrastructureData, infrastructure_data),
        ("spending.json", HealthSpendingData, spending_data),
        ("disease.json", DiseaseData, disease_data),
        ("indicators.json", HealthcareIndicatorsData, indicators_data),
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
        f"healthcare/{SURVEY_YEAR}/summary.json": summary_data,
        f"healthcare/{SURVEY_YEAR}/infrastructure.json": infrastructure_data,
        f"healthcare/{SURVEY_YEAR}/spending.json": spending_data,
        f"healthcare/{SURVEY_YEAR}/disease.json": disease_data,
        f"healthcare/{SURVEY_YEAR}/indicators.json": indicators_data,
        f"healthcare/{SURVEY_YEAR}/glossary.json": glossary_data,
    }

    paths = publish_all(outputs)
    # Provenance sidecar: recomputes integrity checks against the
    # JSONs just published; a failing check aborts the run (fail-closed).
    from src.publish.provenance import publish_provenance
    publish_provenance("healthcare", SURVEY_YEAR)
    logger.info(f"Published {len(paths)} files")

    logger.info("=" * 60)
    logger.info("Healthcare pipeline complete!")
    logger.info("=" * 60)


def _build_summary(who: dict, wb: dict, world_physicians: dict) -> dict:
    latest = lambda series: series[-1]["value"]
    return {
        "year": SURVEY_YEAR,
        "hospitalBedsPer1000": national_beds_per_1000(),
        "physiciansPer1000": latest(who["physicians"]),
        "physiciansPer1000World": world_physicians["value"],
        "healthExpGDP": round(latest(who["health_exp_gdp"]), 1),
        "outOfPocketPct": round(latest(who["oop_health"]), 1),
        "dptImmunization": latest(wb["imm_dpt"]),
        "tbIncidence": latest(wb["tb_incidence"]),
        "lastUpdated": date.today().isoformat(),
        "source": "World Health Organization + World Bank + Health Dynamics of India 2024-25 + NFHS-6 (2023-24)",
    }


def _build_indicators(infra_states: list[dict], imm_states: list[dict]) -> dict:
    indicators = []

    # Infrastructure
    indicators.append({
        "id": "beds_per_lakh",
        "name": "Government Beds per Lakh People",
        "category": "infrastructure",
        "unit": "per lakh",
        "states": [{"id": s["id"], "name": s["name"], "value": s["bedsPerLakh"]} for s in infra_states],
        "source": STATE_SOURCE,
    })
    indicators.append({
        "id": "govt_doctors_per_lakh",
        "name": "Doctors in State Government Facilities per Lakh People",
        "category": "infrastructure",
        "unit": "per lakh",
        "states": [{"id": s["id"], "name": s["name"], "value": s["govtDoctorsPerLakh"]}
                   for s in infra_states if s["govtDoctorsPerLakh"] is not None],
        "source": STATE_SOURCE,
    })
    indicators.append({
        "id": "phcs",
        "name": "Primary Health Centres",
        "category": "infrastructure",
        "unit": "",
        "states": [{"id": s["id"], "name": s["name"], "value": s["phcs"]} for s in infra_states],
        "source": STATE_SOURCE,
    })
    indicators.append({
        "id": "chcs",
        "name": "Community Health Centres",
        "category": "infrastructure",
        "unit": "",
        "states": [{"id": s["id"], "name": s["name"], "value": s["chcs"]} for s in infra_states],
        "source": STATE_SOURCE,
    })
    indicators.append({
        "id": "sub_centres",
        "name": "Sub-Centres",
        "category": "infrastructure",
        "unit": "",
        "states": [{"id": s["id"], "name": s["name"], "value": s["subCentres"]} for s in infra_states],
        "source": STATE_SOURCE,
    })

    # Immunization
    indicators.append({
        "id": "full_immunization",
        "name": "Full Immunization Coverage",
        "category": "immunization",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["fullImmunization"]} for s in imm_states],
        "source": "NFHS-6 (2023-24)",
    })
    indicators.append({
        "id": "bcg_coverage",
        "name": "BCG Coverage",
        "category": "immunization",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["bcg"]} for s in imm_states],
        "source": "NFHS-6 (2023-24)",
    })
    indicators.append({
        "id": "measles_coverage",
        "name": "Measles/MR Coverage",
        "category": "immunization",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["measles"]} for s in imm_states],
        "source": "NFHS-6 (2023-24)",
    })
    indicators.append({
        "id": "dpt3_coverage",
        "name": "DPT/Pentavalent 3rd Dose Coverage",
        "category": "immunization",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["dpt3"]} for s in imm_states],
        "source": "NFHS-6 (2023-24)",
    })

    return {
        "year": SURVEY_YEAR,
        "indicators": indicators,
    }


def _build_glossary() -> dict:
    return {
        "domain": "healthcare",
        "year": SURVEY_YEAR,
        "terms": [
            {
                "id": "phc",
                "term": "Primary Health Centre (PHC)",
                "simple": "A government clinic meant to serve 30,000 people, or 20,000 in hilly and tribal areas.",
                "detail": "PHCs are the first contact point between the village community and the medical officer. India had 32,411 PHCs on 31 March 2025: 25,886 rural and 6,525 urban. A PHC has 4 to 6 beds. Source: Health Dynamics of India 2024-25, Ministry of Health and Family Welfare.",
                "inContext": "India has 32,411 PHCs (31 March 2025, Health Dynamics of India 2024-25).",
                "relatedTerms": ["chc", "sub-centre", "ayushman-bharat"],
            },
            {
                "id": "chc",
                "term": "Community Health Centre (CHC)",
                "simple": "A 30-bed government hospital meant to serve 1,20,000 people, or 80,000 in hilly and tribal areas.",
                "detail": "CHCs take referrals from PHCs and should have specialist doctors. India had 6,492 CHCs on 31 March 2025: 5,663 rural and 829 urban. Only 249 of them, about 4%, had all four specialists in post: a surgeon, an obstetrician, a physician and a paediatrician. Source: Health Dynamics of India 2024-25, health ministry.",
                "inContext": "India has 6,492 CHCs. Only 249 have all four specialists in post (31 March 2025).",
                "relatedTerms": ["phc", "district-hospital"],
            },
            {
                "id": "sub-centre",
                "term": "Sub-Centre (SC)",
                "simple": "The most basic government health facility, meant to serve 5,000 people, or 3,000 in hilly and tribal areas.",
                "detail": "India had 1,76,021 sub-centres on 31 March 2025: 1,68,364 rural and 7,657 urban. Health workers there give vaccines, care during pregnancy, family planning help and basic medicines. A rural sub-centre covers 5,398 people on average. Source: Health Dynamics of India 2024-25, health ministry.",
                "inContext": "India has 1,76,021 sub-centres (31 March 2025).",
                "relatedTerms": ["phc", "ayushman-bharat"],
            },
            {
                "id": "oop-expenditure",
                "term": "Out-of-Pocket Expenditure (OOP)",
                "simple": "Healthcare costs paid directly by patients from their own pockets, without insurance or government coverage.",
                "detail": "Indians paid about 50% of the country's running health costs from their own pockets in 2024. The average across 194 countries was 30%, and only 26 had a higher share (World Health Organization, December 2026). India's own National Health Accounts put it at 42.7% for 2023-24, because they divide by total spending, which includes buildings and equipment. A 2018 study in BMJ Open estimated that health costs pushed about 5.5 crore Indians into poverty in 2011-12.",
                "inContext": "India: about 50% in 2024 (WHO), or 42.7% in 2023-24 in India's own accounts.",
                "relatedTerms": ["health-expenditure", "ayushman-bharat"],
            },
            {
                "id": "health-expenditure",
                "term": "Health Expenditure (% of GDP)",
                "simple": "How much of the country's total economic output is spent on healthcare from all sources.",
                "detail": "India spent 2.9% of GDP on health in 2024, from all sources. The government's part was 1.0% of GDP. The average country spent 6.7% in all and 3.8% through government; the US spent 17.2%, the UK 11.1% and China 5.4% (World Health Organization, December 2026). These count running costs only. India's own accounts, which add buildings and equipment, give 3.29% of GDP for 2023-24. The National Health Policy 2017 set a target of 2.5% of GDP for government health spending by 2025.",
                "inContext": "India: 2.9% of GDP in 2024, 1.0% through government. Average country: 6.7% and 3.8% (WHO).",
                "relatedTerms": ["oop-expenditure", "ayushman-bharat"],
            },
            {
                "id": "ayushman-bharat",
                "term": "Ayushman Bharat (PM-JAY)",
                "simple": "A government health insurance scheme that covers hospital care up to ₹5 lakh per family per year.",
                "detail": "Launched in 2018. It covers about 12 crore families, roughly the poorer 40% of the country, and since 2024 everyone aged 70 and over. Treatment is cashless at listed public and private hospitals. It had paid for 12.69 crore hospital stays worth ₹1.92 lakh crore by 30 June 2026 (Press Information Bureau). It does not cover ordinary visits to a doctor.",
                "inContext": "Covers about 12 crore families, ₹5 lakh per family per year. 12.69 crore hospital stays by June 2026.",
                "relatedTerms": ["oop-expenditure", "phc"],
            },
            {
                "id": "tb-incidence",
                "term": "TB Incidence",
                "simple": "The number of new tuberculosis cases per 100,000 people per year.",
                "detail": "India had about 27 lakh new TB cases in 2024, 187 for every lakh people. That is about a quarter of the world's cases and the most of any country. About 1.3 lakh of them were drug-resistant. India had set itself a target of ending TB by 2025, five years ahead of the global goal. Source: World Health Organization estimates.",
                "inContext": "India: 187 new TB cases per lakh people in 2024, about a quarter of the world's total.",
                "relatedTerms": ["disease-burden"],
            },
            {
                "id": "hospital-beds",
                "term": "Hospital Beds per 1,000 Population",
                "simple": "The number of hospital beds available for every 1,000 people in the country.",
                "detail": "India has about 0.75 government beds per 1,000 people that anyone can use, counting health centres, hospitals, medical colleges and central institutes such as AIIMS (31 March 2025, Health Dynamics of India 2024-25, health ministry). Nobody publishes a regular count of private beds. The World Health Organization uses one count of about 22.6 lakh beds in all, or about 1.6 per 1,000, and repeats it for every year from 2000 to 2021. State gaps are wide: Tamil Nadu has 166 government beds per lakh people and Bihar has 31. The WHO sets no global norm for beds.",
                "inContext": "India: 0.75 government beds per 1,000 people (31 March 2025).",
                "relatedTerms": ["phc", "chc", "health-expenditure"],
            },
            {
                "id": "physicians-per-1000",
                "term": "Physicians per 1,000 Population",
                "simple": "The number of registered medical doctors for every 1,000 people.",
                "detail": "India had 13.86 lakh registered doctors in 2024, about 10 for every 10,000 people. The world figure is 18 (World Health Organization). Registered is not the same as practising: some have retired, moved abroad or stopped. Doctors in state government facilities are a much smaller group: 23.5 per lakh people in Kerala and 4.3 in Bihar (31 March 2025, Health Dynamics of India 2024-25, health ministry).",
                "inContext": "India: about 10 registered doctors per 10,000 people in 2024. World: 18.",
                "relatedTerms": ["hospital-beds", "phc"],
            },
            {
                "id": "immunization",
                "term": "Universal Immunization Programme (UIP)",
                "simple": "India's national programme providing free vaccines to all children and pregnant women.",
                "detail": "The programme gives free vaccines against 12 diseases, some of them only in the regions that need them. Full immunization among children aged 12-23 months rose from 62% (NFHS-4, 2015-16) to 76% (NFHS-5, 2019-21) and 83% (NFHS-6, 2023-24).",
                "inContext": "Full immunization: 83% nationally (NFHS-6). Range: 64% (Nagaland) to 94% (Goa).",
                "relatedTerms": ["phc", "disease-burden"],
            },
            {
                "id": "disease-burden",
                "term": "Disease Burden",
                "simple": "The overall impact of diseases on a population, measured in deaths, disability, and economic cost.",
                "detail": "Infections such as TB, malaria and diarrhoea are falling in India, while heart disease, diabetes, cancer and lung disease are rising and now cause more deaths. India still has about a quarter of the world's new TB cases, so its health system has to deal with both at once.",
                "inContext": "Lifestyle diseases now cause more deaths than infections, but India still has about a quarter of the world's TB cases.",
                "relatedTerms": ["tb-incidence", "immunization"],
            },
            {
                "id": "health-dynamics",
                "term": "Health Dynamics of India",
                "simple": "The health ministry's yearly count of government health centres, hospitals, beds and staff in every state.",
                "detail": "It was called Rural Health Statistics until 2021-22. The 2024-25 edition gives the position on 31 March 2025 and is the source for the state figures on this site. It covers government facilities only.",
                "inContext": "Source of the state figures for beds, health centres and government doctors.",
                "relatedTerms": ["phc", "hospital-beds", "physicians-per-1000"],
            },
            {
                "id": "nfhs",
                "term": "NFHS (National Family Health Survey)",
                "simple": "India's largest household health survey, covering reproductive health, nutrition, and immunization across all states.",
                "detail": "NFHS is conducted by IIPS (Mumbai) with support from ICF International. NFHS-6 (2023-24) surveyed about 6.7 lakh households across all states/UTs except Manipur. It's the gold standard for district-level health data in India — used for planning, monitoring, and international comparisons (part of the global DHS programme). Data covers fertility, family planning, infant/child mortality, nutrition, immunization, HIV, and domestic violence.",
                "inContext": "NFHS-6: 6.7 lakh households. Provides district-level health data for all India (Manipur not surveyed).",
                "relatedTerms": ["immunization", "disease-burden"],
            },
        ],
    }


if __name__ == "__main__":
    run_healthcare_pipeline()
