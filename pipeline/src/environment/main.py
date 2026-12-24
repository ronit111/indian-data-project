"""
Environment Data Pipeline — main entry point.

Stages:
  1. FETCH   — MOSPI Energy API + World Bank API + curated FSI/CEA/CWC/CGWB data
  2. TRANSFORM — Build output schemas from raw data
  3. VALIDATE — Pydantic model checks
  4. PUBLISH — Write JSON to public/data/environment/

Data source priority:
  - Energy supply: MOSPI Energy API (primary) → curated CEA data (fallback)
  - Air quality: World Bank PM2.5 annual-mean series only (curated CPCB
    annual-AQI tables were removed as untraceable — see sources/curated.py)
  - Forest: World Bank + curated ISFR
  - Water: Curated CWC/CGWB

Note: CPCB data.gov.in API provides real-time readings only (no annual
averages), so this pipeline publishes no AQI statistics; live city AQI is
CPCB's National AQI portal's job.
"""

import logging
import sys
from datetime import date
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from src.environment.sources.world_bank import fetch_multiple
from src.environment.sources.mospi_energy import fetch_energy_supply
from src.environment.sources.curated import (
    CPCB_AQI_STATES,
    CPCB_AQI_CITIES,
    FSI_FOREST_STATES,
    CEA_ENERGY_MIX,
    CWC_RESERVOIR_STORAGE,
    CWC_ALL_INDIA,
    CWC_BULLETIN_DATE,
    CGWB_GROUNDWATER_STATES,
    CGWB_NATIONAL,
    NATIONAL_TOTALS,
)
from src.environment.transform.air_quality import build_air_quality
from src.environment.transform.forest import build_forest
from src.environment.transform.energy import build_energy
from src.environment.transform.water import build_water
from src.environment.validate.schemas import (
    EnvironmentSummary,
    AirQualityData,
    ForestData,
    EnergyData,
    WaterData,
    EnvironmentIndicatorsData,
    GlossaryData,
)
from src.publish.writer import publish_all

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("environment-pipeline")

SURVEY_YEAR = "2025-26"


def run_environment_pipeline():
    logger.info("=" * 60)
    logger.info(f"Environment Data Pipeline — {SURVEY_YEAR}")
    logger.info("=" * 60)

    # ── Stage 1: FETCH ──────────────────────────────────────────────
    logger.info("Stage 1: FETCH")

    # 1a. MOSPI Energy API (primary for energy supply data)
    logger.info("  Fetching MOSPI Energy API...")
    mospi_energy = fetch_energy_supply()
    if mospi_energy:
        logger.info(f"  MOSPI Energy: {len(mospi_energy)} commodities (primary)")
    else:
        logger.info("  MOSPI Energy: unavailable, using curated CEA data")

    # 1b. World Bank
    logger.info("  Fetching 11 indicators from World Bank API...")
    wb_data = fetch_multiple()
    logger.info(f"  World Bank: {sum(len(v) for v in wb_data.values())} total data points")

    # 1c. Curated sources
    logger.info(f"  Curated: {len(CPCB_AQI_STATES)} CPCB state AQI entries")
    logger.info(f"  Curated: {len(CPCB_AQI_CITIES)} CPCB city AQI entries")
    logger.info(f"  Curated: {len(FSI_FOREST_STATES)} FSI state forest entries")
    logger.info(f"  Curated: {len(CEA_ENERGY_MIX)} CEA capacity years")
    logger.info(f"  Curated: {len(CWC_RESERVOIR_STORAGE)} CWC reservoir regions")
    logger.info(f"  Curated: {len(CGWB_GROUNDWATER_STATES)} CGWB groundwater states")

    # ── Stage 2: TRANSFORM ──────────────────────────────────────────
    logger.info("Stage 2: TRANSFORM")

    air_quality_data = build_air_quality(wb_data, CPCB_AQI_STATES, CPCB_AQI_CITIES, SURVEY_YEAR)
    forest_data = build_forest(wb_data, FSI_FOREST_STATES, SURVEY_YEAR)
    energy_data = build_energy(wb_data, CEA_ENERGY_MIX, SURVEY_YEAR, mospi_energy=mospi_energy)
    water_data = build_water(
        CWC_RESERVOIR_STORAGE, CWC_ALL_INDIA, CWC_BULLETIN_DATE,
        CGWB_GROUNDWATER_STATES, CGWB_NATIONAL, SURVEY_YEAR,
    )
    summary_data = _build_summary(wb_data)
    indicators_data = _build_indicators()
    glossary_data = _build_glossary()

    # ── Stage 3: VALIDATE ───────────────────────────────────────────
    logger.info("Stage 3: VALIDATE")
    errors = []

    validations = [
        ("summary.json", EnvironmentSummary, summary_data),
        ("air-quality.json", AirQualityData, air_quality_data),
        ("forest.json", ForestData, forest_data),
        ("energy.json", EnergyData, energy_data),
        ("water.json", WaterData, water_data),
        ("indicators.json", EnvironmentIndicatorsData, indicators_data),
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
        f"environment/{SURVEY_YEAR}/summary.json": summary_data,
        f"environment/{SURVEY_YEAR}/air-quality.json": air_quality_data,
        f"environment/{SURVEY_YEAR}/forest.json": forest_data,
        f"environment/{SURVEY_YEAR}/energy.json": energy_data,
        f"environment/{SURVEY_YEAR}/water.json": water_data,
        f"environment/{SURVEY_YEAR}/indicators.json": indicators_data,
        f"environment/{SURVEY_YEAR}/glossary.json": glossary_data,
    }

    paths = publish_all(outputs)
    # Provenance sidecar: recomputes integrity checks against the
    # JSONs just published; a failing check aborts the run (fail-closed).
    from src.publish.provenance import publish_provenance
    publish_provenance("environment", SURVEY_YEAR)
    logger.info(f"Published {len(paths)} files")

    logger.info("=" * 60)
    logger.info("Environment pipeline complete!")
    logger.info("=" * 60)


