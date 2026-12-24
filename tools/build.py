# -*- coding: utf-8 -*-
"""Fill the EA form workbook and generate assets/data.js from ea_data.py.

Usage:  python tools/build.py
"""
import copy
import json
import os
import sys

import openpyxl
from openpyxl.styles import Alignment, Font

sys.path.insert(0, os.path.dirname(__file__))
import ea_data as E  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XLSX = os.path.join(ROOT, "reference data", "EA_แบบฟอร์มเก็บข้อมูล.xlsx")
DATAJS = os.path.join(ROOT, "assets", "data.js")


def fill(ws, rows, cols, first=5, last=None, template_row=None):
    """Write rows into columns (letters) starting at `first`; style copied from an empty input row."""
    last = last or ws.max_row
    template_row = template_row or last
    # clear any example rows in the input columns
    for r in range(first, last + 1):
        for c in cols:
            ws[f"{c}{r}"].value = None
    for i, row in enumerate(rows):
        r = first + i
        assert r <= last, f"{ws.title}: too many rows ({len(rows)})"
        for c, v in zip(cols, row):
            cell = ws[f"{c}{r}"]
            cell.value = v
            tpl = ws[f"{c}{template_row}"]
            cell.font = copy.copy(tpl.font)
            cell.fill = copy.copy(tpl.fill)
            cell.border = copy.copy(tpl.border)
            cell.alignment = Alignment(wrap_text=True, vertical="top")
    # reset style of the rows that held examples but are now empty
    for r in range(first + len(rows), min(first + 12, last + 1)):
        for c in cols:
            tpl = ws[f"{c}{template_row}"]
            ws[f"{c}{r}"].font = copy.copy(tpl.font)
            ws[f"{c}{r}"].fill = copy.copy(tpl.fill)


def build_xlsx():
    wb = openpyxl.load_workbook(XLSX)
    fill(wb["1-ขีดความสามารถ"], [c[:7] for c in E.CAPS], "ABCDEFG")
    fill(wb["2-กระบวนงาน"], E.PROCS, "ABCDEFGH")
    fill(wb["3-บริการ"], E.SERVICES, "ABCDEFGH")
    fill(wb["4-กลุ่มข้อมูล"], E.DATA, "ABCDEFGH")
    fill(wb["5-ระบบงาน"], [a[:7] for a in E.APPS], "ABCDEFG")
    fill(wb["6-การเชื่อมต่อ"], E.IFACES, "ABCDEFGH")
    fill(wb["7-ข้อมูลกับระบบงาน"], E.CRUD, "ABCD", template_row=200)
    fill(wb["8-โครงสร้างพื้นฐาน"], E.INFRA, "ABCDEFGH")
    fill(wb["9-ความมั่นคงปลอดภัย"], E.SECURITY, "ABCDEFG")
    fill(wb["10-ช่องว่างและแผนที่นำทาง"], E.GAPS, "ABCDEFGH")

    # sources & assumptions sheet
    name = "แหล่งอ้างอิง"
    if name in wb.sheetnames:
        del wb[name]
    ws = wb.create_sheet(name)
    ws["A1"] = "แหล่งอ้างอิงและสมมติฐานที่ใช้กรอกแบบฟอร์ม (รวบรวม ธันวาคม 2569)"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = ("ข้อมูลธุรกิจ (วิสัยทัศน์ โครงสร้าง ยุทธศาสตร์ สวนป่า) มาจากเอกสารเผยแพร่ของ อ.อ.ป. "
                "ส่วนระบบงาน การเชื่อมต่อ คะแนน TIME สภาพโครงสร้างพื้นฐาน และสถานะมาตรการ เป็นร่างเพื่อการอบรม "
                "ต้องยืนยันกับฝ่ายสารสนเทศและคณะทำงาน EA ก่อนใช้งานจริง")
    ws["A2"].alignment = Alignment(wrap_text=True)
    ws.merge_cells("A2:C2")
    ws.row_dimensions[2].height = 48
    ws.append([])
    ws.append(["หัวข้อ", "แหล่งข้อมูล"])
    for c in "AB":
        ws[f"{c}4"].font = Font(bold=True)
    for t, u in E.SOURCES:
        ws.append([t, u])
    ws.append([])
    ws.append(["รหัสระบบงาน", "ชื่อระบบงาน", "ที่มา (V = ยืนยันจากเอกสาร, P = ยืนยันบางส่วน, I = สันนิษฐาน)"])
    for c in "ABC":
        ws.cell(ws.max_row, "ABC".index(c) + 1).font = Font(bold=True)
    for a in E.APPS:
        ws.append([a[0], a[1], a[7]])
    ws.append([])
    ws.append(["รหัสกลุ่มข้อมูล", "ชื่อกลุ่มข้อมูล", "ที่มา (V = ยืนยันจากเอกสาร, P = ยืนยันบางส่วน, I = สันนิษฐาน)"])
    for i in range(1, 4):
        ws.cell(ws.max_row, i).font = Font(bold=True)
    for d in E.DATA:
        ws.append([d[0], d[1], d[8]])
    ws.append([])
    ws.append(["รหัสโครงสร้างพื้นฐาน", "รายการ", "ที่มา (V = ยืนยันจากเอกสาร, P = ยืนยันบางส่วน, I = สันนิษฐาน)"])
    for i in range(1, 4):
        ws.cell(ws.max_row, i).font = Font(bold=True)
    for r in E.INFRA:
        ws.append([r[0], r[1], r[8]])
    ws.append([])
    ws.append(["รหัสมาตรการ", "มาตรการ", "ระดับหลักฐาน (V/P/I) และหลักฐาน"])
    for i in range(1, 4):
        ws.cell(ws.max_row, i).font = Font(bold=True)
    for r in E.SECURITY:
        ws.append([r[0], r[2], r[7] + ": " + (r[4] or "ไม่มีเอกสารสาธารณะ (สันนิษฐาน)")])
    ws.append([])
    ws.append(["รหัสช่องว่าง", "หลักฐาน (V/P/I)", "โครงการในแผนของ อ.อ.ป. และสถานะ (ปีงบในแผ่นงาน 10 เป็นข้อเสนอของกรณีศึกษา)"])
    for i in range(1, 4):
        ws.cell(ws.max_row, i).font = Font(bold=True)
    for g in E.GAPS:
        ws.append([g[0], g[8], g[9]])
    ws.append([])
    ws.append(["รหัสกระบวนงาน", "ระดับความน่าเชื่อถือของ Swim Lane (V = ตามคู่มือ/ประกาศ, P = บางส่วน, I = สันนิษฐาน)", "เอกสารอ้างอิง"])
    for i in range(1, 4):
        ws.cell(ws.max_row, i).font = Font(bold=True)
    for code, (lvl, refs) in E.PROC_SOURCES.items():
        ws.append([code, lvl, " ; ".join(f"{t} ({u})" if u else t for t, u in refs)])
    ws.column_dimensions["A"].width = 48
    ws.column_dimensions["B"].width = 70
    ws.column_dimensions["C"].width = 80
    wb.save(XLSX)
    print("saved", XLSX)


