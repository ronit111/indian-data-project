"""
Crime & Safety Data Pipeline — main entry point.

Stages:
  1. FETCH   — Curated NCRB/MoRTH/BPRD data + World Bank homicide rate
  2. TRANSFORM — Build output schemas from curated constants + WB data
  3. VALIDATE — Pydantic model checks
  4. PUBLISH — Write JSON to public/data/crime/

Data sources:
  - NCRB "Crime in India 2024": IPC/SLL crimes, crimes against women,
    cybercrime, justice system disposal
  - MoRTH "Road Accidents in India 2024": Road fatalities, causes
  - BPRD "Data on Police Organisations (as on 01.01.2024)": Police strength, vacancies
  - I4C / cybercrime.gov.in: Complaint portal context
  - World Bank: Intentional homicide rate (VC.IHR.PSRC.P5)

Coverage: 2014–2024 (curated), 1990–2022 (World Bank homicide rate)
"""

import logging
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.crime.sources.curated import (
    NATIONAL_CRIME_TREND,
    IPC_CRIME_COMPOSITION,
    STATE_CRIME_RATES,
    WOMEN_CRIME_TREND,
    WOMEN_CRIME_TYPES,
    STATE_WOMEN_CRIME_RATES,
    ROAD_ACCIDENT_TREND,
    ROAD_ACCIDENT_CAUSES,
    STATE_ROAD_FATALITIES,
    CYBERCRIME_TREND,
    CYBERCRIME_TYPES,
    I4C_CONTEXT,
    POLICE_NATIONAL,
    STATE_POLICE_RATIO,
    JUSTICE_PIPELINE,
    TRIAL_DURATION,
    NATIONAL_TOTALS,
)
from src.crime.sources.world_bank import fetch_world_bank_data
from src.crime.transform.overview import build_overview
from src.crime.transform.women_safety import build_women_safety
from src.crime.transform.road_accidents import build_road_accidents
from src.crime.transform.cybercrime import build_cybercrime
from src.crime.transform.police import build_police
from src.crime.transform.justice import build_justice
from src.crime.validate.schemas import (
    CrimeSummary,
    CrimeOverviewData,
    WomenSafetyData,
    RoadAccidentData,
    CybercrimeData,
    PoliceData,
    JusticeData,
    CrimeIndicatorsData,
    GlossaryData,
)
from src.publish.writer import publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("crime-pipeline")

SURVEY_YEAR = "2025-26"


