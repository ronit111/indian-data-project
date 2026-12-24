"""
Consumer price inflation by financial year (April to March), all India.

One series for every page that shows inflation, so they cannot disagree.
The all-India CPI (Combined) starts in 2012-13. Before that the RBI table gives
the CPI for Industrial Workers, the measure in general use at the time. World Bank
figures are calendar-year averages and are not used: they put the 2009-10 peak a
year late.

Sources:
- 2000-01 to 2011-12: the same RBI table, CPI-IW general index.
  https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=24061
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
    "Reserve Bank of India (Handbook of Statistics, Table 236; Annual Report 2025-26): "
    "all-India CPI from 2012-13, CPI for Industrial Workers before that"
)

# financial year: headline %, CPI for Industrial Workers
CPI_INDUSTRIAL_WORKERS = {
    "2000-01": 3.8, "2001-02": 4.3, "2002-03": 4.0, "2003-04": 3.9,
    "2004-05": 3.8, "2005-06": 4.4, "2006-07": 6.7, "2007-08": 6.2,
    "2008-09": 9.1, "2009-10": 12.4, "2010-11": 10.4, "2011-12": 8.4,
}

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


def cpi_series() -> list[dict]:
    """[{year, headline, food}] by financial year, oldest first."""
    rows = [{"year": fy, "headline": h, "food": None} for fy, h in CPI_INDUSTRIAL_WORKERS.items()]
    rows += [{"year": fy, "headline": h, "food": f} for fy, (h, f) in CPI_COMBINED.items()]
    return rows
