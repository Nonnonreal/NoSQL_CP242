# 🏟️ CourtConnect - Sports Field Management System

> ระบบจัดการข้อมูลและรายละเอียดสนามกีฬา | โปรเจกต์ศึกษาฐานข้อมูล NoSQL (MongoDB)

## 📋 ภาพรวมโปรเจกต์

CourtConnect เป็นเว็บแอปพลิเคชันสำหรับจัดการข้อมูลสนามกีฬา พัฒนาด้วย **Node.js/Express** และ **MongoDB** เพื่อศึกษาการใช้งานฐานข้อมูล NoSQL ครบทุกการทำงาน CRUD

### 🏗️ Tech Stack
| ส่วน | เทคโนโลยี |
|------|-----------|
| Database | MongoDB 7.0 (Docker) |
| DB GUI | Mongo Express 1.0 |
| Backend | Node.js + Express.js |
| Frontend | HTML / CSS / JavaScript (Vanilla) |
| Infrastructure | Docker Compose |

---

## 🚀 วิธีการติดตั้งและรัน

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ติดตั้งแล้ว
- [Node.js](https://nodejs.org/) v18+ ติดตั้งแล้ว

### Step 1: Start MongoDB & Mongo Express (Docker)

```bash
# เปิด Terminal แล้ว cd ไปที่โฟลเดอร์โปรเจกต์
cd CourtConnect

# สร้างและรัน container ทั้ง MongoDB และ Mongo Express
docker compose up -d

# ตรวจสอบสถานะ container
docker compose ps
```

| คำสั่ง | คำอธิบาย |
|--------|----------|
| `docker compose up -d` | สร้างและรัน containers ทั้งหมดแบบ background |
| `docker compose ps` | ดูสถานะ containers ที่กำลังทำงาน |
| `docker compose logs mongodb` | ดู log ของ MongoDB container |
| `docker compose down` | หยุดและลบ containers ทั้งหมด |
| `docker compose down -v` | หยุดและลบ containers พร้อมลบ volume (ข้อมูล) |

> 🌐 **Mongo Express** (Web GUI): http://localhost:8081

### Step 2: Install Dependencies & Start Backend

```bash
# ติดตั้ง dependencies
npm install

# รัน Server (Production)
npm start

# รัน Server (Development - auto-reload)
npm run dev
```

> 🌐 **Frontend**: http://localhost:3000
> 🔗 **API**: http://localhost:3000/api/fields

---

## 📡 API Endpoints

| Method | Endpoint | คำอธิบาย |
|--------|----------|----------|
| `GET` | `/api/fields` | ดึงข้อมูลสนามกีฬาทั้งหมด |
| `GET` | `/api/fields/:id` | ดึงข้อมูลสนามกีฬาตาม ID |
| `POST` | `/api/fields` | เพิ่มสนามกีฬาใหม่ |
| `PUT` | `/api/fields/:id` | แก้ไขข้อมูลสนามกีฬา |
| `DELETE` | `/api/fields/:id` | ลบข้อมูลสนามกีฬา |
| `GET` | `/api/health` | ตรวจสอบสถานะ Server |

---

## 📁 โครงสร้างโปรเจกต์

```
CourtConnect/
├── config/
│   └── database.js          # โมดูลเชื่อมต่อ MongoDB
├── routes/
│   └── fields.js            # API Routes (CRUD)
├── mongo-init/
│   └── init.js              # Script สร้างข้อมูลตัวอย่าง
├── public/
│   ├── index.html           # หน้า Frontend (SPA)
│   ├── css/style.css        # Stylesheet
│   └── js/app.js            # Frontend Logic
├── server.js                # Entry Point
├── docker-compose.yml       # Docker Config
├── package.json             # Node.js Dependencies
├── .env                     # Environment Variables
└── README.md
```
