# Pipeline Data Sources Catalog

Comprehensive catalog of all data sources used by the India Data Portal pipelines. Each domain pipeline blends automated API data with manually curated government publication data. This document tracks what needs manual updating and when.

---

## Automated Sources (API-driven)

These are fetched automatically by pipelines on every run. No manual intervention needed.

| Source | API Endpoint | Auth | Domains Using It | Update Cadence |
|--------|-------------|------|-------------------|----------------|
| **World Bank Open Data** | `api.worldbank.org/v2/country/ind/indicator/{code}` | None | Economy, Census, RBI, Education, Employment, Healthcare | ~1 year lag behind national releases |
| **MOSPI eSankhyiki CPI** | `api.mospi.gov.in/api/cpi/getCPIIndex` | None (first 10 records/page) | Economy | Monthly releases, pipeline computes FY averages |

---

## Curated Sources (Manual Updates Required)

These are hardcoded data constants in Python files, sourced from government PDFs, press releases, and reports that have no public API. The freshness monitor (`data-freshness-monitor.yml`) creates GitHub issues when updates are likely due.

### Budget Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `budget/2026-27.json`, `budget/2025-26.json` | `pipeline/src/extract/budget/` | Budget at a Glance, Receipt Budget (Abstract, Annex 4), Expenditure Profile (Statements 3A, 7), Notes on Demands for Grants, NPC projections | FY 2026-27 and 2025-26 (BE) | Annual: Union Budget (Feb 1). Add a file and put the year first in `BUDGET_YEARS` (`curated.py`), then change `src/lib/budgetYear.ts` |
| `budget/trends.json` | `pipeline/src/extract/budget/` | Budget at a Glance, Budgets 2007-08 to 2026-27 | FY 2005-06 to 2026-27 | Annual: Union Budget (Feb 1) |
| `budget/budget-vs-actual.json` | `pipeline/src/extract/budget/` | Expenditure Profile, Statement 3A of each Budget | 10 ministries x 8 FYs | Annual: Union Budget (Feb 1) |
| `budget/income-tax.json` | `pipeline/src/extract/budget/` | Income Tax Department rate pages | Tax year 2026-27 | Annual: Finance Act |

**Changing the budget year.** `BUDGET_YEARS` and `src/lib/budgetYear.ts` move the data paths and most labels. These still need a hand edit each year:

- `public/data/budget/<year>/glossary.json` (hand-written; the glossary page and search fail without it)
- `public/data/questions.json`, `public/llms.txt`, `public/sitemap.xml`, `public/locales/`, `index.html`
- `src/lib/storyKitConfigs/budget-breakdown.ts`, `src/lib/lessonPlanConfigs/`, `src/lib/topicConfigs/`, and the budget text in `HubPage.tsx`, `JournalistsPage.tsx` and `MethodologyPage.tsx`
- `scripts/inject-og.mjs`, and `scripts/generate-og.mjs` for the share image
- the budget path in `.github/workflows/data-freshness-monitor.yml`

### Economy Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `_GDP_PUBLISHED`, `_GVA_PUBLISHED` | `pipeline/src/economy/sources/mospi_nas.py` | MoSPI National Accounts Statistics 2026, 31 August 2026 (used only when the NAS API is down) | 2022-23 to 2025-26 | Each MoSPI annual GDP release |
| `_OLD_BASE_GROWTH` | `pipeline/src/economy/sources/mospi_nas.py` | MoSPI NAS API, 2011-12 base (used only when the API is down) | To 2022-23 | Replace when MoSPI publishes a back series on the 2022-23 base |
| Summary hardcodes | `pipeline/src/economy/main.py` | Economic Survey + NSO estimates | FY 2025-26 | Annual: Economic Survey (late Jan) |
| `_MOSPI_HISTORY` | `pipeline/src/economy/transform/inflation.py` | MoSPI CPI API (api.mospi.gov.in), rise in the year's average index | FY 2014-15 to 2018-19 | Static (historical, won't change) |
| `_CURATED_MOSPI_FALLBACK` | `pipeline/src/economy/transform/inflation.py` | MOSPI eSankhyiki API (verified 2026-03-01) | FY 2019-20 to 2024-25 | Only if MOSPI API goes down; replaced by live API data when available |
| Fiscal deficit series | `pipeline/src/economy/transform/fiscal.py` | Union Budget + CGA reports | 7-year series | Annual: Union Budget (Feb 1) |

