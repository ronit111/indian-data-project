"""
Check every curated crime figure against the official PDFs.

    python scripts/verify_crime_sources.py CACHE_DIR

Downloads the reports it needs into CACHE_DIR (about 300 MB, kept between runs),
reads the cited page of each, and fails if a figure is not printed there. Needs
`pdftotext` (poppler). Run it after changing src/crime/sources/curated.py.
Page numbers are PDF pages, not the printed ones.
"""

import re
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from src.crime.sources import curated as c  # noqa: E402

NCRB = "https://www.ncrb.mha.gov.in/uploads"
OLD = f"{NCRB}/nationalcrimerecordsbureau"
SOURCES = {
    "cii2024v1": f"{NCRB}/files/11CrimeinIndia2024-VolumeI.pdf",
    "cii2024v2": f"{NCRB}/files/2CrimeinIndia2024-VolumeII.pdf",
    "cii2024v3": f"{NCRB}/files/3CrimeinIndia2024-VolumeIII.pdf",
    "cii2022v1": f"{OLD}/custom/1701607577CrimeinIndia2022Book1.pdf",
    "cii2022v2": f"{OLD}/custom/1701608364CrimeinIndia2022Book2.pdf",
    "cii2021v1": f"{OLD}/post/1679310394CII2021Volume1.pdf",
    "cii2020v1": f"{OLD}/post/16959885631653645869CII2020Volume1.pdf",
    "cii2020v2": f"{OLD}/custom/1653720991_CII%202020%20Volume%202.pdf",
    "cii2019v1": f"{OLD}/custom/1653730573_CII%202019%20Volume%201.pdf",
    "cii2018t": f"{NCRB}/2022/July/11/custom/crime-in-india/table-1.1_2-2018.pdf",
    "cii2017v1": f"{OLD}/custom/1653885627_Crime%20in%20India%202017%20-%20Volume%201_0_0.pdf",
    "cii2016": f"{OLD}/custom/1653886924_Crime%20in%20India%20-%202016%20Complete%20PDF%20291117.pdf",
    "morth2024": "https://morth.gov.in/backend/documents/uploaded/1781177676_V1gUW8tJWT.pdf",
    "bprd2024": "https://bprd.mha.gov.in/uploads/pdf/Data%20on%20Police%20Organizations%20(2024)_%20(14-07-25)%20All.pdf",
}


def load(name: str, cache: Path) -> list[str]:
    pdf, txt = cache / f"{name}.pdf", cache / f"{name}.txt"
    if not pdf.exists():
        req = urllib.request.Request(SOURCES[name], headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=300) as r, pdf.open("wb") as f:
            shutil.copyfileobj(r, f)
        if pdf.read_bytes()[:4] != b"%PDF":
            pdf.unlink()
            raise SystemExit(f"{name}: the link did not return a PDF")
    if not txt.exists():
        subprocess.run(["pdftotext", "-layout", str(pdf), str(txt)], check=True)
    return txt.read_text(errors="ignore").split("\f")


def numbers(text: str) -> set[float]:
    return {float(n.replace(",", "")) for n in re.findall(r"\d[\d,]*(?:\.\d+)?", text)}