def _latest(series: list[dict], fallback: float) -> float:
    """Latest point to one decimal, halves up; the curated figure if the API was down."""
    if not series:
        return fallback
    value = max(series, key=lambda p: p["year"])["value"]
    return float(Decimal(str(value)).quantize(Decimal("0.1"), ROUND_HALF_UP))


def _build_summary(wb_data: dict) -> dict:
    mix = CEA_ENERGY_MIX[-1]
    renewable = sum(mix[f] for f in ("hydro", "smallHydro", "solar", "wind", "biomass"))
    return {
        "year": SURVEY_YEAR,
        "co2PerCapita": _latest(wb_data.get("co2_per_capita", []), NATIONAL_TOTALS["co2PerCapita"]),
        "forestPct": NATIONAL_TOTALS["forestPct"],
        "renewablesPct": round(renewable / mix["total"] * 100, 1),
        "pm25": _latest(wb_data.get("pm25", []), NATIONAL_TOTALS["pm25"]),
        "coalPct": round(mix["coal"] / mix["total"] * 100, 1),
        "ghgTotal": _latest(wb_data.get("ghg_total", []), NATIONAL_TOTALS["ghgTotal"]),
        "lastUpdated": date.today().isoformat(),
        "source": "World Bank + ISFR 2023 + CEA + CWC + CGWB",
    }


def _build_indicators() -> dict:
    indicators = []

    # Air Quality: state-wise annual-AQI indicator removed — CPCB does not
    # publish annual state-level AQI (the source table was untraceable). The
    # World Bank PM2.5 annual-mean series remains in air-quality.json.

    # Forest
    indicators.append({
        "id": "forest_cover_pct",
        "name": "Forest Cover (% of Geographic Area)",
        "category": "forest",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": s["pctGeographicArea"]} for s in FSI_FOREST_STATES],
        "source": "ISFR 2023",
    })
    indicators.append({
        "id": "forest_cover_km2",
        "name": "Forest Cover (km²)",
        "category": "forest",
        "unit": "km²",
        "states": [{"id": s["id"], "name": s["name"], "value": s["forestCoverKm2"]} for s in FSI_FOREST_STATES],
        "source": "ISFR 2023",
    })
    indicators.append({
        "id": "forest_change",
        "name": "Forest Cover Change from ISFR 2021",
        "category": "forest",
        "unit": "km²",
        "states": [{"id": s["id"], "name": s["name"], "value": s["changeKm2"]} for s in FSI_FOREST_STATES],
        "source": "ISFR 2023",
    })

    # Water
    indicators.append({
        "id": "groundwater_stage",
        "name": "Groundwater Extraction (% of what can be drawn in a year)",
        "category": "water",
        "unit": "%",
        "states": [{"id": s["id"], "name": s["name"], "value": round(s["stagePct"], 1)} for s in CGWB_GROUNDWATER_STATES],
        "source": "CGWB 2025",
    })

    return {
        "year": SURVEY_YEAR,
        "indicators": indicators,
    }


