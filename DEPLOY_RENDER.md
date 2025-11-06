# 🚀 Deploy ไปยัง Render.com

## ✅ ข้อดี Render.com

- ✅ **ฟรี!** มี Free Tier
- ✅ รองรับ Node.js เต็มรูปแบบ
- ✅ เขียนไฟล์ JSON ได้
- ✅ อัพโหลดไฟล์ได้
- ✅ Auto Deploy จาก GitHub
- ✅ มี Persistent Disk (เก็บข้อมูลถาวร)

---

## 📋 ขั้นตอนการ Deploy

### 1. เตรียม GitHub Repository

#### 1.1 สร้าง Repository ใหม่
1. ไปที่ https://github.com/new
2. ตั้งชื่อ: `railway-transfer-system`
3. เลือก **Private** (ถ้าไม่อยากให้คนอื่นเห็น)
4. คลิก **Create repository**

#### 1.2 Push โค้ดขึ้น GitHub
```bash
cd e:/sorpor

# เริ่มต้น Git
git init

# เพิ่มไฟล์ทั้งหมด
git add .

# Commit
git commit -m "Initial commit"

# เชื่อมต่อกับ GitHub
git remote add origin https://github.com/YOUR_USERNAME/railway-transfer-system.git

# Push
git branch -M main
git push -u origin main
```

---

### 2. Deploy บน Render.com

#### 2.1 สร้างบัญชี
1. ไปที่ https://render.com/
2. คลิก **Get Started**
3. Sign up ด้วย GitHub

#### 2.2 สร้าง Web Service
1. คลิก **New +** → **Web Service**
2. เชื่อมต่อ GitHub Repository ของคุณ
3. เลือก `railway-transfer-system`

#### 2.3 ตั้งค่า
```
Name: railway-transfer-system
Environment: Node
Region: Singapore (ใกล้ไทยที่สุด)
Branch: main
Build Command: npm install
Start Command: npm start
```

#### 2.4 เพิ่ม Persistent Disk (สำคัญ!)
1. เลื่อนลงไปที่ **Disks**
2. คลิก **Add Disk**
3. ตั้งค่า:
   ```
   Name: data
   Mount Path: /opt/render/project/src/data
   Size: 1 GB (ฟรี)
   ```

#### 2.5 Environment Variables (ถ้าต้องการ)
```
NODE_ENV=production
```

#### 2.6 Deploy
1. คลิก **Create Web Service**
2. รอ 3-5 นาที
3. เสร็จแล้ว! 🎉

---

## 🌐 เข้าใช้งาน

Render จะให้ URL แบบนี้:
```
https://railway-transfer-system.onrender.com
```

### 🔐 Login
- **Admin**: `admin` / `admin123`
- **โรงพยาบาล**: `rama_user` / `rama123`

---

## 📁 โครงสร้างไฟล์

```
e:/sorpor/
├── data/                   # ข้อมูล JSON (Persistent Disk)
├── uploads/                # ไฟล์อัพโหลด (Persistent Disk)
├── public/                 # Frontend
├── server.js               # Backend
├── package.json
├── render.yaml             # Config สำหรับ Render
└── .gitignore
```

---

## ⚙️ การอัพเดท

### วิธีที่ 1: Auto Deploy (แนะนำ)
```bash
# แก้ไขโค้ด
# ...

# Commit และ Push
git add .
git commit -m "Update features"
git push

# Render จะ Deploy อัตโนมัติ!
```

### วิธีที่ 2: Manual Deploy
1. ไปที่ Render Dashboard
2. เลือก Service
3. คลิก **Manual Deploy** → **Deploy latest commit**

---

## 🔧 Troubleshooting

### ❌ ข้อมูลหาย
**สาเหตุ:** ไม่ได้ตั้งค่า Persistent Disk

**แก้ไข:**
1. ไปที่ Service Settings
2. เพิ่ม Disk ที่ `/opt/render/project/src/data`

### ❌ ไม่สามารถอัพโหลดไฟล์
**สาเหตุ:** ไม่ได้ตั้งค่า Disk สำหรับ uploads

**แก้ไข:**
1. เพิ่ม Disk อีกอันที่ `/opt/render/project/src/uploads`

### ❌ Service หยุดทำงาน (Free Tier)
**สาเหตุ:** Free Tier จะหยุดเมื่อไม่มีคนใช้ 15 นาที

**แก้ไข:**
- Upgrade เป็น Paid Plan ($7/เดือน)
- หรือยอมรับว่าจะรอ 30 วินาทีตอนเปิดครั้งแรก

---

## 💰 ราคา

### Free Tier
- ✅ ฟรี!
- ✅ 750 ชั่วโมง/เดือน
- ⚠️ หยุดทำงานเมื่อไม่มีคนใช้ 15 นาที
- ⚠️ รอ 30 วินาทีตอนเปิดครั้งแรก

### Starter Plan ($7/เดือน)
- ✅ ทำงานตลอด 24/7
- ✅ เร็วกว่า
- ✅ มี Custom Domain

---

## 📊 เปรียบเทียบ

| คุณสมบัติ | Render Free | Render Paid | Railway |
|-----------|-------------|-------------|---------|
| **ราคา** | ฟรี | $7/เดือน | $5/เดือน |
| **ทำงาน 24/7** | ❌ | ✅ | ✅ |
| **Persistent Disk** | ✅ | ✅ | ✅ |
| **Auto Deploy** | ✅ | ✅ | ✅ |
| **Custom Domain** | ❌ | ✅ | ✅ |

---

## 🎯 สรุป

### ขั้นตอนสั้นๆ
1. ✅ Push โค้ดขึ้น GitHub
2. ✅ สร้าง Web Service บน Render
3. ✅ เพิ่ม Persistent Disk
4. ✅ Deploy!

### ข้อดี
- ✅ ฟรี
- ✅ ใช้งานง่าย
- ✅ รองรับ JSON Storage
- ✅ Auto Deploy

### ข้อเสีย
- ⚠️ Free Tier หยุดเมื่อไม่มีคนใช้
- ⚠️ รอ 30 วินาทีตอนเปิดครั้งแรก

**พร้อม Deploy แล้ว!** 🚀
