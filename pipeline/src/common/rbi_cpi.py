"""
Consumer price inflation by financial year (April to March), all India.

One series for every page that shows inflation, so they cannot disagree.
World Bank FP.CPI.TOTL.ZG is a calendar-year average; it is used only for the
years before the all-India CPI (Combined) existed, where nothing better does.

Sources:
- 2012-13 to 2024-25: RBI Handbook of Statistics on Indian Economy, Table 236,
  "Consumer Price Index (Average of Months) - Annual Variation", all-India
  general index (Combined) and Combined food and beverages.
- 2025-26 headline: RBI Annual Report 2025-26, Appendix Table 1 (II.1), the
  average of monthly rates: old base (2012=100) to December 2025, new base
  (2024=100) from January 2026.
  https://rbi.org.in/Scripts/AnnualReportPublications.aspx?Id=1474
- 2025-26 food: left empty. The Handbook gives April-December (-0.8) and
  January-March (3.1) on two different bases, and no full-year figure.

Add one row a year, from the Handbook (published each year around August).
"""

CPI_SOURCE = (
    "Reserve Bank of India (Handbook of Statistics, Table 236; Annual Report 2025-26) "
    "from 2012-13; World Bank before that"
)

CPI_FIRST_YEAR = "2012-13"

# financial year: (headline %, food and beverages %)
CPI_COMBINED = {
    "2012-13": (9.9, 11.2),
    "2013-14": (9.4, 11.9),
    "2014-15": (5.9, 6.5),
    "2015-16": (4.9, 5.1),
    "2016-17": (4.5, 4.4),
    "2017-18": (3.6, 2.2),
    "2018-19": (3.4, 0.7),
    "2019-20": (4.8, 6.0),
    "2020-21": (6.2, 7.3),
    "2021-22": (5.5, 4.2),
    "2022-23": (6.7, 6.7),
    "2023-24": (5.4, 7.0),
    "2024-25": (4.6, 6.7),
    "2025-26": (2.1, None),
}


# The latest single month, for anything that says "now". The figures above are
# year averages and must not be called current. mospi_cpi_month.py reads newer months
# from MoSPI on every run; this one is the starting point if it cannot be reached.
CPI_LATEST_MONTH = {
    "month": "November 2026",
    "value": 6.17,       # all-India CPI (Combined), base 2024=100, year on year
    "food": 9.04,        # Consumer Food Price Index
    "provisional": True,
    "source": "MoSPI press release, 14 December 2026",
    "sourceUrl": "https://mospi.gov.in/uploads/latestReleases/latest_release_1797244360891_8394876e-f412-48b4-b0b5-0ebbf643aa45_Press_Release_of_CPI_for_November_2026.pdf",
}


def cpi_series(wb_cpi_data: list[dict]) -> list[dict]:
    """[{year, headline, food}]: World Bank before 2012-13, RBI from then on."""
    rows = []
    for point in wb_cpi_data:
        y = int(point["year"])
        fy = f"{y}-{str(y + 1)[-2:]}"
        if fy < CPI_FIRST_YEAR:
            rows.append({"year": fy, "headline": round(point["value"], 1), "food": None})
    rows += [{"year": fy, "headline": h, "food": f} for fy, (h, f) in CPI_COMBINED.items()]
    return sorted(rows, key=lambda r: r["year"])
