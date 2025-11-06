# 🚂 ระบบจัดการข้อมูลการโอนเงิน - การรถไฟแห่งประเทศไทย

## 📍 ข้อมูลเก็บที่ไหน?

**ระบบใช้ JSON Storage**
```
data/
├── hospitals.json              # ข้อมูลโรงพยาบาล
├── users.json                  # ข้อมูลผู้ใช้
├── transactions_H001.json      # รายการโอนเงิน - รามาธิบดี
├── transactions_H002.json      # รายการโอนเงิน - ศิริราช
└── transactions_H003.json      # รายการโอนเงิน - จุฬาลงกรณ์

uploads/                        # ไฟล์หลักฐาน
```

## 🚀 วิธีใช้งาน

### 1. ติดตั้ง Dependencies
```bash
npm install
```

### 2. รันโปรแกรม
```bash
npm start
```

### 3. เปิดเบราว์เซอร์
```
http://localhost:8080
```

### 4. Login
- **Admin**: `admin` / `admin123`
- **โรงพยาบาล**: `rama_user` / `rama123`

## ✨ ฟีเจอร์

### สำหรับ Admin
- ✅ ดูรายการโอนเงินทั้งหมด
- ✅ เพิ่ม/ลบ รายการโอนเงิน
- ✅ อัพโหลดหลักฐาน
- ✅ จัดการข้อมูล

### สำหรับโรงพยาบาล
- ✅ ดูรายการของตัวเอง
- ✅ อัพโหลดหลักฐาน
- ✅ ค้นหาตามวันที่

## 🛠️ เทคโนโลยี

- **Backend**: Node.js + Express
- **Frontend**: HTML + TailwindCSS + DaisyUI
- **Storage**: JSON Files
- **Auth**: JWT
- **Font**: Sarabun

## 📊 API Endpoints

```
POST   /api/auth/login              - Login
GET    /api/transactions            - ดูรายการ
POST   /api/transactions            - เพิ่มรายการ (Admin)
DELETE /api/transactions/:id        - ลบรายการ (Admin)
POST   /api/files/upload            - อัพโหลดไฟล์
GET    /api/hospitals               - ดูโรงพยาบาล
```

## 💾 Backup

```bash
# Backup ข้อมูล
xcopy /E /I data backup_data
xcopy /E /I uploads backup_uploads
```

## ⚠️ สำคัญ

- ข้อมูลเก็บเป็นไฟล์ JSON
- Backup เป็นประจำ
- เปลี่ยนรหัสผ่าน Admin

**พร้อมใช้งาน!** 🎉
