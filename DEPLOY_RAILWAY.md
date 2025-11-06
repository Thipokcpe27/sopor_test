# 🚀 Deploy ไปยัง Railway.app (แนะนำ!)

## ✅ ทำไมต้อง Railway?

- ✅ **ฟรี $5/เดือน** (พอใช้งานได้)
- ✅ รองรับ Node.js เต็มรูปแบบ
- ✅ **เขียนไฟล์ได้** (ไม่ต้องใช้ Persistent Disk)
- ✅ อัพโหลดไฟล์ได้
- ✅ Deploy ง่ายกว่า Render
- ✅ ทำงาน 24/7
- ✅ ไม่มีค่าใช้จ่ายเพิ่มเติม

---

## 📋 ขั้นตอนการ Deploy

### 1. สร้างบัญชี Railway

1. ไปที่ https://railway.app/
2. คลิก **Login**
3. เลือก **Login with GitHub**
4. อนุญาต Railway เข้าถึง GitHub

---

### 2. Deploy จาก GitHub

#### 2.1 สร้าง Project ใหม่
1. คลิก **New Project**
2. เลือก **Deploy from GitHub repo**
3. เลือก Repository: **sopor_test**
4. คลิก **Deploy Now**

#### 2.2 รอ Deploy (1-2 นาที)
Railway จะ:
- ✅ ติดตั้ง Dependencies อัตโนมัติ
- ✅ รัน `npm start`
- ✅ สร้าง URL ให้

---

### 3. ตั้งค่า Environment Variables (ถ้าต้องการ)

1. คลิกที่ Service
2. ไปที่ **Variables**
3. เพิ่ม:
   ```
   NODE_ENV=production
   PORT=8080
   ```

---

### 4. เปิดใช้งาน

1. คลิกที่ **Settings**
2. ไปที่ **Networking**
3. คลิก **Generate Domain**
4. จะได้ URL แบบนี้:
   ```
   https://sopor-test-production.up.railway.app
   ```

---

## 🌐 เข้าใช้งาน

### URL ของคุณ
```
https://sopor-test-production.up.railway.app
```

### 🔐 Login
- **Admin**: `admin` / `admin123`
- **โรงพยาบาล**: `rama_user` / `rama123`

---

## 📊 ตรวจสอบการใช้งาน

### Dashboard
1. ไปที่ https://railway.app/dashboard
2. เลือก Project
3. ดูสถิติ:
   - CPU Usage
   - Memory Usage
   - Network
   - **เครดิตคงเหลือ**

### เครดิตฟรี
- ✅ $5/เดือน
- ✅ Reset ทุกวันที่ 1
- ✅ พอสำหรับระบบขนาดเล็ก-กลาง

---

## 🔧 การอัพเดท

### Auto Deploy (แนะนำ)
```bash
# แก้ไขโค้ด
# ...

# Commit และ Push
git add .
git commit -m "Update features"
git push

# Railway จะ Deploy อัตโนมัติ!
```

### Manual Deploy
1. ไปที่ Railway Dashboard
2. คลิก **Redeploy**

---

## 💰 ราคา

### Hobby Plan (ฟรี)
- ✅ $5 เครดิตฟรี/เดือน
- ✅ 500 ชั่วโมงทำงาน/เดือน
- ✅ 8 GB RAM
- ✅ 100 GB Network
- ✅ เขียนไฟล์ได้

### Developer Plan ($5/เดือน)
- ✅ $5 เครดิต + $5 เพิ่มเติม = $10/เดือน
- ✅ 1000 ชั่วโมงทำงาน/เดือน
- ✅ Priority Support

---

## 📊 เปรียบเทียบ

| คุณสมบัติ | Railway (ฟรี) | Render (ฟรี) |
|-----------|---------------|--------------|
| **ราคา** | $5 เครดิต/เดือน | ฟรี |
| **ทำงาน 24/7** | ✅ | ❌ (หยุดเมื่อไม่ใช้) |
| **เขียนไฟล์** | ✅ | ❌ (ต้องซื้อ Disk) |
| **Auto Deploy** | ✅ | ✅ |
| **Custom Domain** | ✅ | ❌ |
| **ความเร็ว** | ⚡ เร็ว | 🐌 ช้า (Free Tier) |

---

## 🎯 สรุป

### ขั้นตอนสั้นๆ
1. ✅ Login Railway ด้วย GitHub
2. ✅ Deploy from GitHub repo
3. ✅ Generate Domain
4. ✅ เสร็จแล้ว!

### ข้อดี
- ✅ ฟรี $5/เดือน
- ✅ ใช้งานง่ายที่สุด
- ✅ เขียนไฟล์ได้ (ไม่ต้องซื้อ Disk)
- ✅ ทำงาน 24/7
- ✅ Deploy อัตโนมัติ

### ข้อเสีย
- ⚠️ เครดิตฟรีอาจหมดถ้าใช้งานหนัก
- ⚠️ ต้องใส่บัตรเครดิตถ้าต้องการใช้เกิน $5

**Railway คือตัวเลือกที่ดีที่สุดสำหรับระบบนี้!** 🚀
