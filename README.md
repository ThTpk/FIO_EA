# FIO Enterprise Architecture

เว็บไซต์อธิบายสถาปัตยกรรมองค์กร (Enterprise Architecture) ขององค์การอุตสาหกรรมป่าไม้ (อ.อ.ป.)
เผยแพร่ด้วย GitHub Pages: https://thtpk.github.io/FIO_EA/

| หน้า | เนื้อหา |
|---|---|
| `index.html` | ภาพรวม EA ตัวเลขสำคัญ ความเชื่อมโยงยุทธศาสตร์องค์กร–ดิจิทัล แหล่งอ้างอิง |
| `business.html` | Business Architecture: ธุรกิจ 4 กลุ่ม วิสัยทัศน์/ยุทธศาสตร์ โครงสร้างองค์กร ห่วงโซ่คุณค่า Capability Map ทะเบียนกระบวนงาน **Swim Lane 17 กระบวนงาน (ติดป้ายที่มาและระดับความน่าเชื่อถือ)** บริการ และเมทริกซ์ธุรกิจ↔ระบบงาน |
| `data.html` | Data Architecture (ร่าง): กลุ่มข้อมูล ชั้นความลับ PDPA ตาราง CRUD |
| `application.html` | Application Architecture (ร่าง): ทะเบียนระบบงาน TIME การเชื่อมต่อ |
| `technology.html` | Technology Architecture (ร่าง): โครงสร้างพื้นฐาน งบดิจิทัล |
| `roadmap.html` | มาตรการความมั่นคงปลอดภัย ช่องว่าง และแผนที่นำทาง |

## โครงสร้างข้อมูล

- `tools/ea_data.py` — แหล่งข้อมูลเดียวของทุกทะเบียน (C, P, S, D, A, I, T, SC, GP)
- `tools/build.py` — กรอกแบบฟอร์ม `reference data/EA_แบบฟอร์มเก็บข้อมูล.xlsx` (เก็บไว้ในเครื่อง ไม่อยู่ใน repo) และสร้าง `assets/data.js`
- `assets/processes.js` — แบบจำลอง Swim Lane · `assets/swimlane.js` — ตัววาด SVG

```
pip install openpyxl
python tools/build.py          # กรอก Excel + สร้าง data.js
python tools/build.py --js-only
python -m http.server 8000     # ดูเว็บที่ http://localhost:8000
```

## ข้อจำกัด

ข้อมูลด้านธุรกิจรวบรวมจากเอกสารเผยแพร่ของ อ.อ.ป. (เว็บไซต์ แผนวิสาหกิจ 2566–2570 ฉบับปรับปรุง 1/2569 และแผนปฏิบัติการดิจิทัล 2566–2570)
ข้อมูลระบบงาน คะแนน TIME สภาพโครงสร้างพื้นฐาน และสถานะมาตรการความมั่นคงปลอดภัยบางส่วนเป็น **ร่าง/สันนิษฐาน** เพื่อการศึกษา
ต้องยืนยันกับ อ.อ.ป. ก่อนนำไปใช้จริง เว็บไซต์นี้ไม่ใช่เว็บไซต์ทางการของ อ.อ.ป.