def _build_glossary() -> dict:
    return {
        "domain": "environment",
        "year": SURVEY_YEAR,
        "terms": [
            {
                "id": "aqi",
                "term": "Air Quality Index (AQI)",
                "simple": "A number from 0-500 that tells you how clean or polluted the air is. Higher means worse.",
                "detail": "India uses a 6-category AQI: Good (0-50), Satisfactory (51-100), Moderate (101-200), Poor (201-300), Very Poor (301-400), Severe (401-500). It considers 8 pollutants: PM10, PM2.5, NO2, SO2, CO, O3, NH3, Pb. The AQI is based on the worst-performing pollutant — if PM2.5 is bad but everything else is fine, the AQI still reflects PM2.5. Delhi regularly exceeds 300 (Very Poor) during October-January due to stubble burning, Diwali firecrackers, and temperature inversions.",
                "inContext": "Live city AQI: CPCB National Air Quality Index portal (airquality.cpcb.gov.in). WHO recommends PM2.5 below 5 μg/m3.",
                "relatedTerms": ["pm25", "naaqs"],
            },
            {
                "id": "pm25",
                "term": "PM2.5",
                "simple": "Tiny particles in the air smaller than 2.5 micrometers — so small they enter your lungs and bloodstream.",
                "detail": "PM2.5 (particulate matter ≤ 2.5 micrometers) is the most dangerous air pollutant for health. Sources: vehicle exhaust, coal power plants, crop burning, construction dust, industrial emissions. India's annual average PM2.5 (~54 μg/m3) is nearly 11x the WHO guideline (5 μg/m3). Long-term exposure causes respiratory disease, heart disease, stroke, and lung cancer. LANCET estimates 1.67 million premature deaths in India (2019) from air pollution.",
                "inContext": "India PM2.5: ~54 μg/m3. WHO guideline: 5 μg/m3. India NAAQS: 40 μg/m3.",
                "relatedTerms": ["aqi", "naaqs"],
            },
            {
                "id": "naaqs",
                "term": "NAAQS (National Ambient Air Quality Standards)",
                "simple": "India's legal limits for how much pollution is acceptable in outdoor air.",
                "detail": "Set by CPCB under the Environment Protection Act. Key limits: PM2.5 annual average 40 μg/m3, PM10: 60 μg/m3, SO2: 50 μg/m3, NO2: 40 μg/m3. India's NAAQS for PM2.5 (40 μg/m3) is 8x weaker than the WHO guideline (5 μg/m3). Even by India's own standards, most cities in the Indo-Gangetic Plain exceed limits. The National Clean Air Programme (NCAP) first aimed to cut particle pollution by 20-30% by 2024 from 2017 levels, then raised the goal to 40% by 2025-26.",
                "inContext": "India's PM2.5 standard: 40 μg/m3. WHO guideline: 5 μg/m3. Gap: 8x.",
                "relatedTerms": ["pm25", "aqi"],
            },
            {
                "id": "forest-cover",
                "term": "Forest Cover",
                "simple": "Land area covered by forest, measured by satellite. India has 21.76% forest cover — about 7.15 lakh km² (25.17% counting tree cover outside forests too).",
                "detail": "Forest Survey of India (FSI) classifies forest into: Very Dense (canopy >70%), Moderately Dense (40-70%), Open (10-40%). The biennial India State of Forest Report (ISFR) uses satellite imagery (LISS-III). India's forest cover is 21.76% (7,15,343 km²); the often-quoted 25.17% adds tree cover outside forests. Both are below the National Forest Policy target of 33%. However, not all 'forest cover' is natural forest — plantations, orchards, and even urban tree cover count. The northeast has the highest forest share, but its forest and tree cover fell by 327 km² between the 2021 and 2023 reports.",
                "inContext": "India: 21.76% forest cover; 25.17% incl. tree cover (ISFR 2023). Policy target: 33%.",
                "relatedTerms": ["isfr", "protected-areas"],
            },
            {
                "id": "isfr",
                "term": "ISFR (India State of Forest Report)",
                "simple": "A report published every 2 years by the Forest Survey of India, measuring how much forest India has.",
                "detail": "Published since 1987. Uses IRS satellite data (LISS-III sensor, 23.5m resolution) to map tree canopy across all of India. ISFR 2023 is the latest edition. It classifies land into forest cover (by density), tree cover outside forests, scrub, and non-forest. Key finding: forest cover grew by just 156 km² between ISFR 2021 and ISFR 2023, while tree cover outside forests grew by 1,289 km².",
                "inContext": "ISFR 2023: 7,15,343 km² of forest, 8,27,357 km² with tree cover. Forest gain since ISFR 2021: 156 km².",
                "relatedTerms": ["forest-cover", "protected-areas"],
            },
            {
                "id": "protected-areas",
                "term": "Protected Areas",
                "simple": "Land legally set aside for wildlife conservation — national parks, wildlife sanctuaries, and reserves.",
                "detail": "India has more than 1,000 protected areas covering a little over 5% of its land: national parks, wildlife sanctuaries, conservation reserves and community reserves. Key legislation: Wildlife Protection Act 1972. Famous examples: Jim Corbett (India's first national park), Kaziranga (one-horned rhino), Ranthambore (tigers). Project Tiger (1973) is one of the world's most successful conservation programmes — tiger population grew from 1,411 (2006) to 3,682 (2022).",
                "inContext": "More than 1,000 protected areas, a little over 5% of India. Tiger population: 3,682 (2022, up from 1,411 in 2006).",
                "relatedTerms": ["forest-cover", "isfr"],
            },
            {
                "id": "renewable-energy",
                "term": "Renewable Energy",
                "simple": "Electricity from sources that don't run out — solar, wind, hydro, and biomass. India's renewables are growing fast.",
                "detail": "India had 275 GW of renewable capacity on 31 March 2026, 51.6% of the total (CEA). Solar was 150 GW, wind 56 GW, large hydro 51 GW, and biomass, waste and small hydro 17 GW. India has committed to 500 GW of non-fossil capacity by 2030 (COP26 Glasgow). Solar has grown fastest: from 21.7 GW in March 2018 to 150.3 GW in March 2026, about 7 times. Challenges: solar and wind are not always available, and need land, storage and new transmission lines.",
                "inContext": "Renewables: 51.6% of capacity (March 2026). Solar grew about 7x in 8 years. Target: 500 GW by 2030.",
                "relatedTerms": ["energy-transition", "coal"],
            },
            {
                "id": "coal",
                "term": "Coal Power",
                "simple": "Electricity generated by burning coal. India is the world's 2nd largest coal consumer. Coal is still about 43% of installed capacity, and over 70% of the electricity actually generated.",
                "detail": "India had 229 GW of coal and lignite capacity in March 2026, up from 197 GW in March 2018. Renewables are growing much faster, but coal capacity has not declined. This is because electricity demand is growing so fast (~5% per year) that renewables ADD to the mix rather than REPLACE coal. India's net-zero target is 2070 — the latest among major economies. Coal India Limited is the world's largest coal miner.",
                "inContext": "Coal and lignite: 229 GW (43% of capacity, March 2026), up from 197 GW in 2018. Net-zero target: 2070.",
                "relatedTerms": ["renewable-energy", "co2-emissions"],
            },
            {
                "id": "co2-emissions",
                "term": "CO2 Emissions",
                "simple": "Carbon dioxide released by burning fossil fuels. India emits 2.2 tonnes per person — low globally, but total is 3rd highest.",
                "detail": "India's per capita CO2: ~2.2 tonnes (World Bank, 2024). Compare: US 13.6, China 9.3, EU 5.5, World 4.7. India's TOTAL emissions are 3rd after China and US at ~3.2 billion tonnes. The moral argument: India has the right to develop, and per-capita emissions are well below global average. The practical problem: India is among the most climate-vulnerable nations (monsoon disruption, heat waves, sea level rise). India's NDC: 45% emissions intensity reduction (per unit GDP) by 2030 vs 2005.",
                "inContext": "Per capita: 2.2t (US: 13.6, China: 9.3). Total: 3rd globally. Target: 45% intensity cut by 2030.",
                "relatedTerms": ["coal", "renewable-energy", "ghg"],
            },
            {
                "id": "ghg",
                "term": "GHG (Greenhouse Gas Emissions)",
                "simple": "All gases that trap heat in the atmosphere — CO2, methane, nitrous oxide, and others.",
                "detail": "India's total GHG: ~3.7 billion tonnes CO2 equivalent (2023). CO2 from fossil fuels is the largest part, followed by methane (farming and waste) and nitrous oxide (fertilizers). India's agriculture sector is a major methane source due to paddy cultivation (flooded rice fields) and livestock (over 30 crore cattle and buffaloes in the 2019 livestock census). Unlike CO2, methane has 80x the warming potential over 20 years but a shorter atmospheric lifetime (~12 years).",
                "inContext": "Total GHG: ~3.7 Gt CO2e. Agriculture: major methane source (paddy + livestock).",
                "relatedTerms": ["co2-emissions", "coal"],
            },
            {
                "id": "energy-transition",
                "term": "Energy Transition",
                "simple": "India's shift from coal and oil to solar, wind, and other clean energy sources.",
                "detail": "India's energy transition challenge is unique: it must meet fast-growing demand for power and cut emissions at the same time. India and France launched the International Solar Alliance (ISA) in 2015. Key milestones: 500 GW non-fossil target by 2030, Panchamrit pledges at COP26, National Green Hydrogen Mission (₹19,744 crore). But the transition is uneven — Rajasthan and Gujarat lead in solar, while eastern states lag.",
                "inContext": "India must meet growing demand AND cut emissions. Target: 500 GW non-fossil capacity by 2030.",
                "relatedTerms": ["renewable-energy", "coal"],
            },
            {
                "id": "groundwater",
                "term": "Groundwater",
                "simple": "Water stored underground in rock and soil. India is the world's largest groundwater user — mostly for irrigation.",
                "detail": "India drew 247 BCM (billion cubic metres) of groundwater in the 2025 assessment, 61% of what can safely be drawn in a year. 87% of it went to irrigation. Three states draw more than that limit: Punjab (156%), Rajasthan (147%) and Haryana (137%). CGWB classifies blocks as Safe (up to 70% extraction), Semi-Critical (70-90%), Critical (90-100%) and Over-Exploited (over 100%). 730 of India's 6,762 blocks (10.8%) are over-exploited. Causes include free or cheap electricity for tube wells and water-hungry crops such as rice in Punjab.",
                "inContext": "World's largest GW user. Punjab: 156% extraction. 10.8% of blocks over-exploited (2025).",
                "relatedTerms": ["water-stress"],
            },
            {
                "id": "water-stress",
                "term": "Water Stress",
                "simple": "When demand for water comes close to, or goes past, what is available.",
                "detail": "NITI Aayog (2018): India faces the 'worst water crisis in its history.' 600 million people face high-to-extreme water stress. Per capita water availability: 1,486 m3/year (2021), down from 5,177 m3 in 1951. Below 1,700 m3 = 'water stress'; below 1,000 = 'water scarcity'. Drivers: population growth, urbanization, groundwater over-extraction, climate-change-disrupted monsoons.",
                "inContext": "600M people face water stress. Per capita: 1,486 m3 (was 5,177 in 1951).",
                "relatedTerms": ["groundwater"],
            },
            {
                "id": "cpcb",
                "term": "CPCB (Central Pollution Control Board)",
                "simple": "India's top environmental regulator that monitors air and water quality across the country.",
                "detail": "Statutory body under MoEFCC, established 1974 under Water Act. Functions: set environmental standards, monitor pollution, advise central government. Runs the National Air Quality Monitoring Programme (NAMP), a countrywide network of monitoring stations. Also manages the National Air Quality Index (NAQI) which provides real-time AQI data. State equivalents: SPCBs (State Pollution Control Boards).",
                "inContext": "Real-time AQI data via NAQI portal.",
                "relatedTerms": ["aqi", "naaqs", "pm25"],
            },
            {
                "id": "reservoir-storage",
                "term": "Reservoir Storage",
                "simple": "How full India's major dams and reservoirs are — tracked weekly by the Central Water Commission.",
                "detail": "CWC monitors 178 major reservoirs that can hold 184.8 BCM (billion cubic metres) in all. These store monsoon runoff for drinking water, irrigation, and hydropower during dry months. Storage levels vary seasonally: lowest in May-June (pre-monsoon), highest in September-October (post-monsoon). Regions differ widely: on 24 December 2026 the South was 34% full and the East 72%. Reservoir storage directly affects Rabi (winter) crop prospects.",
                "inContext": "178 major reservoirs, 184.8 BCM total capacity. Lowest in May, highest post-monsoon.",
                "relatedTerms": ["water-stress", "groundwater"],
            },
        ],
    }


if __name__ == "__main__":
    run_environment_pipeline()