def time_result(v, q):
    if v >= 3:
        return "Invest" if q >= 3 else "Migrate"
    return "Tolerate" if q >= 3 else "Eliminate"


def build_js():
    keys = lambda rows, names: [dict(zip(names, r)) for r in rows]  # noqa: E731
    apps = keys(E.APPS, ["code", "name", "owner", "maint", "status", "value", "quality", "src"])
    for a in apps:
        a["time"] = time_result(a["value"], a["quality"])
    data = {
        "org": E.ORG,
        "units": keys(E.UNITS, ["abbr", "name", "group", "subs"]),
        "caps": keys(E.CAPS, ["code", "name", "group", "desc", "owner", "level", "tobe", "l2"]),
        "procs": keys(E.PROCS, ["code", "name", "cap", "owner", "apps", "data", "pain", "tobe"]),
        "services": keys(E.SERVICES, ["code", "name", "customer", "channel", "level", "procs", "apps", "tobe"]),
        "data": keys(E.DATA, ["code", "name", "items", "owner", "class", "pii", "source", "tobe", "src"]),
        "fioDataGroups": [{"name": n, "code": c} for n, c in E.FIO_DATA_GROUPS],
        "openData": [{"name": n, "code": c} for n, c in E.OPEN_DATA],
        "appLandscape": [{"layer": l, "apps": a} for l, a in E.APP_LANDSCAPE],
        "apps": apps,
        "ifaces": keys(E.IFACES, ["code", "src", "dst", "data", "method", "freq", "scope", "note"]),
        "crud": keys(E.CRUD, ["data", "app", "use", "note"]),
        "infra": keys(E.INFRA, ["code", "name", "type", "loc", "apps", "year", "cond", "tobe", "src"]),
        "techLayers": [{"layer": l, "current": c, "improve": i} for l, c, i in E.TECH_LAYERS],
        "security": keys(E.SECURITY, ["code", "domain", "control", "status", "evidence", "protects", "owner", "src"]),
        "gaps": keys(E.GAPS, ["code", "domain", "asis", "tobe", "dim", "project", "priority", "year", "src", "fio"]),
        "fioProjects": keys(E.FIO_PROJECTS, ["name", "budget", "due", "status", "gaps"]),
        "sources": [{"title": t, "url": u} for t, u in E.SOURCES],
        "procSources": {k: {"level": v[0], "refs": [{"t": t, "u": u} for t, u in v[1]]} for k, v in E.PROC_SOURCES.items()},
    }
    with open(DATAJS, "w", encoding="utf-8") as f:
        f.write("/* generated by tools/build.py from tools/ea_data.py — do not edit by hand */\n")
        f.write("window.EA = ")
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    print("saved", DATAJS)


if __name__ == "__main__":
    if "--js-only" not in sys.argv:
        build_xlsx()
    build_js()
