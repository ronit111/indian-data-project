"""
Rupees per US dollar, average for each financial year (April to March).

World Bank PA.NUS.FCRF is a calendar-year average. Labelling it with a financial
year put it three months out of step (87.16 shown for 2025-26, against RBI's 88.31),
so it is used only where the other half of the sum is a calendar year too.

Source: RBI Handbook of Statistics on Indian Economy, Table 133, US Dollar,
"Average" column. https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23958
The Annual Report 2025-26 (VI.4) gives the same averages to one decimal.

Add one row a year, from the Handbook (published each year around August).
"""

EXCHANGE_SOURCE = "RBI Handbook of Statistics on Indian Economy, Table 133 (financial-year average)"

EXCHANGE_FY_AVERAGE = {
    "2000-01": 45.6844,
    "2001-02": 47.6919,
    "2002-03": 48.3953,
    "2003-04": 45.9516,
    "2004-05": 44.9315,
    "2005-06": 44.2735,
    "2006-07": 45.2495,
    "2007-08": 40.2607,
    "2008-09": 45.9933,
    "2009-10": 47.4433,
    "2010-11": 45.5626,
    "2011-12": 47.9229,
    "2012-13": 54.4099,
    "2013-14": 60.5019,
    "2014-15": 61.1436,
    "2015-16": 65.4685,
    "2016-17": 67.0720,
    "2017-18": 64.4549,
    "2018-19": 69.9229,
    "2019-20": 70.8970,
    "2020-21": 74.2250,
    "2021-22": 74.5039,
    "2022-23": 80.3635,
    "2023-24": 82.7897,
    "2024-25": 84.5756,
    "2025-26": 88.3071,
}


def exchange_series() -> list[dict]:
    """[{year, value}], rupees per dollar to two decimals."""
    return [{"year": y, "value": round(v, 2)} for y, v in EXCHANGE_FY_AVERAGE.items()]
