"""
Curated healthcare data from authoritative Indian government sources.

Sources:
  - NFHS-6 (2023-24) State/UT Fact Sheets (IIPS): immunization coverage
    https://www.nfhsiips.in/nfhsuser/nfhs6.php

State facilities, beds and doctors are in health_dynamics.py. Headline numbers
are not typed anywhere: main.py takes them from the series it publishes.

IMPORTANT: Every number must be cross-checked against primary source documents.
This file is manually curated.
"""

# ── Immunization Coverage (NFHS-6 2023-24) ────────────────────────
# Source: National Family Health Survey (NFHS-6) 2023-24 — State/UT Fact
# Sheets, IIPS (provisional). https://www.nfhsiips.in/nfhsuser/nfhs6.php
# Children age 12-23 months; NFHS-6 Total (rural+urban) column:
#   fullImmunization: factsheet indicator 44 (fully vaccinated, either
#                     vaccination card or mother's recall)
#   bcg:     indicator 47 (received BCG)
#   measles: indicator 50 (first dose of measles-containing vaccine)
#   dpt3:    indicator 49 (3 doses of pentavalent vaccine)
# National anchors: full 82.6, BCG 95.0, measles-1 91.7, pentavalent-3 89.2.
#
# Note: fullImmunization matches the Census domain's NFHS-6 stateHealth value
# (same factsheet indicator). Per-state values extracted programmatically from
# the factsheet text and validated; fullImmunization cross-checked identical to
# the independent census extraction.
#
# Manipur RETAINED from NFHS-5 (2019-21): NFHS-6 did not survey Manipur, so its
# four values are the only non-NFHS-6 row here (flagged inline).
# ✅ REFRESHED 2026-06 to NFHS-6 (was NFHS-5 2019-21).

IMMUNIZATION_STATES = [
    {"id": "UP", "name": "Uttar Pradesh", "fullImmunization": 81.4, "bcg": 94.3, "measles": 90.4, "dpt3": 88.1},
    {"id": "MH", "name": "Maharashtra", "fullImmunization": 83.4, "bcg": 94.7, "measles": 93.5, "dpt3": 90.4},
    {"id": "BR", "name": "Bihar", "fullImmunization": 77.3, "bcg": 95.3, "measles": 89.9, "dpt3": 87.6},
    {"id": "WB", "name": "West Bengal", "fullImmunization": 88.1, "bcg": 97.3, "measles": 95.3, "dpt3": 93.7},
    {"id": "MP", "name": "Madhya Pradesh", "fullImmunization": 81.5, "bcg": 95.7, "measles": 92.0, "dpt3": 88.6},
    {"id": "TN", "name": "Tamil Nadu", "fullImmunization": 90.0, "bcg": 95.0, "measles": 94.5, "dpt3": 92.8},
    {"id": "RJ", "name": "Rajasthan", "fullImmunization": 80.6, "bcg": 92.9, "measles": 90.3, "dpt3": 87.2},
    {"id": "KA", "name": "Karnataka", "fullImmunization": 90.2, "bcg": 96.4, "measles": 95.6, "dpt3": 93.3},
    {"id": "GJ", "name": "Gujarat", "fullImmunization": 81.7, "bcg": 95.7, "measles": 89.2, "dpt3": 86.6},
    {"id": "AP", "name": "Andhra Pradesh", "fullImmunization": 87.7, "bcg": 96.6, "measles": 96.0, "dpt3": 94.5},
    {"id": "TS", "name": "Telangana", "fullImmunization": 80.9, "bcg": 95.1, "measles": 92.9, "dpt3": 88.7},
    {"id": "OD", "name": "Odisha", "fullImmunization": 90.8, "bcg": 95.3, "measles": 94.0, "dpt3": 93.8},
    {"id": "KL", "name": "Kerala", "fullImmunization": 84.9, "bcg": 96.8, "measles": 92.8, "dpt3": 88.8},
    {"id": "JH", "name": "Jharkhand", "fullImmunization": 78.1, "bcg": 94.9, "measles": 89.5, "dpt3": 87.3},
    {"id": "AS", "name": "Assam", "fullImmunization": 81.7, "bcg": 94.0, "measles": 90.5, "dpt3": 88.6},
    {"id": "PB", "name": "Punjab", "fullImmunization": 77.7, "bcg": 97.8, "measles": 92.3, "dpt3": 86.7},
    {"id": "CG", "name": "Chhattisgarh", "fullImmunization": 77.9, "bcg": 93.2, "measles": 89.9, "dpt3": 85.4},
    {"id": "HR", "name": "Haryana", "fullImmunization": 79.7, "bcg": 94.2, "measles": 90.1, "dpt3": 86.8},
    {"id": "UK", "name": "Uttarakhand", "fullImmunization": 86.0, "bcg": 97.9, "measles": 95.4, "dpt3": 93.7},
    {"id": "JK", "name": "Jammu & Kashmir", "fullImmunization": 89.4, "bcg": 97.5, "measles": 95.0, "dpt3": 93.6},
    {"id": "HP", "name": "Himachal Pradesh", "fullImmunization": 90.1, "bcg": 97.9, "measles": 95.7, "dpt3": 95.2},
    {"id": "DL", "name": "Delhi", "fullImmunization": 80.7, "bcg": 87.3, "measles": 83.9, "dpt3": 82.9},
    {"id": "GA", "name": "Goa", "fullImmunization": 93.8, "bcg": 98.6, "measles": 98.6, "dpt3": 98.6},
    {"id": "TR", "name": "Tripura", "fullImmunization": 74.4, "bcg": 87.0, "measles": 82.7, "dpt3": 80.0},
    {"id": "MN", "name": "Manipur", "fullImmunization": 68.8, "bcg": 95.4, "measles": 76.6, "dpt3": 81.4},  # RETAINED NFHS-5 (NFHS-6 did not survey Manipur)
    {"id": "ML", "name": "Meghalaya", "fullImmunization": 75.3, "bcg": 90.4, "measles": 83.2, "dpt3": 79.3},
    {"id": "NL", "name": "Nagaland", "fullImmunization": 64.3, "bcg": 86.0, "measles": 79.4, "dpt3": 73.4},
    {"id": "MZ", "name": "Mizoram", "fullImmunization": 72.1, "bcg": 92.6, "measles": 89.5, "dpt3": 77.6},
    {"id": "SK", "name": "Sikkim", "fullImmunization": 92.9, "bcg": 96.2, "measles": 94.5, "dpt3": 94.5},
    {"id": "AR", "name": "Arunachal Pradesh", "fullImmunization": 75.9, "bcg": 89.3, "measles": 83.8, "dpt3": 82.0},
]
