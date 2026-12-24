"""
Broad money (M3) growth by financial year, end-March over end-March.

World Bank FM.LBL.BMNY.ZG stops at 2021-22, so it cannot be a current figure.

Source: RBI Handbook of Statistics on Indian Economy, Table 231
"Select Monetary Aggregates - Growth Rates", Broad Money (M3), column 7, 2025-26 edition.
https://www.rbi.org.in/Scripts/AnnualPublications.aspx?head=Handbook+of+Statistics+on+Indian+Economy

Add one row a year when the new Handbook is published.
"""

M3_SOURCE = "Reserve Bank of India, Handbook of Statistics on Indian Economy, Table 231"

M3_GROWTH = {
    "2000-01": 16.8,
    "2001-02": 14.1,
    "2002-03": 14.7,
    "2003-04": 16.7,
    "2004-05": 12.0,
    "2005-06": 21.1,
    "2006-07": 21.7,
    "2007-08": 21.4,
    "2008-09": 19.3,
    "2009-10": 16.9,
    "2010-11": 16.1,
    "2011-12": 13.5,
    "2012-13": 13.6,
    "2013-14": 13.4,
    "2014-15": 10.9,
    "2015-16": 10.1,
    "2016-17": 6.9,
    "2017-18": 9.2,
    "2018-19": 10.5,
    "2019-20": 8.9,
    "2020-21": 12.2,
    "2021-22": 8.8,
    "2022-23": 9.0,
    "2023-24": 11.6,
    "2024-25": 9.4,
    "2025-26": 15.3,
}


def m3_growth_series() -> list[dict]:
    return [{"year": fy, "value": v} for fy, v in M3_GROWTH.items()]
