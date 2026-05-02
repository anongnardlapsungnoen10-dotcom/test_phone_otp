# 🔐 OTP Verification Web App

โปรเจค React + Express เพื่อส่งและยืนยัน OTP ไปยังเบอร์โทรศัพท์

## 📋 ข้อกำหนด

- Node.js v18+
- npm หรือ yarn

## 🚀 วิธีรัน

### 1. รัน Frontend (React + Vite)
```bash
cd D:\my-react-app
npm run dev
```
Frontend จะทำงานที่ http://localhost:5173/

### 2. รัน Backend (Express Server)
ใน **terminal ใหม่**:
```bash
cd D:\my-react-app\server
npm start
```
Backend จะทำงานที่ http://localhost:3000/

### หรือรัน Backend ด้วย watch mode (auto-reload):
```bash
cd D:\my-react-app\server
npm run dev
```

## 📱 วิธีใช้งาน

1. เปิด http://localhost:5173 ในเบราว์เซอร์
2. กรอกเบอร์โทรศัพท์ (เช่น 0812345678)
3. คลิก "ส่ง OTP"
4. ตรวจสอบ console ของ server เพื่อเห็น OTP ที่สร้างขึ้น
5. กรอก OTP และคลิก "ยืนยัน OTP"

## 📝 หมายเหตุ

- OTP มีอายุ **5 นาที**
- สามารถพยายามยืนยัน **3 ครั้ง** ถ้าผิด OTP จะหมดอายุ
- ในเวอร์ชัน demo นี้ OTP จะแสดงในคำตอบ API ด้วย (remove ในเวอร์ชัน production)
- สำหรับส่ง SMS จริง ให้ใช้ Twilio, AWS SNS, หรือ service อื่น

## 🔧 ตัวแก้ไข

### Frontend
- `src/App.jsx` - React component หลัก
- `src/App.css` - Styling

### Backend
- `server/index.js` - Express server และ API endpoints
- `server/package.json` - Dependencies

## 📚 API Endpoints

### POST /api/send-otp
ส่ง OTP ไปยังเบอร์โทรศัพท์

**Request:**
```json
{
  "phoneNumber": "0812345678"
}
```

**Response:**
```json
{
  "success": true,
  "message": "✓ ส่ง OTP ไปยัง 0812345678 แล้ว",
  "demo_otp": "123456"
}
```

### POST /api/verify-otp
ยืนยัน OTP

**Request:**
```json
{
  "phoneNumber": "0812345678",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "✓ ยืนยัน OTP สำเร็จ",
  "phoneNumber": "0812345678",
  "verified": true
}
```

## 🎯 ที่ต้องทำต่อจากนี้

- [ ] เปลี่ยนจาก OTP mock เป็น SMS provider จริง (Twilio, AWS SNS)
- [ ] เพิ่ม Database เก็บข้อมูลโทรศัพท์ (เช่น MongoDB, PostgreSQL)
- [ ] เพิ่ม JWT token สำหรับ authentication
- [ ] Deploy ไป production

สำเร็จ! 🎉
