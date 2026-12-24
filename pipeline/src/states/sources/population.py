"""
Official state populations, used as weights for all-state averages.

Source: Report of the Technical Group on Population Projections (National
Commission on Population, July 2020), Table 14: projected total population as on
1 October, in thousands. 1 October is the middle of a financial year, so
FY 2022-23 uses 2022. Dadra & Nagar Haveli and Daman & Diu are added together.
"""

FIRST_YEAR = 2021

_THOUSANDS: dict[str, list[int]] = {  # 2021 to 2026
    "AN": [401, 402, 403, 405, 406, 407],
    "AP": [52895, 53079, 53263, 53448, 53632, 53763],
    "AR": [1540, 1555, 1569, 1583, 1597, 1611],
    "AS": [35239, 35573, 35908, 36242, 36577, 36889],
    "BR": [124154, 125991, 127827, 129664, 131500, 133289],
    "CG": [29693, 30037, 30380, 30724, 31068, 31387],
    "CH": [1215, 1226, 1238, 1250, 1262, 1273],
    "DL": [20801, 21195, 21588, 21982, 22376, 22775],
    "DN": [1132, 1224, 1317, 1409, 1503, 1632],
    "GA": [1563, 1571, 1579, 1587, 1595, 1603],
    "GJ": [70289, 71149, 72009, 72868, 73728, 74535],
    "HP": [7415, 7453, 7490, 7527, 7564, 7595],
    "HR": [29695, 30058, 30421, 30785, 31148, 31491],
    "JH": [38762, 39259, 39756, 40253, 40751, 41221],
    "JK": [13465, 13562, 13660, 13758, 13855, 13950],
    "KA": [67092, 67515, 67939, 68362, 68785, 69159],
    "KL": [35573, 35716, 35860, 36003, 36147, 36263],
    "LA": [298, 300, 301, 303, 305, 306],
    "LD": [68, 69, 69, 69, 69, 70],
    "MH": [125005, 125979, 126954, 127928, 128902, 129791],
    "ML": [3303, 3333, 3364, 3394, 3425, 3454],
    "MN": [3179, 3209, 3238, 3267, 3297, 3324],
    "MP": [85118, 86149, 87180, 88212, 89243, 90184],
    "MZ": [1221, 1233, 1244, 1255, 1267, 1277],
    "NL": [2203, 2223, 2243, 2264, 2284, 2303],
    "OD": [44108, 44237, 44366, 44495, 44624, 44716],
    "PB": [30453, 30649, 30845, 31041, 31237, 31408],
    "PY": [1593, 1630, 1667, 1704, 1742, 1781],
    "RJ": [79790, 80662, 81534, 82406, 83278, 84057],
    "SK": [680, 686, 692, 699, 705, 711],
    "TN": [76536, 76765, 76993, 77222, 77451, 77609],
    "TR": [4090, 4128, 4165, 4203, 4241, 4277],
    "TS": [37816, 37999, 38181, 38363, 38545, 38693],
    "UK": [11468, 11587, 11706, 11824, 11943, 12055],
    "UP": [232301, 234692, 237082, 239472, 241863, 243921],
    "WB": [98404, 98884, 99363, 99843, 100322, 100714],
}


def population_lakh(state_id: str, fiscal_year: str) -> float:
    """Population in lakh at the middle of `fiscal_year`, for example "2022-23"."""
    return round(_THOUSANDS[state_id][int(fiscal_year[:4]) - FIRST_YEAR] / 100, 2)


def population_on_1_april(state_id: str, year: int) -> float:
    """Population in thousands, halfway between the two 1 October projections."""
    row = _THOUSANDS[state_id]
    return (row[year - 1 - FIRST_YEAR] + row[year - FIRST_YEAR]) / 2


def weighted_per_capita(states: list[dict]) -> float:
    """Average income per person across states: total income over total people."""
    known = [s for s in states if s["perCapitaNsdp"] > 0 and s["population"] > 0]
    people = sum(s["population"] for s in known)
    return sum(s["perCapitaNsdp"] * s["population"] for s in known) / people if people else 0
