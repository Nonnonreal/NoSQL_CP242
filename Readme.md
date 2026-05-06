<div align="center">

# 🏟️ CourtConnect

### ระบบจัดการข้อมูลสนามกีฬา — Sports Field Management System

[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-4.21-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-F7DF1E?style=for-the-badge)](LICENSE)

> โปรเจกต์ศึกษาฐานข้อมูล NoSQL (MongoDB) — วิชา NoSQL and Advanced Database Systems  
> Capstone Project 2 | CRUD Operations · REST API · Docker

</div>

---

## 📋 สารบัญ

- [ภาพรวมโปรเจกต์](#-ภาพรวมโปรเจกต์)
- [สถาปัตยกรรมระบบ](#-สถาปัตยกรรมระบบ)
- [Tech Stack](#-tech-stack)
- [เริ่มต้นใช้งาน](#-เริ่มต้นใช้งาน)
- [API Reference](#-api-reference)
- [Data Model](#-data-model)
- [โครงสร้างโปรเจกต์](#-โครงสร้างโปรเจกต์)
- [ฟีเจอร์หลัก](#-ฟีเจอร์หลัก)
- [เอกสารเพิ่มเติม](#-เอกสารเพิ่มเติม)
- [License](#-license)

---

## 🎯 ภาพรวมโปรเจกต์

**CourtConnect** เป็นเว็บแอปพลิเคชันสำหรับจัดการข้อมูลสนามกีฬา ผู้ใช้สามารถ **เพิ่ม ดู แก้ไข และลบ** ข้อมูลสนามกีฬาได้ผ่านหน้าเว็บ โดยข้อมูลทั้งหมดจัดเก็บใน **MongoDB** ซึ่งเป็นฐานข้อมูล NoSQL ประเภท Document Store

### ทำไมถึงเลือก MongoDB?

| เหตุผล | รายละเอียด |
|--------|-----------|
| 📄 **Document Store** | เก็บข้อมูลในรูปแบบ JSON/BSON ที่ยืดหยุ่น ไม่ต้องกำหนด schema ตายตัว |
| 🔀 **Schema-less** | เพิ่ม/ลด field ได้โดยไม่ต้อง `ALTER TABLE` |
| 🏟️ **เหมาะกับข้อมูลสนามกีฬา** | แต่ละสนามอาจมีรายละเอียดต่างกัน เช่น สระว่ายน้ำมีอุณหภูมิน้ำ แต่สนามฟุตบอลไม่มี |
| ⚡ **ใช้งานง่ายกับ Node.js** | MongoDB Driver รองรับ async/await ได้อย่างเต็มที่ |

---

## 🏗️ สถาปัตยกรรมระบบ

```
┌──────────────────┐       HTTP        ┌──────────────────┐      MongoDB      ┌──────────────────┐
│                  │    REST API       │                  │      Driver       │                  │
│     Browser      │ ◄──────────────► │   Express.js     │ ◄──────────────► │    MongoDB 7.0   │
│   (Frontend)     │                  │   (Backend)      │                  │    (Docker)      │
│  HTML / CSS / JS │                  │   Port 3000      │                  │   Port 27017     │
│                  │                  │                  │                  │                  │
└──────────────────┘                  └──────────────────┘                  └──────────────────┘
                                                                            ┌──────────────────┐
                                                                            │  Mongo Express   │
                                                                            │  (DB GUI)        │
                                                                            │  Port 8081       │
                                                                            └──────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | เทคโนโลยี | หน้าที่ |
|:-----:|-----------|---------|
| 🗄️ **Database** | MongoDB 7.0 | เก็บข้อมูลสนามกีฬาในรูปแบบ JSON Document |
| 🖥️ **DB GUI** | Mongo Express 1.0 | จัดการข้อมูล MongoDB ผ่าน Web Browser |
| ⚙️ **Backend** | Node.js + Express.js 4.21 | REST API สำหรับ CRUD Operations |
| 🎨 **Frontend** | HTML / CSS / JavaScript (Vanilla) | Single Page Application (SPA) |
| 🐳 **Infrastructure** | Docker Compose | Container orchestration สำหรับ MongoDB & Mongo Express |

**Dependencies:**

```
express ^4.21.0    cors ^2.8.5    mongodb ^6.9.0    dotenv ^16.4.5    nodemon ^3.1.7 (dev)
```

---

## 🚀 เริ่มต้นใช้งาน

### Prerequisites

| ซอฟต์แวร์ | เวอร์ชันขั้นต่ำ | ลิงก์ดาวน์โหลด |
|-----------|:--------------:|---------------|
| Docker Desktop | Latest | [docker.com](https://www.docker.com/products/docker-desktop/) |
| Node.js | v18+ | [nodejs.org](https://nodejs.org/) |

### ขั้นตอนที่ 1 — Clone Repository

```bash
git clone https://github.com/<your-username>/NoSQL_CP242.git
cd NoSQL_CP242/CourtConnect
```

### ขั้นตอนที่ 2 — รัน MongoDB & Mongo Express (Docker)

```bash
# สร้างและรัน containers ทั้งหมดแบบ background
docker compose up -d

# ตรวจสอบสถานะ containers
docker compose ps
```

> ✅ เมื่อรันสำเร็จ ระบบจะสร้างข้อมูลตัวอย่าง (Sample Data) 6 รายการให้อัตโนมัติ

### ขั้นตอนที่ 3 — ติดตั้ง Dependencies & รัน Server

```bash
# ติดตั้ง dependencies
npm install

# รัน Development Server (auto-reload)
npm run dev

# หรือรัน Production Server
npm start
```

### ขั้นตอนที่ 4 — เปิดใช้งาน 🎉

| Service | URL | คำอธิบาย |
|---------|-----|---------|
| 🌐 **Frontend** | [http://localhost:3000](http://localhost:3000) | หน้าเว็บจัดการสนามกีฬา |
| 🔗 **API** | [http://localhost:3000/api/fields](http://localhost:3000/api/fields) | REST API Endpoint |
| 💚 **Health Check** | [http://localhost:3000/api/health](http://localhost:3000/api/health) | ตรวจสอบสถานะ Server |
| 🖥️ **Mongo Express** | [http://localhost:8081](http://localhost:8081) | Web GUI สำหรับ MongoDB |

### คำสั่ง Docker ที่ใช้บ่อย

| คำสั่ง | คำอธิบาย |
|--------|---------|
| `docker compose up -d` | สร้างและรัน containers แบบ background |
| `docker compose ps` | ดูสถานะ containers ที่กำลังทำงาน |
| `docker compose logs mongodb` | ดู log ของ MongoDB |
| `docker compose down` | หยุดและลบ containers |
| `docker compose down -v` | หยุด ลบ containers **พร้อมลบข้อมูล** |

---

## 📡 API Reference

Base URL: `http://localhost:3000/api`

### CRUD Endpoints

| Method | Endpoint | MongoDB Method | คำอธิบาย |
|:------:|----------|:--------------:|---------|
| `GET` | `/fields` | `find()` | ดึงข้อมูลสนามกีฬาทั้งหมด |
| `GET` | `/fields/:id` | `findOne()` | ดึงข้อมูลสนามกีฬาตาม ID |
| `POST` | `/fields` | `insertOne()` | เพิ่มสนามกีฬาใหม่ |
| `PUT` | `/fields/:id` | `findOneAndUpdate()` | แก้ไขข้อมูลสนามกีฬา |
| `DELETE` | `/fields/:id` | `findOneAndDelete()` | ลบข้อมูลสนามกีฬา |
| `GET` | `/health` | — | ตรวจสอบสถานะ Server |

### Query Parameters (สำหรับ `GET /fields`)

| Parameter | ตัวอย่าง | คำอธิบาย |
|-----------|---------|---------|
| `sportType` | `?sportType=ฟุตบอล` | กรองตามประเภทกีฬา |
| `isAvailable` | `?isAvailable=true` | กรองตามสถานะพร้อมใช้งาน |
| `search` | `?search=สนาม` | ค้นหาชื่อสนาม (regex, case-insensitive) |

### ตัวอย่าง Request/Response

<details>
<summary>📥 <b>POST</b> — เพิ่มสนามกีฬาใหม่</summary>

**Request:**
```json
POST /api/fields
Content-Type: application/json

{
  "name": "สนามฟุตบอล B",
  "sportType": "ฟุตบอล",
  "pricePerHour": 600,
  "isAvailable": true,
  "description": "สนามหญ้าเทียมขนาด 7 คน",
  "location": "โซน B อาคาร 2",
  "capacity": 14
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "✅ เพิ่มข้อมูลสนามกีฬาสำเร็จ!",
  "data": {
    "_id": "6651abc123def456789abcde",
    "name": "สนามฟุตบอล B",
    "sportType": "ฟุตบอล",
    "pricePerHour": 600,
    "isAvailable": true,
    "createdAt": "2025-05-05T10:30:00.000Z",
    "updatedAt": "2025-05-05T10:30:00.000Z"
  }
}
```
</details>

<details>
<summary>✏️ <b>PUT</b> — แก้ไขข้อมูลสนามกีฬา</summary>

**Request:**
```json
PUT /api/fields/6651abc123def456789abcde
Content-Type: application/json

{
  "pricePerHour": 700,
  "isAvailable": false
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "✅ แก้ไขข้อมูลสนามกีฬาสำเร็จ!",
  "data": {
    "_id": "6651abc123def456789abcde",
    "name": "สนามฟุตบอล B",
    "pricePerHour": 700,
    "isAvailable": false,
    "updatedAt": "2025-05-05T11:00:00.000Z"
  }
}
```
</details>

<details>
<summary>🗑️ <b>DELETE</b> — ลบสนามกีฬา</summary>

**Request:**
```
DELETE /api/fields/6651abc123def456789abcde
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "✅ ลบข้อมูลสนามกีฬา \"สนามฟุตบอล B\" สำเร็จ!",
  "data": { ... }
}
```
</details>

---

## 📊 Data Model

### Database: `courtconnect` → Collection: `fields`

แต่ละ Document แทนข้อมูลสนามกีฬา 1 แห่ง โดยใช้ **Embedded Document Pattern** (เก็บข้อมูลครบใน Document เดียว ไม่ต้อง JOIN)

```javascript
{
  "_id":          ObjectId("6651abc123def456789abcde"),  // Primary Key (auto)
  "name":         "สนามฟุตบอล A",                        // ชื่อสนาม (required)
  "sportType":    "ฟุตบอล",                               // ประเภทกีฬา (required)
  "pricePerHour": 800,                                   // ราคา/ชม. (required)
  "isAvailable":  true,                                  // สถานะพร้อมใช้งาน
  "description":  "สนามหญ้าเทียมขนาดมาตรฐาน 11 คน",       // รายละเอียด
  "location":     "โซน A อาคาร 1",                       // ตำแหน่งที่ตั้ง
  "capacity":     22,                                    // ความจุ (คน)
  "imageUrl":     "/images/football.svg",                // รูปภาพ
  "createdAt":    ISODate("2025-05-05T10:30:00.000Z"),   // วันที่สร้าง (auto)
  "updatedAt":    ISODate("2025-05-05T10:30:00.000Z")    // วันที่แก้ไข (auto)
}
```

### Field Specifications

| Field | Type | Required | Default | คำอธิบาย |
|-------|:----:|:--------:|---------|---------|
| `_id` | ObjectId | ✅ auto | สร้างโดย MongoDB | Primary Key (24 hex chars) |
| `name` | String | ✅ | — | ชื่อสนามกีฬา |
| `sportType` | String | ✅ | — | ประเภทกีฬา |
| `pricePerHour` | Number | ✅ | — | ราคาค่าเช่า/ชม. (บาท) |
| `isAvailable` | Boolean | ❌ | `true` | สถานะเปิด/ปิดให้บริการ |
| `description` | String | ❌ | `""` | รายละเอียดเพิ่มเติม |
| `location` | String | ❌ | `""` | ตำแหน่งที่ตั้ง |
| `capacity` | Number | ❌ | `0` | ความจุสูงสุด (คน) |
| `imageUrl` | String | ❌ | `"/images/default.svg"` | URL รูปภาพประกอบ |
| `createdAt` | Date | ✅ auto | `new Date()` | Timestamp สร้าง |
| `updatedAt` | Date | ✅ auto | `new Date()` | Timestamp แก้ไขล่าสุด |

### ข้อมูลตัวอย่าง (Sample Data)

ข้อมูลจำลอง 6 รายการ จะถูกสร้างอัตโนมัติเมื่อรัน Docker ครั้งแรก ผ่าน `mongo-init/init.js`:

| # | ชื่อสนาม | ประเภทกีฬา | ราคา/ชม. | สถานะ | ความจุ |
|:-:|---------|:---------:|:--------:|:-----:|:-----:|
| 1 | สนามฟุตบอล A | ฟุตบอล | ฿800 | 🟢 เปิด | 22 คน |
| 2 | สนามบาสเกตบอล B1 | บาสเกตบอล | ฿500 | 🟢 เปิด | 10 คน |
| 3 | คอร์ตแบดมินตัน C1 | แบดมินตัน | ฿200 | 🟢 เปิด | 4 คน |
| 4 | สนามเทนนิส D1 | เทนนิส | ฿400 | 🔴 ปิด | 4 คน |
| 5 | สนามวอลเลย์บอล E1 | วอลเลย์บอล | ฿350 | 🟢 เปิด | 12 คน |
| 6 | สระว่ายน้ำ F1 | ว่ายน้ำ | ฿150 | 🟢 เปิด | 30 คน |

---

## 📁 โครงสร้างโปรเจกต์

```
NoSQL_CP242/
└── CourtConnect/
    ├── config/
    │   └── database.js              # โมดูลเชื่อมต่อ MongoDB (Connection Pool)
    ├── routes/
    │   └── fields.js                # API Routes — CRUD Operations ทั้งหมด
    ├── mongo-init/
    │   └── init.js                  # Script สร้างข้อมูลตัวอย่าง (Docker Init)
    ├── public/
    │   ├── index.html               # หน้า Frontend (Single Page Application)
    │   ├── css/
    │   │   └── style.css            # Stylesheet (Dark Mode / Glassmorphism)
    │   └── js/
    │       └── app.js               # Frontend Logic — เรียกใช้ API (fetch)
    ├── server.js                    # Entry Point — Express Server
    ├── docker-compose.yml           # Docker Config (MongoDB + Mongo Express)
    ├── package.json                 # Node.js Dependencies
    ├── .env                         # Environment Variables
    ├── PROJECT_DOCUMENTATION.md     # เอกสารประกอบการนำเสนอ (ละเอียด)
    └── README.md                    # README ของโฟลเดอร์ CourtConnect
```

---

## ✨ ฟีเจอร์หลัก

| # | ฟีเจอร์ | คำอธิบาย |
|:-:|---------|---------|
| 1 | 📊 **Dashboard** | แสดงสถิติภาพรวม: จำนวนสนามทั้งหมด, พร้อมใช้งาน, ปิดปรับปรุง, ประเภทกีฬา |
| 2 | 🔍 **Search & Filter** | ค้นหาชื่อสนาม + กรองประเภทกีฬา + กรองสถานะ แบบ real-time |
| 3 | ➕ **CRUD Operations** | เพิ่ม ดู แก้ไข ลบ ข้อมูลสนามกีฬาผ่านหน้าเว็บได้ครบถ้วน |
| 4 | ✅ **Form Validation** | ตรวจสอบข้อมูลที่จำเป็นก่อนส่ง (name, sportType, pricePerHour) |
| 5 | 🪟 **Modal Dialog** | แสดงรายละเอียดสนาม และยืนยันการลบแบบ popup |
| 6 | 🔔 **Toast Notification** | แจ้งผลลัพธ์ (สำเร็จ/ล้มเหลว) แบบ popup มุมบนขวา |
| 7 | 🟢 **Connection Status** | แสดงสถานะการเชื่อมต่อ API แบบ real-time |
| 8 | 📱 **Responsive Design** | รองรับทั้ง Desktop และ Mobile ปรับ Layout อัตโนมัติ |

---

## 📚 เอกสารเพิ่มเติม

- 📄 **[PROJECT_DOCUMENTATION.md](./CourtConnect/PROJECT_DOCUMENTATION.md)** — เอกสารประกอบการนำเสนอโปรเจกต์ฉบับเต็ม ประกอบด้วย:
  - CRUD Operations อธิบายละเอียดพร้อมโค้ด
  - โครงสร้าง Data Model แบบเจาะลึก
  - Use-Case ของแอปพลิเคชัน (5 Use-Cases)
  - สถาปัตยกรรมระบบ
  - อธิบายโค้ดแต่ละไฟล์

---

## 📄 License

โปรเจกต์นี้อยู่ภายใต้ [MIT License](LICENSE)

---

<div align="center">

**CourtConnect** — พัฒนาเพื่อการศึกษาฐานข้อมูล NoSQL 🏟️

Made with ❤️ by CourtConnect Team

</div>