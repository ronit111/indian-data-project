"""
State health facilities, beds and doctors, as on 31 March 2025.

Source: Health Dynamics of India (Infrastructure & Human Resources) 2024-25,
Ministry of Health and Family Welfare.
https://www.mohfw-dohfw.gov.in/static/uploads/2026/10/ad371537b4765ba9d19b44c338e099d6.pdf

Copied from the printed tables. tests/test_health_facilities.py checks every
column against the all-India total printed under it, so a mistyped cell fails.

Beds count what anyone can use: state facilities plus central government
hospitals (AIIMS, PGIMER, JIPMER and others). Left out, because they serve only
their own members: Railways, armed police, ESI and CGHS hospitals.

Doctors count people in post in state facilities. The report gives doctors in
central hospitals by institution, not by state, so they are not in here. In
Delhi, Chandigarh and Puducherry central hospitals are too large a share for the
state count to mean much, so those three are left blank.
"""

from src.states.sources.population import population_on_1_april

AS_ON = "31 March 2025"
SOURCE = "Health Dynamics of India 2024-25 (MoHFW), as on 31 March 2025"

NAMES = {
    "AN": "Andaman & Nicobar",
    "AP": "Andhra Pradesh",
    "AR": "Arunachal Pradesh",
    "AS": "Assam",
    "BR": "Bihar",
    "CG": "Chhattisgarh",
    "CH": "Chandigarh",
    "DL": "Delhi",
    "DN": "Dadra & Nagar Haveli and Daman & Diu",
    "GA": "Goa",
    "GJ": "Gujarat",
    "HP": "Himachal Pradesh",
    "HR": "Haryana",
    "JH": "Jharkhand",
    "JK": "Jammu & Kashmir",
    "KA": "Karnataka",
    "KL": "Kerala",
    "LA": "Ladakh",
    "LD": "Lakshadweep",
    "MH": "Maharashtra",
    "ML": "Meghalaya",
    "MN": "Manipur",
    "MP": "Madhya Pradesh",
    "MZ": "Mizoram",
    "NL": "Nagaland",
    "OD": "Odisha",
    "PB": "Punjab",
    "PY": "Puducherry",
    "RJ": "Rajasthan",
    "SK": "Sikkim",
    "TN": "Tamil Nadu",
    "TR": "Tripura",
    "TS": "Telangana",
    "UK": "Uttarakhand",
    "UP": "Uttar Pradesh",
    "WB": "West Bengal"
}

# Table 1: sub-centres rural, urban; PHCs rural, urban; CHCs rural, urban
FACILITIES = {
    "AN": [126, 0, 22, 5, 4, 0],
    "AP": [11068, 18, 1144, 559, 139, 34],
    "AR": [420, 16, 129, 6, 56, 1],
    "AS": [4760, 114, 927, 90, 194, 27],
    "BR": [10854, 0, 1708, 110, 312, 0],
    "CG": [5062, 475, 768, 60, 178, 6],
    "CH": [0, 19, 0, 29, 0, 2],
    "DL": [2, 1, 0, 420, 0, 0],
    "DN": [67, 5, 13, 1, 0, 1],
    "GA": [203, 20, 21, 7, 1, 5],
    "GJ": [9205, 665, 1492, 428, 353, 29],
    "HP": [2116, 13, 555, 26, 103, 4],
    "HR": [2542, 231, 394, 117, 104, 52],
    "JH": [3886, 106, 320, 77, 190, 7],
    "JK": [2424, 76, 889, 88, 46, 36],
    "KA": [8773, 1017, 2131, 398, 189, 23],
    "KL": [4902, 799, 781, 170, 211, 20],
    "LA": [288, 0, 32, 2, 7, 0],
    "LD": [11, 0, 4, 0, 3, 0],
    "MH": [10752, 699, 1936, 809, 249, 161],
    "ML": [475, 28, 116, 19, 27, 1],
    "MN": [391, 36, 75, 21, 8, 9],
    "MP": [10150, 7, 1442, 488, 327, 21],
    "MZ": [297, 86, 56, 10, 9, 0],
    "NL": [456, 22, 124, 15, 8, 18],
    "OD": [6601, 87, 1276, 130, 331, 55],
    "PB": [2857, 94, 397, 124, 84, 79],
    "PY": [54, 29, 25, 22, 3, 1],
    "RJ": [15118, 51, 2474, 307, 744, 90],
    "SK": [149, 8, 24, 2, 2, 0],
    "TN": [8713, 500, 1415, 444, 388, 39],
    "TR": [967, 60, 111, 10, 18, 3],
    "TS": [4226, 923, 606, 274, 32, 57],
    "UK": [1797, 76, 543, 69, 50, 32],
    "UP": [25751, 911, 3030, 710, 945, 13],
    "WB": [12901, 465, 906, 478, 348, 3],
}
FACILITIES_PRINTED = [168364, 7657, 25886, 6525, 5663, 829]