def main(cache: Path) -> int:
    cache.mkdir(parents=True, exist_ok=True)
    docs: dict[str, list[str]] = {}
    bad: list[str] = []
    done = 0

    def pages(src: str, nums: list[int]) -> str:
        docs.setdefault(src, load(src, cache))
        return "\n".join(docs[src][n - 1] for n in nums)

    def on_page(label: str, src: str, nums: list[int], *values: float) -> None:
        """Every value is printed somewhere on the cited pages."""
        nonlocal done
        have = numbers(pages(src, nums))
        for v in values:
            done += 1
            if float(v) not in have:
                bad.append(f"{label}: {v} is not on {src} p{nums}")

    def on_line(label: str, src: str, nums: list[int], start: str, *values: float) -> None:
        """Every value is on one line that starts with `start` (after any serial number)."""
        nonlocal done
        done += len(values)
        rows = [ln for ln in pages(src, nums).split("\n")
                if re.match(rf"\s*(?:\d+[\w.$]*\s+)?{re.escape(start)}[\s*#^@+]", ln)]
        if not any(set(map(float, values)) <= numbers(ln) for ln in rows):
            bad.append(f"{label}: {values} not on one line for {start!r}, {src} p{nums}")

    trend = {t["year"]: t for t in c.NATIONAL_CRIME_TREND}
    for year, (src, page) in {
        "2014": ("cii2016", 50), "2015": ("cii2017v1", 27), "2016": ("cii2018t", 1),
        "2017": ("cii2019v1", 33), "2018": ("cii2020v1", 33), "2019": ("cii2021v1", 33),
        "2020": ("cii2022v1", 33), "2021": ("cii2022v1", 33), "2022": ("cii2024v1", 33),
        "2023": ("cii2024v1", 33), "2024": ("cii2024v1", 33),
    }.items():
        t = trend[year]
        on_line(f"crime {year}", src, [page], year, t["ipc"], t["sll"], t["total"], t["rate"])

    women = {t["year"]: t for t in c.WOMEN_CRIME_TREND}
    for year, (src, page) in {
        "2014": ("cii2016", 180), "2015": ("cii2017v1", 237), "2016": ("cii2017v1", 237),
        "2017": ("cii2019v1", 243), "2018": ("cii2020v1", 247), "2019": ("cii2021v1", 259),
        "2020": ("cii2022v1", 259), "2021": ("cii2022v1", 259), "2022": ("cii2024v1", 329),
        "2023": ("cii2024v1", 329), "2024": ("cii2024v1", 329),
    }.items():
        on_page(f"women {year}", src, [page], women[year]["total"])
    on_line("women 2024 rate", "cii2024v1", [329], "TOTAL ALL INDIA", women["2024"]["total"], women["2024"]["rate"])

    # The rate per lakh women is printed in each edition's snapshot, not in Table 3A.1.
    for src, *years in [("cii2016", "2014", "2015", "2016"), ("cii2019v1", "2018"), ("cii2020v1", "2019", "2020"), ("cii2022v1", "2021", "2022")]:
        text = " ".join(pages(src, list(range(18, 60))).split())
        near = " ".join(text[m.start():m.start() + 260] for m in re.finditer(r"Crimes? against (?:2|women)|women population", text, re.I))
        for y in years:
            done += 1
            if women[y]["rate"] not in numbers(near):
                bad.append(f"women rate {y}: {women[y]['rate']} is not in the {src} snapshot")
    on_line("women 2017 rate", "cii2017v1", [237], "TOTAL ALL INDIA", women["2017"]["total"], women["2017"]["rate"])
    on_line("women 2023 basis", "cii2024v1", [329], "TOTAL ALL INDIA", women["2023"]["total"], women["2022"]["total"])

    cyber = {t["year"]: t for t in c.CYBERCRIME_TREND}
    for year, src, page in [("2020", "cii2020v2", 337), ("2022", "cii2022v2", 343), ("2024", "cii2024v2", 421)]:
        on_line(f"cyber {year}", src, [page], "TOTAL ALL INDIA", cyber[year]["cases"], cyber[year]["rate"])
    on_line("cyber 2018-19", "cii2020v2", [337], "TOTAL ALL INDIA", cyber["2018"]["cases"], cyber["2019"]["cases"])
    on_line("cyber 2021", "cii2022v2", [343], "TOTAL ALL INDIA", cyber["2021"]["cases"])
    on_line("cyber 2023", "cii2024v2", [421], "TOTAL ALL INDIA", cyber["2023"]["cases"])

    for t in c.ROAD_ACCIDENT_TREND:
        on_line(f"road {t['year']}", "morth2024", [42, 43], t["year"], t["accidents"], t["killed"], t["injured"])
    on_page("road causes", "morth2024", [75], *(x["pct"] for x in c.ROAD_ACCIDENT_CAUSES if x["id"] != "other-causes"))

    parts = {"assault-women": [48303, 15609, 8409, 1722, 9865]}
    for x in c.IPC_CRIME_COMPOSITION:
        if x["id"] == "other-ipc":
            continue
        got = parts.get(x["id"], [x["cases"]])
        if sum(got) != x["cases"]:
            bad.append(f"{x['id']}: parts do not add up")
        on_page(x["id"], "cii2024v1", [34, 35, 36, 37, 38], *got)
    for x in c.WOMEN_CRIME_TYPES:
        if x["id"] != "other-women":
            on_page(f"women {x['id']}", "cii2024v1", list(range(330, 358)),
                    *(parts["assault-women"] if x["id"] == "assault" else [x["cases"]]))
    on_page("cyber motives", "cii2024v2", [433, 434, 435],
            *(x["cases"] for x in c.CYBERCRIME_TYPES if x["id"] != "other-cyber"))

    population = {}
    for s in c.STATE_CRIME_RATES:
        on_line(f"crime {s['id']}", "cii2024v1", [47], s["name"], s["total"], s["rate"])
        row = next(ln for ln in pages("cii2024v1", [47]).split("\n") if re.match(rf"\s*\d+\s+{re.escape(s['name'])}\s", ln))
        population[s["id"]] = float(re.findall(r"[\d,.]+", row.split(s["name"])[1])[3])
    for s in c.STATE_WOMEN_CRIME_RATES:
        on_line(f"women {s['id']}", "cii2024v1", [329], s["name"], s["total"], s["rate"])
    for s in c.STATE_ROAD_FATALITIES:
        on_line(f"road {s['id']}", "morth2024", [109, 110], s["name"].replace("&", "and"), s["killed"])
        if abs(s["killed"] / population[s["id"]] - s["rate"]) > 0.0501:
            bad.append(f"road rate {s['id']}: {s['rate']} is not {s['killed']} / {population[s['id']]}")
    for s in c.STATE_POLICE_RATIO:
        on_line(f"police {s['id']}", "bprd2024", [114], s["name"].replace("&", "and"), s["sanctioned"], s["actual"])

    p = c.POLICE_NATIONAL
    on_page("police", "bprd2024", list(range(114, 160)), p["sanctionedStrength"], p["actualStrength"],
            p["sanctionedRatePerLakh"], p["actualRatePerLakh"], p["womenPoliceTotal"])

    j = c.JUSTICE_PIPELINE
    on_page("police disposal", "cii2024v3", list(range(177, 181)), j["totalCasesForInvestigation"],
            j["casesInvestigated"], j["chargesheetFiled"], j["chargesheetRate"], j["pendingInvestigation"])
    on_page("court disposal", "cii2024v3", list(range(265, 269)), j["pendingAtStart"], j["totalCasesForTrial"],
            j["casesTrialCompleted"], j["convicted"], j["acquitted"], j["discharged"],
            j["convictionRate"], j["pendingTrial"], j["pendencyRate"])
    on_line("trial durations", "cii2024v3", [299], "TOTAL ALL INDIA", *c.TRIALS_COMPLETED_BY_DURATION.values())
    on_line("pending by age", "cii2024v3", [304], "Total Cognizable IPC/BNS crimes", *c.PENDING_TRIALS_BY_AGE.values())

    for b in bad:
        print("MISMATCH", b)
    print(f"{done} figures checked, {len(bad)} mismatches")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main(Path(sys.argv[1])))