### Crime Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `I4C_CONTEXT` | `pipeline/src/crime/sources/curated.py` | [Home Ministry reply, Lok Sabha question 251, 21 July 2026](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU251_hTDkTd.pdf) | 2021 to 2025 | When a later reply gives complaints and FIRs for one period |

### RBI Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `REPO_RATE_DECISIONS` | `pipeline/src/rbi/transform/monetary_policy.py` | RBI MPC Statements (rbi.org.in) | Changes of rate or stance, Jan 2014 to Dec 2026 (holds omitted) | History only. New decisions are read from the RBI website by `sources/rbi_policy.py` |
| `LAST_MEETING_REVIEWED`, `MPC_MEETING_SCHEDULE` | `pipeline/src/rbi/transform/monetary_policy.py` | [RBI meeting schedule 2026-27](https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=62422) | Checked by hand to Dec 4, 2026; dates to Feb 5, 2027 | Reviewed meetings move forward automatically. Add the 2027-28 dates when RBI publishes them, about March |
| `M3_GROWTH` | `pipeline/src/common/rbi_money.py` | RBI Handbook Table 231; 2025-26 from the [Monetary Policy Report, April 2026](https://rbi.org.in/scripts/PublicationsView.aspx?Id=23800) | To 15 March 2026 | Annual |
| `CPI_LATEST_MONTH` | `pipeline/src/common/rbi_cpi.py` | [MoSPI CPI press release](https://mospi.gov.in/) | November 2026 (provisional) | Starting point only: `mospi_cpi_month.py` reads newer months from MoSPI |
| `EXCHANGE_FY_AVERAGE` | `pipeline/src/common/rbi_exchange.py` | [RBI Handbook Table 133](https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23958), financial-year average | 2000-01 to 2025-26 | Annual (Handbook, about August) |
| `CRR_HISTORY` | `pipeline/src/rbi/transform/monetary_policy.py` | RBI Handbook of Statistics, Table 45 | 12-year series (2014-2026) | After CRR changes (infrequent) |

### States Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `STATE_GSDP_DATA` | `pipeline/src/states/sources/curated.py` | RBI Handbook of Statistics on Indian States, Table 4 | FY 2022-23 | Annual: RBI Handbook (Aug-Sep) |
| `STATE_GSDP_HISTORY` | `pipeline/src/states/sources/curated.py` | RBI Handbook Table 21 | FY 2020-21 to 2022-23 | Annual: RBI Handbook |
| `STATE_REVENUE_DATA` | `pipeline/src/states/sources/curated.py` | RBI Handbook Tables 24-28 | FY 2022-23 | Annual: RBI Handbook |
| `STATE_FISCAL_DATA` | `pipeline/src/states/sources/curated.py` | RBI Handbook Tables 29-33 | FY 2022-23 | Annual: RBI Handbook |

### Census Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `CENSUS_2011_STATES` | `pipeline/src/census/sources/curated.py` | Census of India 2011, Primary Census Abstract | 2011 | Next Census (TBD) |
| `NPC_2026_PROJECTIONS` | `pipeline/src/census/sources/curated.py` | National Commission on Population projections 2011-2036 | NPC 2020 report | Static (projection model won't change) |
| `NFHS6_STATE_HEALTH` | `pipeline/src/census/sources/curated.py` | NFHS-6 State/UT Factsheets (2023-24; IMR/U5MR retained from NFHS-5) | 2023-24 | NFHS-7 |
| `SRS_STATE_IMR` | `pipeline/src/census/sources/curated.py` | Sample Registration System Statistical Report 2024 | 2024 | Annual: SRS report (typically 1-2 year lag) |
| `SRS_NATIONAL_IMR` | `pipeline/src/census/sources/curated.py` | SRS Statistical Report 2024, Statement 46 (p. 143): https://censusindia.gov.in/nada/index.php/catalog/47152 | 2024 | Same report as `SRS_STATE_IMR`; update both together |

### Education Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `UDISE_2024_25_STATES` | `pipeline/src/education/sources/curated.py` | UDISE+ 2024-25 Report | 2024-25 | Annual: UDISE+ report (typically Apr-May) |
| `ASER_2024_STATES` | `pipeline/src/education/sources/curated.py` | ASER 2024 (Annual Status of Education Report) | 2024 | Annual: ASER report (typically Jan) |
| `NATIONAL_TOTALS` | `pipeline/src/education/sources/curated.py` | UDISE+ 2024-25 Report | 2024-25 | Annual |

### Employment Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `PLFS_STATE_DATA` | `pipeline/src/employment/sources/curated.py` | PLFS Annual Report 2025 (Tables 15.0/18.0, 15+) | 2025 | Fallback only: `mospi_plfs.py` reads the same figures live from MoSPI. All 180 matched on 25 Dec 2026. Change the year in `employment/main.py` when the next annual report is out |
| `SECTORAL_EMPLOYMENT` | `pipeline/src/employment/sources/curated.py` | PLFS Annual Report 2025 (KLEMS dropped 2026-06) | 2025 | Annual |
| `NATIONAL_TOTALS` | `pipeline/src/employment/sources/curated.py` | PLFS 2025 annual report and press note (workers: 61.6 crore, January to December 2025) | 2025 | Annual |

### Healthcare Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| State beds, doctors, facilities | `pipeline/src/healthcare/sources/health_dynamics.py` | Health Dynamics of India 2024-25 (health ministry) | 31 March 2025 | Annual. Columns must add up to the printed totals (`tests/test_health_facilities.py`) |
| `IMMUNIZATION_STATES` | `pipeline/src/healthcare/sources/curated.py` | NFHS-6 State Factsheets (2023-24) | 2023-24 | NFHS-7 |

### Environment Domain

| Constant | File | Source | Data Vintage | Update Trigger |
|----------|------|--------|-------------|----------------|
| `CEA_ENERGY_MIX` | `pipeline/src/environment/sources/curated.py` | CEA All India Installed Capacity, March sheets, [npp.gov.in](https://npp.gov.in/public-reports/cea/monthly/installcap/2026/MAR/capacity1-2026-03.pdf) | 31 March 2018 to 2026 | Annual, about May. Coal must include lignite. Fuels must add up to the printed total (`tests/test_environment_curated.py`) |
| `CGWB_GROUNDWATER_STATES`, `CGWB_NATIONAL` | same file | [National Compilation on Dynamic Ground Water Resources 2025](https://cgwb.gov.in/cgwbpnm/download/1741), Annexure I | 2025 | Annual. The 2026 report was not out on 23 Dec 2026 |
| `CWC_RESERVOIR_STORAGE`, `CWC_ALL_INDIA`, `CWC_BULLETIN_DATE` | same file | [CWC bulletin](https://rsms.cwc.gov.in/admin/storage/bulletins/bulletin-24-12-2026-136.pdf) | 24 Dec 2026 | Weekly source; the page prints the date |
| `FSI_FOREST_STATES` | same file | India State of Forest Report 2023 | 2023 | Next ISFR |

---

## Data Integrity Practices

- **NFHS-5 lesson**: Original AI-assisted curation had 57 wrong values (field misalignment). Now verified against machine-readable reference CSV (github.com/pratapvardhan/NFHS-5, CC-BY-4.0). Always cross-check against machine-readable sources, not just PDFs.
- **Census literacy**: Use the final Census 2011 national figure (72.98%, Primary Census Abstract) directly. 74.04% was the provisional figure. Do not compute weighted average of state literacy using total population (literacy is defined for age 7+, not total population).
- **World Bank lag**: ~1 year behind national releases. Always supplement with curated government data for the latest year.
- **CPI by category**: stored MoSPI history (2014-19) + MoSPI API (2019+, live) + curated fallback (hardcoded, used only if MOSPI API is down). The pipeline auto-selects the best available source. A year counts only if January to March are present, so 2025-26 has no category figures: the 2012-base index stopped in December 2025.

---

## Automation Summary

| Domain | Automated % | Manual Update Items | Pipeline Workflow |
|--------|------------|--------------------|--------------------|
| Budget | 0% | All figures (annual, on Budget Day) | `data-pipeline.yml` (daily cron) |
| Economy | ~95% | Summary figures (annual) | `economy-pipeline.yml` (quarterly) |
| RBI | ~85% | MPC decisions (~6x/yr), current rates | `rbi-pipeline.yml` (bi-monthly) |
| States | ~80% | Revenue data, debt/GSDP ratios (annual) | `states-pipeline.yml` (semi-annual) |
| Census | ~40% | Census 2011, NFHS-6, SRS (infrequent) | `census-pipeline.yml` (quarterly) |
| Education | ~40% | UDISE+, ASER (annual) | `education-pipeline.yml` (quarterly) |
| Employment | ~90% | PLFS curated state/sectoral data (annual) | `employment-pipeline.yml` (quarterly) |
| Healthcare | ~40% | Health Dynamics of India (annual), NFHS-6 immunization (annual/5-year) | `healthcare-pipeline.yml` (quarterly) |
| Environment | ~55% | AQI (curated), forest cover, water (curated) | `environment-pipeline.yml` (quarterly) |
| Elections | ~0% | All data (event-driven, no API) | `elections-pipeline.yml` (semi-annual) |
| Crime | ~0% | All data (annual, NCRB publication) | `crime-pipeline.yml` (semi-annual) |

**Additional automated sources**:
- **MOSPI eSankhyiki APIs** (no auth): NAS GDP/GVA, PLFS employment, WPI inflation
- **RBI Handbook XLSX scraper**: Auto-downloads Tables 19-24 (states GSDP), 62 (interest rates), 164 (fiscal deficit)
- **Shared MOSPI client**: `pipeline/src/common/mospi_client.py` — paginated fetcher with retry logic for all 7 MOSPI endpoints

The **freshness monitor** (`data-freshness-monitor.yml`) runs weekly. In the first week of a month it creates GitHub issues for upcoming releases and stale data. Every week it fails, and opens an issue, if a scheduled RBI meeting has passed and `LAST_MEETING_REVIEWED` has not been moved forward.

---

## Curated Data Quality

### Validation

Run the automated curated data validator after any manual data update:

```bash
cd pipeline
python -m src.common.curated_validator
```

This checks: state sums ≈ national totals, PTR = students/teachers, percentages in range, known reference anchors, no duplicate IDs, elections losing candidates check.

### Known Pitfalls

1. **UDISE+ methodology change (2022-23)**: GER dropped from ~103% to ~93% after SDMIS introduction. Old values >100 are not comparable to new values.
2. **PLFS methodology**: "Usual Status" (annual, ages 15+) ≠ "Current Weekly Status" (quarterly, urban). Always specify which methodology a number uses.
3. **NFHS-5 vs SRS**: NFHS-5 IMR (survey-based, 2019-21) ≠ SRS IMR (civil registration, 2024). Both are legitimate but not comparable.
4. **Forest cover**: ISFR reports "forest cover" (21.76%) and "forest + tree cover" (25.17%) separately. The 25.17% is often miscited as "forest cover."
5. **Two sources for one idea**: infant mortality (SRS 24, UN estimate 23.3), self-employment (PLFS 56.2%, ILO modelled 74.9%), labour force participation (PLFS 59.3, ILO about 56), the farm share of workers (PLFS 43%, ILO 42%) and primary GER (UDISE+ 90.9, UNESCO about 111) are separate measurements. Label both; never join them in one line.
6. **World Bank out-of-school count (SE.PRM.UNER)**: population minus enrolment, so it jumps when the enrolment source changes. Not published.
7. **M3 for 2025-26**: Handbook Table 231 prints 15.3%, but "March" moved from the last reporting Friday to the last day of the month (Table 232, note 1). Do not use it.
8. **GDP base year**: growth is on the 2022-23 base from 2023-24. Older years are on the 2011-12 base and are kept as a separate line.
9. **World Bank lag**: World Bank data runs ~1-2 years behind national releases. When curating, check if a more recent government source exists.

### Audit History

- **2026-03-04**: Full 11-domain audit. Fixed 15 values, flagged 4 sections for manual verification. See `CURATED_DATA_AUDIT.md`.