# Table 6: PHC, CHC. Table 7: sub-divisional hospitals, those working as medical
# colleges, district hospitals, those working as medical colleges, standalone
# medical colleges. Table 136: central government hospitals.
BEDS = {
    "AN": [445, 307, 0, 0, 218, 614, 0, 0],
    "AP": [12235, 7347, 6536, 0, 2534, 1319, 21418, 600],
    "AR": [754, 815, 0, 0, 1208, 488, 0, 0],
    "AS": [5280, 6969, 1232, 0, 4489, 2404, 10291, 558],
    "BR": [7077, 11355, 3688, 0, 6705, 1035, 9281, 1240],
    "CG": [7656, 7149, 761, 0, 5204, 400, 4936, 1010],
    "CH": [1, 154, 100, 0, 592, 0, 1023, 2233],
    "DL": [38, 0, 75, 0, 5698, 0, 3128, 10902],
    "DN": [199, 58, 143, 0, 235, 0, 688, 0],
    "GA": [215, 353, 320, 0, 643, 0, 1579, 0],
    "GJ": [9876, 12840, 5487, 0, 2455, 0, 22070, 279],
    "HP": [770, 1217, 4190, 0, 2224, 1038, 2672, 760],
    "HR": [2641, 3722, 2327, 0, 5138, 0, 3776, 0],
    "JH": [1976, 5700, 846, 0, 4002, 998, 3672, 893],
    "JK": [4573, 3576, 0, 0, 2051, 2600, 5703, 450],
    "KA": [15903, 8184, 16659, 0, 5925, 10823, 7222, 1096],
    "KL": [3013, 4946, 9717, 0, 14585, 0, 11885, 0],
    "LA": [248, 235, 0, 0, 510, 0, 0, 0],
    "LD": [35, 87, 98, 0, 76, 0, 0, 0],
    "MH": [17888, 14978, 7494, 0, 8798, 1891, 22417, 1847],
    "ML": [1605, 997, 44, 0, 2239, 0, 0, 603],
    "MN": [682, 399, 49, 0, 583, 330, 2280, 1148],
    "MP": [9508, 11709, 10009, 0, 18916, 1615, 12596, 1242],
    "MZ": [778, 247, 76, 0, 1029, 369, 451, 0],
    "NL": [996, 487, 0, 0, 1023, 434, 0, 0],
    "OD": [3140, 9551, 3013, 0, 8112, 3186, 9649, 1404],
    "PB": [1396, 3952, 2802, 0, 4166, 226, 4447, 750],
    "PY": [225, 105, 0, 0, 1952, 0, 954, 1828],
    "RJ": [16221, 26074, 6298, 0, 5606, 6695, 27262, 1048],
    "SK": [281, 38, 0, 0, 548, 0, 0, 0],
    "TN": [14717, 15691, 18892, 0, 12181, 0, 66412, 124],
    "TR": [1012, 648, 950, 0, 1355, 0, 1413, 0],
    "TS": [4853, 4196, 4046, 0, 1166, 10566, 4236, 200],
    "UK": [2302, 1843, 1622, 250, 1991, 0, 3157, 960],
    "UP": [17490, 35914, 0, 0, 20475, 8858, 11892, 1188],
    "WB": [2431, 12760, 18183, 1095, 8426, 6841, 19551, 1207],
}
BEDS_PRINTED = [168460, 214603, 125657, 1345, 163058, 62730, 296061, 33570]

