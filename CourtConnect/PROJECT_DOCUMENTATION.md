# 📄 CourtConnect - Project Documentation
# เอกสารประกอบการนำเสนอโปรเจกต์ NoSQL (Capstone Project 2)

> **วิชา:** NoSQL and Advanced Database Systems  
> **ฐานข้อมูลที่ใช้:** MongoDB 7.0 (Document-based NoSQL)  
> **Use-Case:** ระบบจัดการข้อมูลสนามกีฬา (Sports Field Management System)

---

## 📑 สารบัญ

1. [ภาพรวมโปรเจกต์](#1-ภาพรวมโปรเจกต์)
2. [การติดตั้ง Docker และ MongoDB](#2-การติดตั้ง-docker-และ-mongodb)
3. [CRUD Operations อธิบายละเอียด](#3-crud-operations-อธิบายละเอียด)
4. [โครงสร้าง Data Model (Document Schema)](#4-โครงสร้าง-data-model)
5. [สถาปัตยกรรมแอปพลิเคชัน](#5-สถาปัตยกรรมแอปพลิเคชัน)
6. [Use-Case ของแอปพลิเคชัน](#6-use-case-ของแอปพลิเคชัน)
7. [อธิบายโค้ดแต่ละไฟล์](#7-อธิบายโค้ดแต่ละไฟล์)
8. [สรุปผลการทำงาน](#8-สรุปผลการทำงาน)

---

## 1. ภาพรวมโปรเจกต์

**CourtConnect** คือเว็บแอปพลิเคชันสำหรับจัดการข้อมูลสนามกีฬา ผู้ใช้สามารถเพิ่ม ดู แก้ไข และลบข้อมูลสนามกีฬาได้ผ่านหน้าเว็บ โดยข้อมูลทั้งหมดถูกเก็บใน MongoDB ซึ่งเป็นฐานข้อมูลแบบ NoSQL ประเภท Document Store

### Tech Stack

| ส่วน | เทคโนโลยี | หน้าที่ |
|------|-----------|---------|
| Database | MongoDB 7.0 | เก็บข้อมูลสนามกีฬาในรูปแบบ JSON Document |
| DB GUI | Mongo Express 1.0 | ดูและจัดการข้อมูลใน MongoDB ผ่าน Browser |
| Backend | Node.js + Express.js | สร้าง REST API สำหรับ CRUD Operations |
| Frontend | HTML / CSS / JavaScript | หน้าเว็บสำหรับผู้ใช้งาน (SPA) |
| Infrastructure | Docker Compose | รัน MongoDB และ Mongo Express ใน Container |

### ทำไมถึงเลือก MongoDB?

- **Document Store**: เก็บข้อมูลในรูปแบบ JSON/BSON ที่ยืดหยุ่น ไม่ต้องกำหนด schema ตายตัว
- **Schema-less**: สามารถเพิ่ม/ลด field ได้โดยไม่ต้อง ALTER TABLE
- **เหมาะกับข้อมูลสนามกีฬา**: แต่ละสนามอาจมีรายละเอียดต่างกัน เช่น สระว่ายน้ำอาจมีข้อมูลอุณหภูมิน้ำ แต่สนามฟุตบอลไม่มี
- **ใช้งานง่ายกับ Node.js**: MongoDB Driver สำหรับ Node.js รองรับ async/await

---

## 2. การติดตั้ง Docker และ MongoDB

### 2.1 ไฟล์ docker-compose.yml

ไฟล์นี้กำหนดว่า Docker ต้องสร้าง Container อะไรบ้าง:

```yaml
services:
  # Container ที่ 1: MongoDB (ฐานข้อมูล)
  mongodb:
    image: mongo:7.0                     # ใช้ MongoDB เวอร์ชัน 7.0
    container_name: courtconnect-mongo
    ports:
      - "27017:27017"                    # เปิด port 27017
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password123
      MONGO_INITDB_DATABASE: courtconnect
    volumes:
      - mongodb_data:/data/db            # เก็บข้อมูลถาวร
      - ./mongo-init/init.js:/docker-entrypoint-initdb.d/init.js:ro

  # Container ที่ 2: Mongo Express (Web GUI)
  mongo-express:
    image: mongo-express:1.0
    container_name: courtconnect-express
    ports:
      - "8081:8081"                      # เปิด port 8081
    depends_on:
      - mongodb                          # รอ MongoDB พร้อมก่อน
```

### 2.2 คำสั่งรัน Docker

```bash
# สร้างและรัน containers ทั้งหมดแบบ background
docker compose up -d

# ตรวจสอบสถานะ containers
docker compose ps

# ดู log ของ MongoDB
docker compose logs mongodb

# หยุดและลบ containers
docker compose down
```

### 2.3 หลักฐานการทำงาน Docker

เมื่อรัน `docker compose ps` จะเห็น:

| Container | Image | Port | Status |
|-----------|-------|------|--------|
| courtconnect-mongo | mongo:7.0 | 27017 | Running |
| courtconnect-express | mongo-express:1.0 | 8081 | Running |

- **MongoDB** เข้าถึงได้ที่ `mongodb://localhost:27017`
- **Mongo Express** เข้าถึงได้ที่ `http://localhost:8081`

### 2.4 ข้อมูลตัวอย่าง (mongo-init/init.js)

เมื่อ MongoDB Container เริ่มทำงานครั้งแรก จะรันสคริปต์ `init.js` อัตโนมัติ เพื่อสร้างข้อมูลตัวอย่าง 6 รายการ:

```javascript
db = db.getSiblingDB('courtconnect');
db.createCollection('fields');
db.fields.insertMany([
  {
    name: "สนามฟุตบอล A",
    sportType: "ฟุตบอล",
    pricePerHour: 800,
    isAvailable: true,
    description: "สนามหญ้าเทียมขนาดมาตรฐาน 11 คน",
    location: "โซน A อาคาร 1",
    capacity: 22,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  // ... อีก 5 รายการ (บาสเกตบอล, แบดมินตัน, เทนนิส, วอลเลย์บอล, ว่ายน้ำ)
]);
```

---

## 3. CRUD Operations อธิบายละเอียด

### ตารางสรุป CRUD

| Operation | HTTP Method | Endpoint | MongoDB Method | คำอธิบาย |
|-----------|-------------|----------|----------------|----------|
| **Create** | POST | `/api/fields` | `insertOne()` | เพิ่มสนามกีฬาใหม่ |
| **Read All** | GET | `/api/fields` | `find()` | ดึงข้อมูลสนามทั้งหมด |
| **Read One** | GET | `/api/fields/:id` | `findOne()` | ดึงข้อมูลสนามตาม ID |
| **Update** | PUT | `/api/fields/:id` | `findOneAndUpdate()` | แก้ไขข้อมูลสนาม |
| **Delete** | DELETE | `/api/fields/:id` | `findOneAndDelete()` | ลบข้อมูลสนาม |

---

### 3.1 CREATE — เพิ่มข้อมูลสนามกีฬาใหม่

**Endpoint:** `POST /api/fields`

**โค้ด Backend (routes/fields.js):**
```javascript
router.post('/', async (req, res) => {
  const db = getDB();
  const collection = db.collection('fields');

  // ดึงข้อมูลจาก Request Body
  const { name, sportType, pricePerHour, isAvailable, description, location, capacity } = req.body;

  // Validation - ตรวจสอบข้อมูลจำเป็น
  if (!name || !sportType || pricePerHour === undefined) {
    return res.status(400).json({ success: false, message: 'กรุณากรอกข้อมูลที่จำเป็น' });
  }

  // สร้าง Document ใหม่
  const newField = {
    name, sportType,
    pricePerHour: Number(pricePerHour),
    isAvailable: isAvailable !== false,
    description: description || '',
    location: location || '',
    capacity: Number(capacity) || 0,
    createdAt: new Date(),
    updatedAt: new Date()
  };

  // บันทึกลง MongoDB ด้วย insertOne()
  const result = await collection.insertOne(newField);

  res.status(201).json({
    success: true,
    data: { _id: result.insertedId, ...newField }
  });
});
```

**ตัวอย่าง Request:**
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

**ตัวอย่าง Response (201 Created):**
```json
{
  "success": true,
  "message": "✅ เพิ่มข้อมูลสนามกีฬาสำเร็จ!",
  "data": {
    "_id": "6651abc123def456...",
    "name": "สนามฟุตบอล B",
    "sportType": "ฟุตบอล",
    "pricePerHour": 600,
    "createdAt": "2025-05-05T..."
  }
}
```

**MongoDB Method ที่ใช้:** `collection.insertOne(document)` — เพิ่ม Document 1 รายการเข้า Collection

---

### 3.2 READ — ดึงข้อมูลสนามกีฬา

#### Read All (ดึงทั้งหมด + Filter)

**Endpoint:** `GET /api/fields`

**โค้ด Backend:**
```javascript
router.get('/', async (req, res) => {
  const db = getDB();
  const collection = db.collection('fields');

  // สร้าง Filter จาก Query Parameters
  const filter = {};
  if (req.query.sportType) filter.sportType = req.query.sportType;
  if (req.query.isAvailable !== undefined) filter.isAvailable = req.query.isAvailable === 'true';
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };

  // ดึงข้อมูลด้วย find() + sort เรียงจากใหม่ไปเก่า
  const fields = await collection
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();

  res.status(200).json({ success: true, count: fields.length, data: fields });
});
```

**ตัวอย่าง Query Parameters:**
- `GET /api/fields` → ดึงทั้งหมด
- `GET /api/fields?sportType=ฟุตบอล` → กรองเฉพาะฟุตบอล
- `GET /api/fields?isAvailable=true` → กรองเฉพาะที่พร้อมใช้งาน
- `GET /api/fields?search=สระ` → ค้นหาชื่อที่มีคำว่า "สระ"

**MongoDB Method ที่ใช้:** `collection.find(filter)` — ค้นหา Documents ที่ตรงเงื่อนไข  
**MongoDB Operator:** `$regex` — ค้นหาแบบ Pattern Matching, `$options: 'i'` — ไม่สนตัวพิมพ์ใหญ่เล็ก

#### Read One (ดึงรายการเดียวตาม ID)

**Endpoint:** `GET /api/fields/:id`

```javascript
router.get('/:id', async (req, res) => {
  // ตรวจสอบรูปแบบ ObjectId (24 hex characters)
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'รูปแบบ ID ไม่ถูกต้อง' });
  }

  // ค้นหาด้วย findOne() ตาม _id
  const field = await collection.findOne({ _id: new ObjectId(req.params.id) });

  if (!field) return res.status(404).json({ success: false, message: 'ไม่พบข้อมูล' });

  res.status(200).json({ success: true, data: field });
});
```

**MongoDB Method ที่ใช้:** `collection.findOne({ _id: ObjectId })` — ค้นหา Document 1 รายการตาม ID

---

### 3.3 UPDATE — แก้ไขข้อมูลสนามกีฬา

**Endpoint:** `PUT /api/fields/:id`

**โค้ด Backend:**
```javascript
router.put('/:id', async (req, res) => {
  // สร้าง Update Object เฉพาะ field ที่ส่งมา
  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (sportType !== undefined) updateData.sportType = sportType;
  if (pricePerHour !== undefined) updateData.pricePerHour = Number(pricePerHour);
  // ... field อื่นๆ
  updateData.updatedAt = new Date();  // อัปเดต timestamp

  // อัปเดตด้วย findOneAndUpdate() + $set operator
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(req.params.id) },   // เงื่อนไขค้นหา
    { $set: updateData },                    // ข้อมูลที่จะอัปเดต
    { returnDocument: 'after' }              // คืน document หลังอัปเดต
  );

  res.status(200).json({ success: true, data: result });
});
```

**ตัวอย่าง Request:**
```json
PUT /api/fields/6651abc123def456
Content-Type: application/json

{
  "pricePerHour": 700,
  "isAvailable": false
}
```

**MongoDB Method ที่ใช้:** `collection.findOneAndUpdate(filter, update, options)`  
**MongoDB Operator:** `$set` — กำหนดค่า field ที่ระบุ (ไม่กระทบ field อื่น)

---

### 3.4 DELETE — ลบข้อมูลสนามกีฬา

**Endpoint:** `DELETE /api/fields/:id`

**โค้ด Backend:**
```javascript
router.delete('/:id', async (req, res) => {
  // ตรวจสอบ ID
  if (!ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: 'รูปแบบ ID ไม่ถูกต้อง' });
  }

  // ลบด้วย findOneAndDelete()
  const result = await collection.findOneAndDelete({
    _id: new ObjectId(req.params.id)
  });

  if (!result) return res.status(404).json({ success: false, message: 'ไม่พบข้อมูล' });

  res.status(200).json({
    success: true,
    message: `ลบข้อมูลสนามกีฬา "${result.name}" สำเร็จ!`,
    data: result
  });
});
```

**MongoDB Method ที่ใช้:** `collection.findOneAndDelete(filter)` — ค้นหาและลบ Document พร้อมคืนค่าข้อมูลที่ถูกลบ

---

## 4. โครงสร้าง Data Model

### Document Schema ของ Collection "fields"

```javascript
{
  "_id": ObjectId("..."),        // ID อัตโนมัติจาก MongoDB (Primary Key)
  "name": "สนามฟุตบอล A",       // String - ชื่อสนาม (จำเป็น)
  "sportType": "ฟุตบอล",         // String - ประเภทกีฬา (จำเป็น)
  "pricePerHour": 800,           // Number - ราคาต่อชั่วโมง (จำเป็น)
  "isAvailable": true,           // Boolean - สถานะพร้อมใช้งาน
  "description": "...",          // String - รายละเอียด
  "location": "โซน A อาคาร 1",  // String - ตำแหน่ง
  "capacity": 22,                // Number - ความจุ (คน)
  "imageUrl": "/images/...",     // String - URL รูปภาพ
  "createdAt": ISODate("..."),   // Date - วันที่สร้าง
  "updatedAt": ISODate("...")    // Date - วันที่แก้ไขล่าสุด
}
```

### ข้อแตกต่างจาก SQL (Relational Database)

| หัวข้อ | SQL (MySQL) | NoSQL (MongoDB) |
|--------|-------------|-----------------|
| โครงสร้าง | Table + Row + Column | Collection + Document + Field |
| Schema | ต้องกำหนดล่วงหน้า (Rigid) | ยืดหยุ่น (Flexible) |
| Primary Key | AUTO_INCREMENT | ObjectId อัตโนมัติ |
| ภาษาคำสั่ง | SQL (SELECT, INSERT) | JavaScript Methods (find, insertOne) |
| รูปแบบข้อมูล | Row-based | JSON/BSON Document |

---

## 5. สถาปัตยกรรมแอปพลิเคชัน

```
┌─────────────┐     HTTP      ┌──────────────┐    MongoDB    ┌──────────────┐
│   Browser   │ ◄──────────► │   Express.js  │ ◄──────────► │   MongoDB    │
│  (Frontend) │   REST API   │   (Backend)   │   Driver     │  (Docker)    │
│  HTML/CSS/JS│              │  Port 3000    │              │  Port 27017  │
└─────────────┘              └──────────────┘              └──────────────┘
                                                            ┌──────────────┐
                                                            │Mongo Express │
                                                            │  Port 8081   │
                                                            └──────────────┘
```

### การเชื่อมต่อ MongoDB (config/database.js)

```javascript
const { MongoClient } = require('mongodb');

const uri = 'mongodb://admin:password123@localhost:27017/courtconnect?authSource=admin';
const client = new MongoClient(uri, {
  maxPoolSize: 10,              // จำนวนการเชื่อมต่อสูงสุด
  serverSelectionTimeoutMS: 5000 // timeout 5 วินาที
});

async function connectDB() {
  await client.connect();          // เปิดการเชื่อมต่อ
  db = client.db('courtconnect'); // เลือก database
  await db.command({ ping: 1 });  // ทดสอบการเชื่อมต่อ
  return db;
}
```

---

## 6. Use-Case ของแอปพลิเคชัน

### Use-Case: ระบบจัดการข้อมูลสนามกีฬา

**ผู้ใช้งาน:** ผู้ดูแลระบบสนามกีฬา (Admin)

| Use-Case | คำอธิบาย | CRUD |
|----------|----------|------|
| ดูแดชบอร์ด | ดูภาพรวมจำนวนสนาม, สถานะ, ประเภทกีฬา | Read |
| ดูรายการสนามทั้งหมด | ดูรายการสนามพร้อมค้นหาและกรอง | Read |
| ดูรายละเอียดสนาม | ดูข้อมูลเต็มของสนามแต่ละแห่ง | Read |
| เพิ่มสนามใหม่ | กรอกฟอร์มเพื่อเพิ่มสนามกีฬาใหม่ | Create |
| แก้ไขข้อมูลสนาม | แก้ไขราคา, สถานะ, รายละเอียด | Update |
| ลบสนาม | ลบข้อมูลสนามที่ไม่ต้องการ | Delete |

### ฟีเจอร์เด่นของ Frontend

1. **Dashboard** — แสดงสถิติ: จำนวนสนามทั้งหมด, พร้อมใช้งาน, ปิดปรับปรุง, จำนวนประเภทกีฬา
2. **Search & Filter** — ค้นหาสนามตามชื่อ, กรองตามประเภทกีฬา, กรองตามสถานะ
3. **Form Validation** — ตรวจสอบข้อมูลก่อนส่ง (ชื่อ, ประเภท, ราคา เป็นข้อมูลจำเป็น)
4. **Modal Dialog** — แสดงรายละเอียดสนาม, ยืนยันการลบ
5. **Toast Notification** — แจ้งผลลัพธ์ (สำเร็จ/ล้มเหลว) แบบ popup
6. **Connection Status** — แสดงสถานะการเชื่อมต่อกับ API แบบ real-time
7. **Responsive Design** — รองรับทั้ง Desktop และ Mobile

---

## 7. อธิบายโค้ดแต่ละไฟล์

### 7.1 server.js (Entry Point)
- โหลด Environment Variables จาก `.env`
- สร้าง Express Application
- ตั้งค่า Middleware: CORS, JSON Parser, Static Files
- เชื่อมต่อ MongoDB ด้วย `connectDB()`
- กำหนด API Routes (`/api/fields`, `/api/health`)
- Graceful Shutdown: ปิด MongoDB connection เมื่อปิด Server

### 7.2 config/database.js (Database Module)
- `connectDB()` — เปิดการเชื่อมต่อ + ทดสอบด้วย `ping`
- `getDB()` — ดึง Database object ที่เชื่อมต่อแล้ว
- `closeDB()` — ปิดการเชื่อมต่ออย่างเรียบร้อย

### 7.3 routes/fields.js (CRUD API)
- `POST /` — Create: ใช้ `insertOne()`
- `GET /` — Read All: ใช้ `find()` + filter + sort
- `GET /:id` — Read One: ใช้ `findOne()`
- `PUT /:id` — Update: ใช้ `findOneAndUpdate()` + `$set`
- `DELETE /:id` — Delete: ใช้ `findOneAndDelete()`

### 7.4 public/index.html (Frontend SPA)
- Sidebar Navigation (แดชบอร์ด, สนามทั้งหมด, เพิ่มสนาม)
- Dashboard Section (Stats Cards)
- Fields Section (Search + Filter + Cards Grid)
- Add/Edit Form Section
- Modal + Toast components

### 7.5 public/js/app.js (Frontend Logic)
- เรียก API ด้วย `fetch()` (GET, POST, PUT, DELETE)
- Render UI แบบ dynamic (สร้าง HTML จาก JavaScript)
- จัดการ State: `allFields[]`, `currentSection`, `editingId`
- Search/Filter แบบ real-time พร้อม debounce

### 7.6 mongo-init/init.js (Database Seed)
- สร้าง Database `courtconnect`
- สร้าง Collection `fields`
- เพิ่มข้อมูลตัวอย่าง 6 รายการ (ฟุตบอล, บาสเกตบอล, แบดมินตัน, เทนนิส, วอลเลย์บอล, ว่ายน้ำ)

---

## 8. สรุปผลการทำงาน

### สิ่งที่ทำสำเร็จ
- ✅ ติดตั้ง MongoDB 7.0 บน Docker สำเร็จ
- ✅ ติดตั้ง Mongo Express (Web GUI) สำเร็จ
- ✅ ใช้งาน CRUD Operations ครบทุกคำสั่ง (Create, Read, Update, Delete)
- ✅ พัฒนาเว็บแอปพลิเคชันที่เชื่อมต่อกับ MongoDB ได้
- ✅ มี Use-Case ชัดเจน: ระบบจัดการข้อมูลสนามกีฬา
- ✅ Frontend รองรับ Responsive Design
- ✅ มีระบบ Search, Filter, และ Form Validation

### Dependencies ที่ใช้

| Package | Version | หน้าที่ |
|---------|---------|---------|
| express | ^4.21.0 | Web Framework |
| mongodb | ^6.9.0 | MongoDB Official Driver |
| cors | ^2.8.5 | Cross-Origin Resource Sharing |
| dotenv | ^16.4.5 | อ่าน Environment Variables |
| nodemon | ^3.1.7 | Auto-reload ตอน dev (devDependency) |

### บทเรียนที่ได้รับ
1. **MongoDB** เหมาะกับข้อมูลที่มีโครงสร้างยืดหยุ่น ไม่ต้องกำหนด Schema ล่วงหน้า
2. **Docker** ช่วยให้ติดตั้งฐานข้อมูลได้ง่ายโดยไม่ต้องลงโปรแกรมจริง
3. **REST API** ช่วยแยก Frontend กับ Backend ออกจากกัน ทำให้พัฒนาและทดสอบได้ง่าย
4. **CRUD Operations** ใน MongoDB ใช้ JavaScript Methods ที่เข้าใจง่าย เช่น `insertOne()`, `find()`, `findOneAndUpdate()`, `findOneAndDelete()`