def run_crime_pipeline():
    logger.info("=" * 60)
    logger.info(f"Crime & Safety Data Pipeline — {SURVEY_YEAR}")
    logger.info("=" * 60)

    # ── Stage 1: FETCH ─────────────────────────────────────────────
    logger.info("Stage 1: FETCH")
    logger.info("  Curated: NCRB Crime in India 2024")
    logger.info(f"    National trend: {len(NATIONAL_CRIME_TREND)} years")
    logger.info(f"    State crime rates: {len(STATE_CRIME_RATES)} states")
    logger.info(f"    Women crime trend: {len(WOMEN_CRIME_TREND)} years")
    logger.info(f"    Road accident trend: {len(ROAD_ACCIDENT_TREND)} years")
    logger.info(f"    Cybercrime trend: {len(CYBERCRIME_TREND)} years")
    logger.info(f"    Police state ratios: {len(STATE_POLICE_RATIO)} states")

    # World Bank: intentional homicide rate (long-run context)
    logger.info("  Fetching World Bank homicide rate...")
    wb_data = fetch_world_bank_data(start_year=1990, end_year=2025)
    homicide_data = wb_data.get("homicideRate", [])
    logger.info(f"    Homicide rate: {len(homicide_data)} data points")

    # ── Stage 2: TRANSFORM ─────────────────────────────────────────
    logger.info("Stage 2: TRANSFORM")

    overview_data = build_overview(
        NATIONAL_CRIME_TREND, IPC_CRIME_COMPOSITION,
        STATE_CRIME_RATES, homicide_data, SURVEY_YEAR,
    )
    women_data = build_women_safety(
        WOMEN_CRIME_TREND, WOMEN_CRIME_TYPES,
        STATE_WOMEN_CRIME_RATES, SURVEY_YEAR,
    )
    road_data = build_road_accidents(
        ROAD_ACCIDENT_TREND, ROAD_ACCIDENT_CAUSES,
        STATE_ROAD_FATALITIES, SURVEY_YEAR,
    )
    cyber_data = build_cybercrime(
        CYBERCRIME_TREND, CYBERCRIME_TYPES,
        I4C_CONTEXT, SURVEY_YEAR,
    )
    police_data = build_police(
        POLICE_NATIONAL, STATE_POLICE_RATIO, SURVEY_YEAR,
    )
    justice_data = build_justice(
        JUSTICE_PIPELINE, TRIAL_DURATION, NATIONAL_CRIME_TREND[-1]["ipc"], SURVEY_YEAR,
    )
    summary_data = _build_summary(justice_data)
    indicators_data = _build_indicators()
    glossary_data = _build_glossary()

    # ── Stage 3: VALIDATE ──────────────────────────────────────────
    logger.info("Stage 3: VALIDATE")
    errors = []

    validations = [
        ("summary.json", CrimeSummary, summary_data),
        ("overview.json", CrimeOverviewData, overview_data),
        ("women-safety.json", WomenSafetyData, women_data),
        ("road-accidents.json", RoadAccidentData, road_data),
        ("cybercrime.json", CybercrimeData, cyber_data),
        ("police.json", PoliceData, police_data),
        ("justice.json", JusticeData, justice_data),
        ("indicators.json", CrimeIndicatorsData, indicators_data),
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

    # ── Stage 4: PUBLISH ───────────────────────────────────────────
    logger.info("Stage 4: PUBLISH")
    outputs = {
        f"crime/{SURVEY_YEAR}/summary.json": summary_data,
        f"crime/{SURVEY_YEAR}/overview.json": overview_data,
        f"crime/{SURVEY_YEAR}/women-safety.json": women_data,
        f"crime/{SURVEY_YEAR}/road-accidents.json": road_data,
        f"crime/{SURVEY_YEAR}/cybercrime.json": cyber_data,
        f"crime/{SURVEY_YEAR}/police.json": police_data,
        f"crime/{SURVEY_YEAR}/justice.json": justice_data,
        f"crime/{SURVEY_YEAR}/indicators.json": indicators_data,
        f"crime/{SURVEY_YEAR}/glossary.json": glossary_data,
    }

    paths = publish_all(outputs)
    # Provenance sidecar: recomputes integrity checks against the
    # JSONs just published; a failing check aborts the run (fail-closed).
    from src.publish.provenance import publish_provenance
    publish_provenance("crime", SURVEY_YEAR)
    logger.info(f"Published {len(paths)} files")

    logger.info("=" * 60)
    logger.info("Crime & Safety pipeline complete!")
    logger.info("=" * 60)


def _build_summary(justice: dict) -> dict:
    return {
        "year": SURVEY_YEAR,
        "totalCrimes": NATIONAL_TOTALS["totalCrimes"],
        "crimeRate": NATIONAL_TOTALS["crimeRate"],
        "roadDeaths": NATIONAL_TOTALS["roadDeaths"],
        "chargesheetRatePct": NATIONAL_TOTALS["chargesheetRatePct"],
        "convictionRatePct": NATIONAL_TOTALS["convictionRatePct"],
        "convictionsPer100IpcCases": justice["funnel"]["convictionsPer100IpcCases"],
        "womenCrimes": NATIONAL_TOTALS["womenCrimes"],
        "cybercrimes": NATIONAL_TOTALS["cybercrimes"],
        "policeRatioActual": NATIONAL_TOTALS["policeRatioActual"],
        "dataYear": NATIONAL_TOTALS["dataYear"],
        "lastUpdated": date.today().isoformat(),
        "source": "NCRB Crime in India 2024 + MoRTH 2024 + BPRD (as on 01.01.2024)",
    }


def _build_indicators() -> dict:
    """Build state-level indicators for the Explorer page."""
    indicators = []

    # Crime rate per lakh population
    indicators.append({
        "id": "crime_rate",
        "name": "Crime Rate (per lakh population)",
        "category": "overall",
        "unit": "per lakh",
        "states": [
            {"id": s["id"], "name": s["name"], "value": s["rate"]}
            for s in STATE_CRIME_RATES
        ],
        "source": "NCRB Crime in India 2024",
    })

    # Crimes against women rate per lakh women
    indicators.append({
        "id": "women_crime_rate",
        "name": "Crimes Against Women (per lakh women)",
        "category": "women-safety",
        "unit": "per lakh",
        "states": [
            {"id": s["id"], "name": s["name"], "value": s["rate"]}
            for s in STATE_WOMEN_CRIME_RATES
        ],
        "source": "NCRB Crime in India 2024",
    })

    # Road accident fatality rate per lakh population
    indicators.append({
        "id": "road_fatality_rate",
        "name": "Road Accident Fatality Rate (per lakh)",
        "category": "road-safety",
        "unit": "per lakh",
        "states": [
            {"id": s["id"], "name": s["name"], "value": s["rate"]}
            for s in STATE_ROAD_FATALITIES
        ],
        "source": "MoRTH Road Accidents in India 2024",
    })

    # Police-population ratio (actual per lakh)
    indicators.append({
        "id": "police_ratio",
        "name": "Police-Population Ratio (per lakh)",
        "category": "infrastructure",
        "unit": "per lakh",
        "states": [
            {"id": s["id"], "name": s["name"], "value": s["actual"]}
            for s in STATE_POLICE_RATIO
        ],
        "source": "BPRD Data on Police Organisations (as on 01.01.2024)",
    })

    # Police vacancy rate
    indicators.append({
        "id": "police_vacancy",
        "name": "Police Vacancy Rate",
        "category": "infrastructure",
        "unit": "%",
        "states": [
            {
                "id": s["id"],
                "name": s["name"],
                "value": round(
                    (1 - s["actual"] / s["sanctioned"]) * 100, 1
                ) if s["sanctioned"] > 0 else 0,
            }
            for s in STATE_POLICE_RATIO
        ],
        "source": "BPRD Data on Police Organisations (as on 01.01.2024)",
    })

    return {
        "year": SURVEY_YEAR,
        "indicators": indicators,
    }


def _build_glossary() -> dict:
    return {
        "domain": "crime",
        "year": SURVEY_YEAR,
        "terms": [
            {
                "id": "ipc",
                "term": "Indian Penal Code (IPC)",
                "simple": "India's main criminal law, covering offences like murder, theft, assault, and fraud. Replaced by the Bharatiya Nyaya Sanhita (BNS) in 2024.",
                "detail": "The IPC was enacted in 1860 during British rule and was India's main criminal code for 164 years. The Bharatiya Nyaya Sanhita (BNS, 2023) replaced it on 1 July 2024. NCRB's 2024 report therefore counts offences up to 30 June under the IPC and later ones under the BNS, and adds the two together. That total was 35.4 lakh cases, 60.2% of all registered crimes. Some heads changed with the law: simple hurt is no longer counted from July, and snatching became an offence of its own.",
                "inContext": "35.4 lakh IPC/BNS crimes in 2024 (60.2% of the total): 19.0 lakh under the IPC, 16.4 lakh under the BNS.",
                "relatedTerms": ["sll", "fir", "cognizable"],
            },
            {
                "id": "sll",
                "term": "Special & Local Laws (SLL)",
                "simple": "Crimes under specific laws like NDPS (drugs), Arms Act, SC/ST Act, POCSO, and state-level regulations — separate from the main IPC.",
                "detail": "SLL crimes are offences under laws other than the IPC and the BNS. Major SLL categories include: NDPS Act (narcotics), Arms Act, SC/ST (Prevention of Atrocities) Act, POCSO (child sexual offences), IT Act (cybercrime), Excise Act, Gambling Act, and various state-specific laws. SLL crimes made up 39.8% of total cognizable crimes in 2024 (23.4 lakh cases). Some laws like POCSO carry stricter penalties than the equivalent IPC or BNS sections.",
                "inContext": "23.4 lakh SLL crimes in 2024 (39.8% of total). Includes NDPS, Arms Act, POCSO, IT Act.",
                "relatedTerms": ["ipc", "pocso"],
            },
            {
                "id": "fir",
                "term": "First Information Report (FIR)",
                "simple": "The official document filed at a police station when a cognizable crime is reported. It starts the legal process.",
                "detail": "An FIR is filed under Section 154 of CrPC (now Section 173 of BNSS) when information about a cognizable offence reaches the police. Filing an FIR is mandatory — refusal is punishable. The FIR captures the complainant's statement, the nature of the crime, and known details. It triggers investigation and is the basis for NCRB crime statistics. Zero FIRs (filed at any station regardless of jurisdiction) were introduced to reduce victims being turned away. E-FIR filing is available in some states.",
                "inContext": "58.9 lakh cases registered in 2024. A Zero FIR can be filed at any police station.",
                "relatedTerms": ["cognizable", "chargesheet"],
            },
            {
                "id": "cognizable",
                "term": "Cognizable Offence",
                "simple": "A serious crime where police can arrest without a warrant and must register an FIR. Murder, theft, and assault are cognizable.",
                "detail": "Cognizable offences are listed in the First Schedule of CrPC. Police have the authority (and obligation) to investigate without a magistrate's order. Non-cognizable offences (like minor fights or defamation) require a magistrate's permission for investigation and cannot lead to arrest without a warrant. NCRB statistics primarily cover cognizable crimes because these generate FIRs. The cognizable/non-cognizable distinction affects police responsiveness — victims of non-cognizable offences often face reluctance from police to act.",
                "inContext": "All NCRB crime data is FIR-based, covering cognizable offences only.",
                "relatedTerms": ["fir", "ipc"],
            },
            {
                "id": "chargesheet",
                "term": "Chargesheet (Charge Sheet)",
                "simple": "A police report filed in court after investigation, formally accusing someone of a crime with evidence. Also called a 'final report.'",
                "detail": "After investigation, police file a chargesheet (Section 173 CrPC / Section 193 BNSS) if they find sufficient evidence, or a closure report if not. The chargesheet includes charges, evidence, witness statements, and forensic reports. In 2024, the chargesheet rate for IPC/BNS crimes was 72.1%, so about 28% of the cases police finished were closed without charges. A high chargesheet rate shows investigations being completed, not necessarily justice, since chargesheeted cases still wait for trial. The chargesheet must be filed within 60 to 90 days, depending on how serious the offence is, or the accused can claim default bail.",
                "inContext": "72.1% chargesheet rate in 2024. Filed within 60-90 days, or the accused can claim default bail.",
                "relatedTerms": ["fir", "conviction-rate"],
            },
            {
                "id": "conviction-rate",
                "term": "Conviction Rate",
                "simple": "The percentage of completed trials that result in the accused being found guilty. India's rate is about 53%.",
                "detail": "Conviction rate = (cases convicted / cases in which trials were completed) × 100. India's 53.3% rate for IPC/BNS crimes (2024) counts only completed trials, not the large pending backlog. Rates vary widely by crime. In 2024 they were high under the NDPS Act (81.9%) and the Excise Act (80.6%), and low for rape (24.4%) and kidnapping and abduction (26.8%). They also vary by state.",
                "inContext": "53.3% for IPC/BNS crimes in 2024 (8,45,098 of 15.8 lakh completed trials).",
                "relatedTerms": ["chargesheet", "pendency"],
            },
            {
                "id": "pendency",
                "term": "Case Pendency",
                "simple": "Cases stuck in the court system waiting for trial. About 1.66 crore IPC/BNS cases were pending at the end of 2024.",
                "detail": "Pendency is the backlog of cases awaiting disposal. In 2024, 90.3% of all IPC/BNS cases before the courts were still pending at year-end (about 1.66 crore cases). Of these, 36.2% had waited more than three years and 2.4% more than ten. India has about 22 sanctioned judges per million people; the Law Commission recommended 50. The National Judicial Data Grid (NJDG) tracks pendency in real time.",
                "inContext": "About 1.66 crore IPC/BNS cases pending (90.3%). 15.8 lakh trials completed in 2024. 22 judges per million people.",
                "relatedTerms": ["conviction-rate", "chargesheet"],
            },
            {
                "id": "pocso",
                "term": "POCSO Act",
                "simple": "The Protection of Children from Sexual Offences Act (2012) — a special law for crimes against children under 18.",
                "detail": "POCSO was enacted in 2012 to address child sexual abuse with gender-neutral provisions. It covers penetrative assault, sexual assault, sexual harassment, and pornography involving children. Key features: child-friendly procedures (no repeated questioning, in-camera trials, identity protection), mandatory reporting, and, for the main offences, a presumption against the accused unless they prove otherwise. Special courts are meant to complete trials within one year as far as possible. In 2024, 32.3% of completed POCSO trials ended in conviction, and 2.87 lakh cases were pending.",
                "inContext": "Gender-neutral. Mandatory reporting. 32.3% conviction rate in 2024.",
                "relatedTerms": ["sll", "conviction-rate"],
            },
            {
                "id": "ncrb",
                "term": "National Crime Records Bureau (NCRB)",
                "simple": "The government agency that collects, analyzes, and publishes crime data for all of India.",
                "detail": "NCRB was established in 1986 under the Ministry of Home Affairs. It publishes the annual 'Crime in India' report — the most comprehensive source of crime statistics in the country. NCRB collects data from all state police forces, compiles it, and produces state-wise, crime-wise, and demographic breakdowns. Limitations: data is FIR-based (underreporting is significant), there's typically a 1-2 year publication lag, and definitions/classifications occasionally change between years. NCRB also maintains the Crime and Criminal Tracking Network & Systems (CCTNS).",
                "inContext": "Publishes 'Crime in India' annually. FIR-based data since 1953. 1-2 year lag.",
                "relatedTerms": ["fir", "ipc", "sll"],
            },
            {
                "id": "crime-rate",
                "term": "Crime Rate",
                "simple": "The number of crimes per 1 lakh (100,000) population. Makes crime numbers comparable across states of different sizes.",
                "detail": "Crime rate = (total cognizable crimes / mid-year population) × 100,000. It normalizes for population, making states comparable. India's overall crime rate was 418.9 in 2024. Kerala's rate (1,389) is the highest, which largely reflects how readily cases are registered there. Bihar's rate (273) is low, partly because fewer crimes are reported. Crime rate is limited: it doesn't capture severity (one murder counts the same as one theft), underreporting, or demographic factors. Always read it alongside reporting culture, police coverage, and urbanization.",
                "inContext": "India: 418.9 per lakh (2024). Kerala: 1,389. Bihar: 273.",
                "relatedTerms": ["ncrb", "cognizable"],
            },
            {
                "id": "dowry-death",
                "term": "Dowry Death (Section 304B IPC)",
                "simple": "Death of a woman within 7 years of marriage due to dowry harassment — treated as murder under Indian law.",
                "detail": "Section 304B IPC (now Section 80 BNS) defines dowry death: if a woman dies within 7 years of marriage under unnatural circumstances, and it's shown she was subjected to cruelty or harassment for dowry, the husband or in-laws are presumed to have caused it. Punishment: 7 years to life imprisonment. In 2024, 5,737 dowry deaths were registered, about 16 a day. The Dowry Prohibition Act (1961) criminalizes giving and taking dowry. Uttar Pradesh (2,038) and Bihar (1,078) recorded more than half of the cases.",
                "inContext": "5,737 cases in 2024 (about 16 a day). Uttar Pradesh and Bihar recorded more than half.",
                "relatedTerms": ["ipc", "fir"],
            },
            {
                "id": "morth",
                "term": "MoRTH (Ministry of Road Transport & Highways)",
                "simple": "The central ministry responsible for road safety policy. Publishes the annual 'Road Accidents in India' report.",
                "detail": "MoRTH compiles road accident data from the police departments of every state and union territory. In 2024 it counted 4.88 lakh accidents, 1.77 lakh deaths and 4.71 lakh injuries. That is 12.6 deaths for every lakh people. Over-speeding was recorded in 70.7% of accidents. The 2024 report also revised the counts for 2015 to 2020. The Motor Vehicles (Amendment) Act 2019 raised penalties for traffic violations.",
                "inContext": "1.77 lakh road deaths in 2024, or 12.6 per lakh people.",
                "relatedTerms": ["ncrb"],
            },
            {
                "id": "i4c",
                "term": "I4C (Indian Cyber Crime Coordination Centre)",
                "simple": "A government portal (cybercrime.gov.in) where citizens can report cybercrimes online — separate from filing an FIR.",
                "detail": "I4C was set up by MHA in 2020 to coordinate cybercrime response across states. The portal (cybercrime.gov.in) allows online complaint filing for financial fraud, women/child-related cybercrimes, and other cybercrimes. From 2021 to 2025 it received more than 65.89 lakh financial fraud complaints, reporting losses of over ₹55,050 crore. Police registered about 1.96 lakh FIRs from them, or 3 in every 100 (Ministry of Home Affairs, Lok Sabha reply, July 2026). I4C also operates a toll-free helpline (1930) for financial fraud, which has recovered hundreds of crores through quick intervention.",
                "inContext": "65.89 lakh fraud complaints, 1.96 lakh FIRs (2021–2025). Helpline: 1930.",
                "relatedTerms": ["ncrb", "fir"],
            },
            {
                "id": "bprd",
                "term": "BPRD (Bureau of Police Research & Development)",
                "simple": "A government research body that publishes data on police strength, infrastructure, and modernization across all states.",
                "detail": "BPRD was established in 1970 under MHA. It publishes the annual 'Data on Police Organisations' report — the definitive source for police workforce statistics. Key metrics: sanctioned vs actual strength (21.5% vacancy as on 01.01.2024), police-population ratios by state, women in police (12.6%), training infrastructure, and technology adoption. BPRD also runs training programs and conducts research on policing challenges. States have sanctioned 197 police per lakh people; the actual figure is 155, and in Bihar it is 80.",
                "inContext": "21.5% police vacancy (01.01.2024). 197 sanctioned per lakh people, 155 in place. Bihar: 80.",
                "relatedTerms": ["ncrb", "i4c"],
            },
            {
                "id": "kerala-paradox",
                "term": "Kerala Paradox (Reporting Effect)",
                "simple": "Kerala has India's highest crime rate, but a high rate often means more crimes are registered, not that a place is less safe.",
                "detail": "Kerala's crime rate (1,389 per lakh in 2024) is about 3.3 times the national average. Crime rates count registered cases, so they rise when people report more and police register more. Kerala's police filed chargesheets in 97.7% of the cases they finished, against 80.3% nationally. States like Bihar (273) have low rates partly because fewer crimes reach a police station, and Bihar has fewer police per person (80 per lakh against 155 nationally). Crime rate alone is a poor measure of safety.",
                "inContext": "Kerala: 1,389 per lakh, with 97.7% chargesheeting. Bihar: 273.",
                "relatedTerms": ["crime-rate", "ncrb"],
            },
        ],
    }


if __name__ == "__main__":
    run_crime_pipeline()