# In position. Tables 33, 39: PHC doctors rural, urban. CHCs, rural + urban:
# specialists (68, 86), anaesthetists (70, 88), general duty doctors (72, 90).
# Doctors + specialists at sub-divisional and district hospitals (113) and
# standalone medical colleges (114).
DOCTORS = {
    "AN": [48, 4, 5, 0, 14, 0, 132, 0],
    "AP": [2156, 533, 545, 149, 290, 1050, 443, 3044],
    "AR": [107, 16, 31, 1, 100, 0, 470, 0],
    "AS": [1214, 132, 313, 45, 586, 320, 1230, 2007],
    "BR": [1392, 78, 359, 12, 502, 768, 1455, 1017],
    "CG": [461, 100, 169, 19, 576, 120, 852, 1102],
    "CH": [0, 29, 7, 1, 7, 26, 114, 265],
    "DL": [0, 652, 0, 0, 0, 32, 782, 1072],
    "DN": [17, 2, 10, 2, 4, 15, 53, 54],
    "GA": [59, 22, 6, 0, 33, 56, 182, 391],
    "GJ": [1487, 416, 251, 40, 891, 594, 389, 2656],
    "HP": [458, 27, 11, 2, 195, 846, 569, 501],
    "HR": [434, 134, 54, 10, 591, 595, 1393, 1267],
    "JH": [250, 57, 176, 14, 714, 280, 701, 290],
    "JK": [1044, 147, 245, 50, 673, 0, 1590, 1153],
    "KA": [1879, 326, 367, 112, 148, 1785, 2113, 788],
    "KL": [1845, 356, 42, 3, 1087, 1596, 1787, 1760],
    "LA": [45, 2, 8, 2, 19, 0, 109, 0],
    "LD": [10, 0, 4, 1, 11, 27, 30, 0],
    "MH": [3825, 1115, 1001, 254, 1028, 1941, 1789, 5732],
    "ML": [156, 19, 8, 1, 101, 6, 455, 0],
    "MN": [231, 86, 13, 2, 126, 16, 316, 547],
    "MP": [1198, 398, 99, 16, 777, 1397, 2231, 2050],
    "MZ": [53, 9, 0, 0, 13, 16, 376, 97],
    "NL": [75, 15, 11, 0, 48, 0, 278, 139],
    "OD": [1089, 124, 390, 2, 1827, 513, 1876, 2682],
    "PB": [445, 156, 165, 20, 303, 625, 919, 651],
    "PY": [58, 40, 16, 4, 37, 0, 227, 508],
    "RJ": [2032, 317, 884, 103, 2064, 1002, 1890, 2217],
    "SK": [32, 4, 4, 0, 4, 0, 165, 0],
    "TN": [2520, 420, 615, 31, 1869, 2160, 1074, 6555],
    "TR": [202, 14, 6, 1, 70, 175, 242, 228],
    "TS": [912, 223, 338, 91, 182, 695, 1865, 420],
    "UK": [507, 75, 47, 9, 347, 451, 436, 569],
    "UP": [1682, 551, 1559, 175, 1620, 0, 3484, 936],
    "WB": [1169, 542, 94, 24, 1483, 2714, 1959, 1500],
}
DOCTORS_PRINTED = [29092, 7141, 5913 + 1940, 775 + 421, 15688 + 2652,
                   8120 + 11427 + 47 + 227, 9746 + 14560 + 2391 + 7279, 13807 + 28391]


MOSTLY_CENTRAL = {"DL", "CH", "PY"}


def state_infrastructure() -> list[dict]:
    rows = []
    for sid, name in NAMES.items():
        lakh = population_on_1_april(sid, 2025) / 100
        sc_r, sc_u, phc_r, phc_u, chc_r, chc_u = FACILITIES[sid]
        rows.append({
            "id": sid,
            "name": name,
            "bedsPerLakh": round(sum(BEDS[sid]) / lakh),
            "phcs": phc_r + phc_u,
            "chcs": chc_r + chc_u,
            "subCentres": sc_r + sc_u,
            "doctorsAtPHC": DOCTORS[sid][0] + DOCTORS[sid][1],
            "govtDoctorsPerLakh": None if sid in MOSTLY_CENTRAL else round(sum(DOCTORS[sid]) / lakh, 1),
        })
    return rows


def national_beds_per_1000() -> float:
    people = sum(population_on_1_april(sid, 2025) for sid in NAMES)
    return round(sum(BEDS_PRINTED) / people, 2)

