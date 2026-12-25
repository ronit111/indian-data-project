"""
Income per person by state (per capita NSDP, current prices, 2011-12 series).

Source: RBI, Handbook of Statistics on Indian Economy, Table 9, 31 July 2026
https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23834

2023-24 is the latest year with a figure for all 31 states and union territories
on the page. This table is newer than the States Handbook edition that can be
read automatically, so it wins until that edition reaches a later year.
"""

PER_CAPITA_YEAR = "2023-24"

PER_CAPITA_NSDP: dict[str, int] = {
    "AP": 239311,
    "AR": 212363,
    "AS": 143852,
    "BR": 62204,
    "CG": 149781,
    "DL": 457708,
    "GA": 542341,
    "GJ": 299861,
    "HP": 234436,
    "HR": 319363,
    "JH": 106529,
    "JK": 139468,
    "KA": 346737,
    "KL": 281269,
    "MH": 285290,
    "ML": 141195,
    "MN": 119967,
    "MP": 141756,
    "MZ": 234996,
    "NL": 154828,
    "OD": 155125,
    "PB": 201062,
    "PY": 252164,
    "RJ": 167027,
    "SK": 585295,
    "TN": 313329,
    "TR": 169418,
    "TS": 346165,
    "UK": 232457,
    "UP": 98048,
    "WB": 150221,
}
