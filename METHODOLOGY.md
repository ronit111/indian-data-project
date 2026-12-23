# Methodology

## About This Portal

Indian Data Project makes Union Budget data accessible, visual, and shareable. We take publicly available government data, process it into structured formats, and present it through interactive visualizations.

## Data Sources

### Union Budget documents
- **URL**: [indiabudget.gov.in](https://www.indiabudget.gov.in/), Ministry of Finance, Government of India
- **How they enter the site**: figures are curated into `pipeline/src/extract/budget/*.json`. Each file names the document, its URL, the date it was retrieved and the file's SHA-256, and each figure names its table row. The site's unscoped URLs (`/doc/...`) are overwritten every Budget Day; older years move to `/budgetYYYY-YY/doc/...`.
- **Note**: in case of any discrepancy between our processed data and the original documents, the official PDFs are authoritative.

| What the site shows | Official table |
|---|---|
| Totals, deficit, GDP | Budget at a Glance, statement 1 |
| Receipts by tax | Receipt Budget, Abstract of Receipts, less states' share from Annex 4 |
| Spending by ministry | Expenditure Profile, Statement 3A |
| Subsidies | Expenditure Profile, Statement 7 (food, fertiliser, petroleum) |
| Schemes | Expenditure Budget, Notes on Demands for Grants |
| State map | Receipt Budget, Annex 4 |
| Trends since 2005-06 | Budget at a Glance of each Budget (actuals two years back, then revised and budget estimates) |
| Budget vs actual | Expenditure Profile, Statement 3A of each Budget |
| Population | National Commission on Population projections, Table 11 (1 July) |

### Tax Slab Data
- **Source**: Income Tax Department rate pages, listed in `pipeline/src/extract/budget/income-tax.json`
- **Tax year**: 2026-27, under the Income-tax Act 2025
- **Regime options**: New Tax Regime (default) and Old Tax Regime

### State-wise data
- **What it is**: each state's share of central taxes under the Finance Commission formula (Receipt Budget, Annex 4), for all 28 states.
- **What it leaves out**: grants, loans and centrally sponsored scheme money, which the Budget does not split by state. Union Territories have no share.

## Data Processing

### Pipeline
1. **Curate**: figures are read from the official tables above, once per Budget
2. **Load**: `pipeline/src/extract/curated.py` reads both Budget years
3. **Transform**: Ministry names are normalized, derived metrics (% of total, year-over-year change, per-capita figures) are computed
4. **Validate**: Output is checked against schemas — expenditure items must sum to the total (within 1%), percentages must sum to approximately 100%
5. **Publish**: Validated JSON is committed to the repository and auto-deployed

### Update Frequency
- Budget data updates once per year (February 1, Union Budget day)
- Revised Estimates and Actuals are incorporated when released
- The daily pipeline run rebuilds the published files from the curated tables and re-checks them; it does not fetch new figures

### Derived Metrics
- **Per capita**: Uses the National Commission on Population projection for 1 July of the Budget year (142.69 crore for 2026-27, 141.52 crore for 2025-26)
- **Year-over-year change**: Percentage change from previous year's Budget Estimate
- **"Paisa per rupee"**: Each ministry's share expressed as paisa out of every rupee of expenditure

## Known Limitations

1. **Budget Estimates vs. Actuals**: Most figures shown are Budget Estimates (BE), which are projections. Revised Estimates (RE) and Actual Expenditure often differ significantly.

2. **Off-budget borrowings**: Some government spending occurs through off-budget vehicles (like Food Corporation of India borrowings) that don't appear in the main budget. Our figures reflect only on-budget expenditure.

3. **State-level data**: the state map covers tax shares only. It is not everything a state receives from the Centre.

4. **Census data gap**: Per-capita calculations use projected population figures because the last Census was conducted in 2011. The next Census is scheduled for 2026-27.

5. **Tax calculator**: The calculator provides an estimate. Actual tax liability depends on exemptions, deductions, and specific provisions not captured here. Consult a tax professional for precise calculations.

## Map Boundaries

India state boundaries displayed on this portal follow Survey of India guidelines, showing the full extent of Jammu & Kashmir and Ladakh as integral parts of India.

## License

This portal republishes government data under the **Government Open Data License - India (GODL)**. The GODL permits free use, adaptation, and redistribution of government data with attribution.

**Required attribution**: Data sourced from the Ministry of Finance, Government of India (indiabudget.gov.in).

## Open Source

The source code for this portal, including the data pipeline and all visualization components, is open source. Contributions, corrections, and feedback are welcome.

## Contact

Found an error in the data? Have a suggestion? Open an issue on our GitHub repository.
