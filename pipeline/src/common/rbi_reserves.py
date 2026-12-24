"""
India's foreign exchange reserves at the end of each financial year (31 March).

One series for every page that shows reserves, so they cannot disagree.
World Bank FI.RES.TOTL.CD is not used: it is an end-December stock, and
labelling it with a financial year put it nine months out of step.

Sources:
- 2000-01 to 2024-25: Economic Survey 2025-26, Statistical Appendix,
  Table 5.1B "Foreign Exchange Reserves (US$ million)", total, end of fiscal.
  https://www.indiabudget.gov.in/economicsurvey/doc/Statistical-Appendix-in-English.pdf
- 2025-26: RBI, 46th Half-Yearly Report on Management of Foreign Exchange
  Reserves, Table 1, March 2026.
  https://rbi.org.in/Scripts/PublicationsView.aspx?id=23811

Add one row a year, from the RBI half-yearly report for end-March.
"""

RESERVES_SOURCE = "Reserve Bank of India, end-March each year"

# US$ million: foreign currency assets + gold + SDRs + IMF reserve position
RESERVES_USD_MILLION = {
    "2000-01": 42281,
    "2001-02": 54106,
    "2002-03": 76100,
    "2003-04": 112959,
    "2004-05": 141514,
    "2005-06": 151622,
    "2006-07": 199179,
    "2007-08": 309723,
    "2008-09": 251985,
    "2009-10": 279057,
    "2010-11": 304818,
    "2011-12": 294397,
    "2012-13": 292046,
    "2013-14": 304223,
    "2014-15": 341638,
    "2015-16": 360176,
    "2016-17": 369955,
    "2017-18": 424545,
    "2018-19": 412871,
    "2019-20": 477807,
    "2020-21": 576984,
    "2021-22": 607309,
    "2022-23": 578449,
    "2023-24": 646419,
    "2024-25": 668326,
    "2025-26": 691108,
}


def reserves_series() -> list[dict]:
    """End-March reserves in US$ billion, oldest first."""
    return [
        {"year": year, "value": round(million / 1000, 2)}
        for year, million in RESERVES_USD_MILLION.items()
    ]
