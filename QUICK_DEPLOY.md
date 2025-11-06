# ⚡ Quick Deploy Guide

## 🚀 Deploy ไปยัง Render.com ใน 5 นาที

### 1. Push ขึ้น GitHub
```bash
cd e:/sorpor
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/railway-transfer-system.git
git push -u origin main
```

### 2. Deploy บน Render
1. ไปที่ https://render.com/
2. Sign up ด้วย GitHub
3. คลิก **New +** → **Web Service**
4. เลือก Repository: `railway-transfer-system`
5. ตั้งค่า:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
6. เพิ่ม **Disk**:
   - Name: `data`
   - Mount Path: `/opt/render/project/src/data`
   - Size: 1 GB
7. คลิก **Create Web Service**

### 3. เสร็จแล้ว! 🎉

URL: `https://railway-transfer-system.onrender.com`

**Login:**
- Admin: `admin` / `admin123`
- โรงพยาบาล: `rama_user` / `rama123`

---

## 📝 หมายเหตุ

- ✅ Free Tier ใช้ได้ฟรี
- ⚠️ หยุดทำงานเมื่อไม่มีคนใช้ 15 นาที
- ⚠️ รอ 30 วินาทีตอนเปิดครั้งแรก
- ✅ ข้อมูลไม่หาย (มี Persistent Disk)

**Happy Deploying! 🚀**
