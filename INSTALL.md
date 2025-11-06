# 📦 คู่มือติดตั้ง

## ✅ สิ่งที่ต้องติดตั้งก่อน

### 1. ติดตั้ง Node.js
1. ดาวน์โหลด Node.js จาก: https://nodejs.org/
2. เลือก LTS Version (แนะนำ)
3. ติดตั้งตามขั้นตอน
4. ตรวจสอบการติดตั้ง:
```bash
node --version
npm --version
```

## 🚀 ติดตั้งโปรแกรม

### 1. เปิด Terminal/PowerShell
```bash
cd e:/sorpor
```

### 2. ติดตั้ง Dependencies
```bash
npm install
```

### 3. รันโปรแกรม
```bash
npm start
```

### 4. เปิดเบราว์เซอร์
```
http://localhost:8080
```

## 🔐 Login

### Admin (เห็นทุกอย่าง)
- Username: `admin`
- Password: `admin123`

### โรงพยาบาล (เห็นเฉพาะของตัวเอง)
- Username: `rama_user`
- Password: `rama123`

หรือ

- Username: `siriraj_user`
- Password: `siriraj123`

## 📁 โครงสร้างโปรเจค

```
e:/sorpor/
├── server.js              # Backend Server
├── package.json           # Dependencies
├── public/               # Frontend
│   ├── index.html        # หน้าเว็บ
│   └── app.js            # JavaScript
├── data/                 # ข้อมูล JSON (สร้างอัตโนมัติ)
│   ├── hospitals.json
│   ├── users.json
│   └── transactions_*.json
└── uploads/              # ไฟล์อัพโหลด (สร้างอัตโนมัติ)
```

## ✨ ฟีเจอร์

### Admin
- ✅ ดูรายการโอนเงินทั้งหมด
- ✅ เพิ่มรายการโอนเงิน
- ✅ ลบรายการโอนเงิน
- ✅ อัพโหลดหลักฐาน
- ✅ ค้นหาตามวันที่

### โรงพยาบาล
- ✅ ดูรายการของตัวเอง
- ✅ อัพโหลดหลักฐาน
- ✅ ค้นหาตามวันที่
- ✅ ดูสถิติ

## 💾 Backup ข้อมูล

### Windows
```bash
xcopy /E /I data backup_data
xcopy /E /I uploads backup_uploads
```

### หรือใช้ ZIP
```bash
Compress-Archive -Path data,uploads -DestinationPath backup.zip
```

## 🔧 แก้ปัญหา

### ❌ npm ไม่ทำงาน
- ติดตั้ง Node.js ใหม่
- Restart Terminal

### ❌ Port 8080 ถูกใช้งาน
- แก้ไข `PORT` ใน `server.js`

### ❌ ข้อมูลหาย
- Restore จาก backup
- หรือลบโฟลเดอร์ `data/` และรันใหม่

## 📞 ติดต่อ

- Email: it@railway.co.th
- Tel: 02-XXX-XXXX

**พร้อมใช้งาน!** 🎉
