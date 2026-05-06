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

## 4. โครงสร้าง Data Model (Document Schema)

### 4.1 ภาพรวม Database Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    MongoDB Server (v7.0)                      │
│  ┌────────────────────────────────────────────────────────┐   │
│  │              Database: courtconnect                     │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │          Collection: fields                       │  │   │
│  │  │  ┌────────────────────────────────────────────┐  │  │   │
│  │  │  │  Document 1: สนามฟุตบอล A                  │  │  │   │
│  │  │  │  Document 2: สนามบาสเกตบอล B1              │  │  │   │
│  │  │  │  Document 3: คอร์ตแบดมินตัน C1              │  │  │   │
│  │  │  │  Document 4: สนามเทนนิส D1                 │  │  │   │
│  │  │  │  Document 5: สนามวอลเลย์บอล E1             │  │  │   │
│  │  │  │  Document 6: สระว่ายน้ำ F1                  │  │  │   │
│  │  │  │  ...                                       │  │  │   │
│  │  │  └────────────────────────────────────────────┘  │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  └────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

โปรเจกต์นี้ใช้ MongoDB 1 Database (`courtconnect`) ที่มี 1 Collection (`fields`) สำหรับเก็บข้อมูลสนามกีฬาทั้งหมด โดยใช้รูปแบบ **Embedded Document Pattern** เก็บทุกข้อมูลของสนามไว้ใน Document เดียว ไม่มีการอ้างอิงข้าม Collection (ไม่ใช้ Reference)

---

### 4.2 Document Schema — Collection: `fields`

แต่ละ Document ใน Collection `fields` แทนข้อมูลสนามกีฬา 1 แห่ง มีโครงสร้างดังนี้:

```javascript
{
  "_id":          ObjectId("6651abc123def456789abcde"),
  "name":         "สนามฟุตบอล A",
  "sportType":    "ฟุตบอล",
  "pricePerHour": 800,
  "isAvailable":  true,
  "description":  "สนามหญ้าเทียมขนาดมาตรฐาน 11 คน พร้อมไฟส่องสว่าง",
  "location":     "โซน A อาคาร 1",
  "capacity":     22,
  "imageUrl":     "/images/football.svg",
  "createdAt":    ISODate("2025-05-05T10:30:00.000Z"),
  "updatedAt":    ISODate("2025-05-05T10:30:00.000Z")
}
```

---

### 4.3 รายละเอียด Field ทั้งหมด

| # | Field Name | BSON Type | จำเป็น | ค่าเริ่มต้น | คำอธิบาย |
|---|-----------|-----------|:------:|------------|----------|
| 1 | `_id` | ObjectId | ✅ (auto) | สร้างอัตโนมัติ | Primary Key ขนาด 12 bytes (24 hex chars) สร้างโดย MongoDB |
| 2 | `name` | String | ✅ | — | ชื่อสนามกีฬา เช่น `"สนามฟุตบอล A"` |
| 3 | `sportType` | String | ✅ | — | ประเภทกีฬา เช่น `"ฟุตบอล"`, `"บาสเกตบอล"`, `"แบดมินตัน"` |
| 4 | `pricePerHour` | Number (Double) | ✅ | — | ราคาค่าเช่าต่อชั่วโมง (บาท) แปลงด้วย `Number()` |
| 5 | `isAvailable` | Boolean | ❌ | `true` | สถานะพร้อมใช้งาน (`true` = เปิดให้บริการ, `false` = ปิดปรับปรุง) |
| 6 | `description` | String | ❌ | `""` (ว่าง) | รายละเอียดเพิ่มเติมของสนาม |
| 7 | `location` | String | ❌ | `""` (ว่าง) | ตำแหน่งที่ตั้ง เช่น `"โซน A อาคาร 1"` |
| 8 | `capacity` | Number (Int) | ❌ | `0` | ความจุสูงสุด (จำนวนคน) แปลงด้วย `Number()` |
| 9 | `imageUrl` | String | ❌ | `"/images/default.svg"` | URL ของรูปภาพประกอบสนาม |
| 10 | `createdAt` | Date (ISODate) | ✅ (auto) | `new Date()` | Timestamp วันที่สร้าง Document — ตั้งค่าอัตโนมัติตอน Create |
| 11 | `updatedAt` | Date (ISODate) | ✅ (auto) | `new Date()` | Timestamp วันที่แก้ไขล่าสุด — อัปเดตอัตโนมัติตอน Update |

---

### 4.4 Validation Rules (Application-Level)

เนื่องจาก MongoDB เป็น Schema-less การตรวจสอบข้อมูล (Validation) ทำที่ **ระดับ Application** ใน `routes/fields.js`:

```javascript
// ✅ ตรวจสอบข้อมูลที่จำเป็นก่อน Insert
if (!name || !sportType || pricePerHour === undefined) {
  return res.status(400).json({
    success: false,
    message: '⚠️ กรุณากรอกข้อมูลที่จำเป็น: name, sportType, pricePerHour'
  });
}

// ✅ แปลงประเภทข้อมูลให้ถูกต้อง
pricePerHour: Number(pricePerHour),  // string → number
capacity: Number(capacity) || 0,     // string → number (default 0)
isAvailable: isAvailable !== false,  // default true

// ✅ ตรวจสอบ ObjectId ก่อน Read/Update/Delete
if (!ObjectId.isValid(req.params.id)) {
  return res.status(400).json({ message: '⚠️ รูปแบบ ID ไม่ถูกต้อง' });
}
```

| กฎ | ตรวจสอบที่ | รายละเอียด |
|----|-----------|------------|
| `name` ต้องไม่เป็นค่าว่าง | POST `/api/fields` | คืน HTTP 400 ถ้าไม่ส่ง |
| `sportType` ต้องไม่เป็นค่าว่าง | POST `/api/fields` | คืน HTTP 400 ถ้าไม่ส่ง |
| `pricePerHour` ต้องมีค่า | POST `/api/fields` | คืน HTTP 400 ถ้า `undefined` |
| `_id` ต้องเป็น ObjectId ที่ถูกต้อง | GET/PUT/DELETE `/:id` | คืน HTTP 400 ถ้ารูปแบบผิด |
| `pricePerHour` แปลงเป็น Number | POST, PUT | ใช้ `Number()` เพื่อแปลง |
| `capacity` แปลงเป็น Number | POST, PUT | ใช้ `Number()` หรือ default `0` |

---

### 4.5 Document Lifecycle (วงจรชีวิตข้อมูล)

```
   ┌─────────┐     insertOne()      ┌────────────────┐
   │  Client │ ──────────────────►  │   CREATE       │
   │  POST   │                      │  สร้าง Document │
   └─────────┘                      │  ใหม่ + ตั้งค่า │
                                    │  createdAt      │
                                    │  updatedAt      │
                                    └───────┬────────┘
                                            │
                                            ▼
                                    ┌────────────────┐
                                    │   STORED       │
                                    │  ใน Collection  │◄──────────┐
                                    │  "fields"       │           │
                                    └───┬───┬────────┘           │
                                        │   │                     │
                          find() /      │   │  findOneAndUpdate() │
                          findOne()     │   │  + $set operator    │
                                        │   │  อัปเดต updatedAt   │
                                        ▼   ▼                     │
                                    ┌────────────────┐           │
                                    │   READ /       │───────────┘
                                    │   UPDATE       │
                                    └───────┬────────┘
                                            │
                                            │ findOneAndDelete()
                                            ▼
                                    ┌────────────────┐
                                    │   DELETE       │
                                    │  ลบ Document    │
                                    │  ถาวร (Hard    │
                                    │  Delete)       │
                                    └────────────────┘
```

| Operation | MongoDB Method | Timestamp ที่เปลี่ยน |
|-----------|---------------|---------------------|
| Create | `insertOne()` | ตั้งค่า `createdAt` + `updatedAt` = `new Date()` |
| Read | `find()` / `findOne()` | ไม่เปลี่ยน |
| Update | `findOneAndUpdate()` + `$set` | อัปเดต `updatedAt` = `new Date()` |
| Delete | `findOneAndDelete()` | Document ถูกลบถาวร |

---

### 4.6 ตัวอย่าง Sample Documents ทั้งหมด

ข้อมูลตัวอย่าง 6 รายการที่สร้างโดย `mongo-init/init.js` เมื่อ Container เริ่มครั้งแรก:

| # | name | sportType | pricePerHour | isAvailable | capacity | location |
|---|------|-----------|:------------:|:-----------:|:--------:|----------|
| 1 | สนามฟุตบอล A | ฟุตบอล | 800 | ✅ | 22 | โซน A อาคาร 1 |
| 2 | สนามบาสเกตบอล B1 | บาสเกตบอล | 500 | ✅ | 10 | โซน B ชั้น 2 |
| 3 | คอร์ตแบดมินตัน C1 | แบดมินตัน | 200 | ✅ | 4 | โซน C ชั้น 1 |
| 4 | สนามเทนนิส D1 | เทนนิส | 400 | ❌ | 4 | โซน D กลางแจ้ง |
| 5 | สนามวอลเลย์บอล E1 | วอลเลย์บอล | 350 | ✅ | 12 | โซน E ชั้น 1 |
| 6 | สระว่ายน้ำ F1 | ว่ายน้ำ | 150 | ✅ | 30 | โซน F ชั้น B1 |

---

### 4.7 ทำไมใช้ Embedded Document Pattern?

ในการออกแบบ Data Model สำหรับ MongoDB มี 2 รูปแบบหลัก:

| รูปแบบ | คำอธิบาย | เมื่อไหร่ใช้ |
|--------|----------|-------------|
| **Embedded** (ฝังข้อมูลใน Document เดียว) | เก็บข้อมูลทั้งหมดไว้ใน Document เดียวกัน | ข้อมูลมีความสัมพันธ์แบบ 1:1 หรือ 1:Few |
| **Reference** (อ้างอิง ObjectId ข้าม Collection) | เก็บ ObjectId เพื่ออ้างอิงไป Collection อื่น | ข้อมูลมีความสัมพันธ์แบบ 1:Many หรือ Many:Many |

**โปรเจกต์นี้เลือกใช้ Embedded Pattern** เพราะ:

1. **ข้อมูลเป็นอิสระ** — ข้อมูลสนามแต่ละแห่งไม่ต้องอ้างอิงข้อมูลจาก Collection อื่น
2. **อ่านข้อมูลครบในครั้งเดียว** — ไม่ต้อง `$lookup` (JOIN) ข้าม Collection ทำให้ Query เร็ว
3. **ข้อมูลแต่ละสนามมีโครงสร้างคล้ายกัน** — ทุกสนามมี Field เดียวกันแต่ค่าต่างกัน
4. **ขนาด Document เล็ก** — ข้อมูลสนาม 1 แห่ง ไม่เกินขนาดจำกัด 16 MB ของ MongoDB

```
❌ ไม่ใช้ Reference Pattern:                    ✅ ใช้ Embedded Pattern:
                                                
┌────────────┐    ┌─────────────┐              ┌──────────────────────────┐
│ fields     │    │ locations   │              │ fields                    │
│ _id        │    │ _id         │              │ _id                       │
│ name       │    │ zone        │              │ name                      │
│ locationId │───►│ building    │              │ sportType                 │
│ ...        │    │ floor       │              │ pricePerHour              │
└────────────┘    └─────────────┘              │ location: "โซน A อาคาร 1"│
  ↑ ต้อง JOIN 2 Collections                    │ ...ข้อมูลครบใน Doc เดียว   │
                                               └──────────────────────────┘
                                                 ↑ อ่านครั้งเดียวจบ
```

---

### 4.8 เปรียบเทียบ SQL vs NoSQL Data Model

| หัวข้อ | SQL (MySQL) | NoSQL (MongoDB) — โปรเจกต์นี้ |
|--------|-------------|-------------------------------|
| โครงสร้างข้อมูล | Table → Row → Column | Collection → Document → Field |
| Schema | ต้องกำหนดล่วงหน้า (Rigid Schema) | ยืดหยุ่น (Flexible / Schema-less) |
| Primary Key | `id INT AUTO_INCREMENT` | `_id: ObjectId()` สร้างอัตโนมัติ |
| ภาษาคำสั่ง | SQL (SELECT, INSERT, UPDATE, DELETE) | JavaScript Methods (find, insertOne, findOneAndUpdate, findOneAndDelete) |
| รูปแบบข้อมูล | Row-based (แต่ละแถวเหมือนกัน) | JSON/BSON Document (แต่ละ Document อาจต่างกัน) |
| การ JOIN | ใช้ `JOIN` ข้ามตาราง | ใช้ Embedded Document หรือ `$lookup` |
| การเพิ่ม Field | ต้อง `ALTER TABLE ADD COLUMN` | เพิ่มใน Document ได้เลย ไม่ต้อง migrate |
| Validation | `NOT NULL`, `CHECK`, `FOREIGN KEY` | Application-level หรือ JSON Schema Validation |

**ตัวอย่างเปรียบเทียบ SQL vs MongoDB:**

```sql
-- SQL: สร้างตาราง
CREATE TABLE fields (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  sport_type  VARCHAR(100) NOT NULL,
  price       DECIMAL(10,2) NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  description TEXT,
  location    VARCHAR(255),
  capacity    INT DEFAULT 0,
  image_url   VARCHAR(500),
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- SQL: เพิ่มข้อมูล
INSERT INTO fields (name, sport_type, price) VALUES ('สนามฟุตบอล A', 'ฟุตบอล', 800);
```

```javascript
// MongoDB: ไม่ต้องสร้างตาราง — เพิ่มข้อมูลได้เลย
db.fields.insertOne({
  name: "สนามฟุตบอล A",
  sportType: "ฟุตบอล",
  pricePerHour: 800,
  isAvailable: true,
  description: "สนามหญ้าเทียมขนาดมาตรฐาน 11 คน",
  location: "โซน A อาคาร 1",
  capacity: 22,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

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

**ผู้ใช้งาน:** ผู้ดูแลระบบสนามกีฬา (Admin)

### ตารางสรุป Use-Case ทั้งหมด

| # | Use-Case | CRUD | HTTP Method | Endpoint | MongoDB Method |
|---|----------|:----:|-------------|----------|----------------|
| 1 | เพิ่มสนามกีฬาใหม่ | Create | POST | `/api/fields` | `insertOne()` |
| 2 | ดูรายการและรายละเอียดสนามกีฬา | Read | GET | `/api/fields` , `/api/fields/:id` | `find()` , `findOne()` |
| 3 | แก้ไขข้อมูลสนามกีฬา | Update | PUT | `/api/fields/:id` | `findOneAndUpdate()` |
| 4 | ลบสนามกีฬา | Delete | DELETE | `/api/fields/:id` | `findOneAndDelete()` |
| 5 | ค้นหาและกรองข้อมูลสนาม | Read | GET | `/api/fields?query=...` | `find()` + `$regex` |

---

### Use-Case 1: การเพิ่มสนามกีฬาใหม่ (Create)

| รายละเอียด | |
|:-----------|:--|
| **CRUD Operation** | **Create** |
| **HTTP** | `POST /api/fields` |
| **MongoDB Method** | `collection.insertOne(document)` |

**ขั้นตอนการทำงาน:**
- ผู้ใช้กดเมนู "เพิ่มสนาม" บน Sidebar → แสดงฟอร์มกรอกข้อมูล
- กรอกข้อมูลสนาม: ชื่อสนาม, ประเภทกีฬา, ราคาต่อชั่วโมง, ตำแหน่ง, ความจุ, รายละเอียด
- ระบบตรวจสอบข้อมูลที่จำเป็น (Validation) → ชื่อ, ประเภทกีฬา, ราคา ต้องไม่เป็นค่าว่าง
- กดปุ่ม "บันทึก" → ส่งข้อมูลไป Backend ผ่าน `fetch()` แบบ POST
- Backend สร้าง Document ใหม่ พร้อมตั้งค่า `createdAt` และ `updatedAt` อัตโนมัติ
- บันทึกลง MongoDB ด้วย `insertOne()` → ได้ `_id` (ObjectId) อัตโนมัติ
- แสดง Toast Notification "เพิ่มข้อมูลสำเร็จ!" และ redirect กลับหน้ารายการสนาม

```
ผู้ใช้กรอกฟอร์ม → Validation → POST /api/fields → insertOne() → MongoDB
                                                                    ↓
              Toast "สำเร็จ!" ← 201 Created + Document ←──────────┘
```

---

### Use-Case 2: การดูรายการและรายละเอียดสนามกีฬา (Read)

| รายละเอียด | |
|:-----------|:--|
| **CRUD Operation** | **Read** |
| **HTTP** | `GET /api/fields` (ทั้งหมด) / `GET /api/fields/:id` (รายการเดียว) |
| **MongoDB Method** | `collection.find()` / `collection.findOne()` |

**ขั้นตอนการทำงาน:**
- หน้าแรก (Dashboard) แสดงภาพรวม: จำนวนสนามทั้งหมด, พร้อมใช้งาน, ปิดปรับปรุง, จำนวนประเภทกีฬา
- กดเมนู "สนามทั้งหมด" → แสดงรายการสนามทุกรายการ (เรียงล่าสุดก่อน)
- แสดง Card แต่ละสนาม: ชื่อ, ประเภทกีฬา, ราคา, สถานะ, ตำแหน่ง
- คลิกปุ่ม "ดูรายละเอียด" → Modal แสดงข้อมูลครบทุก field (ชื่อ + ประเภท + ราคา + ความจุ + รายละเอียด)
- ข้อมูลดึงจาก MongoDB ด้วย `find()` (ทั้งหมด) หรือ `findOne()` (ตาม `_id`)

```
ผู้ใช้เปิดหน้า Dashboard/สนามทั้งหมด → GET /api/fields → find() → MongoDB
                                                                      ↓
                    แสดง Cards/Stats ← 200 OK + Array ←──────────────┘

ผู้ใช้คลิก "ดูรายละเอียด" → GET /api/fields/:id → findOne({_id}) → MongoDB
                                                                      ↓
                       แสดง Modal ← 200 OK + Document ←──────────────┘
```

---

### Use-Case 3: การแก้ไขข้อมูลสนามกีฬา (Update)

| รายละเอียด | |
|:-----------|:--|
| **CRUD Operation** | **Update** |
| **HTTP** | `PUT /api/fields/:id` |
| **MongoDB Method** | `collection.findOneAndUpdate()` + `$set` operator |

**ขั้นตอนการทำงาน:**
- ผู้ใช้คลิกปุ่ม "แก้ไข" บน Card สนามที่ต้องการ → แสดงฟอร์มพร้อมข้อมูลเดิม
- แก้ไขข้อมูลเฉพาะ field ที่ต้องการ เช่น ราคา, สถานะ, รายละเอียด
- ระบบอัปเดตเฉพาะ field ที่เปลี่ยน ด้วย `$set` operator (ลดการเขียนข้อมูลซ้ำ)
- อัปเดต `updatedAt` เป็น timestamp ปัจจุบันอัตโนมัติ
- ใช้ `findOneAndUpdate()` กับ option `returnDocument: 'after'` → คืนค่า Document หลังอัปเดต
- แสดง Toast Notification "แก้ไขข้อมูลสำเร็จ!" และ refresh รายการสนาม

```
ผู้ใช้แก้ไขฟอร์ม → PUT /api/fields/:id → findOneAndUpdate() + $set → MongoDB
                                                                        ↓
          Toast "แก้ไขสำเร็จ!" ← 200 OK + Updated Document ←─────────┘
```

---

### Use-Case 4: การลบสนามกีฬา (Delete)

| รายละเอียด | |
|:-----------|:--|
| **CRUD Operation** | **Delete** |
| **HTTP** | `DELETE /api/fields/:id` |
| **MongoDB Method** | `collection.findOneAndDelete()` |

**ขั้นตอนการทำงาน:**
- ผู้ใช้คลิกปุ่ม "ลบ" บน Card สนามที่ต้องการ
- ระบบแสดง Modal ยืนยันการลบ → "คุณต้องการลบสนามนี้หรือไม่?"
- กดยืนยัน → ส่ง Request DELETE ไป Backend
- Backend ค้นหาและลบ Document ด้วย `findOneAndDelete()` → คืนค่าข้อมูลที่ถูกลบ
- ลบแบบถาวร (Hard Delete) — Document หายไปจาก Collection ทันที
- แสดง Toast Notification "ลบข้อมูลสำเร็จ!" และ refresh รายการสนาม

```
ผู้ใช้กด "ลบ" → Modal ยืนยัน → DELETE /api/fields/:id → findOneAndDelete() → MongoDB
                                                                                ↓
                    Toast "ลบสำเร็จ!" ← 200 OK + Deleted Document ←───────────┘
```

---

### Use-Case 5: การค้นหาและกรองข้อมูลสนาม (Search & Filter)

| รายละเอียด | |
|:-----------|:--|
| **CRUD Operation** | **Read** (with Query) |
| **HTTP** | `GET /api/fields?sportType=...&isAvailable=...&search=...` |
| **MongoDB Method** | `collection.find(filter)` + `$regex` operator |

**ขั้นตอนการทำงาน:**
- ผู้ใช้พิมพ์ชื่อสนามในช่อง Search → ค้นหาแบบ real-time พร้อม debounce
- เลือก Dropdown ประเภทกีฬา → กรองเฉพาะ ฟุตบอล / บาสเกตบอล / แบดมินตัน / เทนนิส / วอลเลย์บอล / ว่ายน้ำ
- เลือก Dropdown สถานะ → กรองเฉพาะ "พร้อมใช้งาน" หรือ "ปิดปรับปรุง"
- สามารถใช้ Search + Filter ร่วมกันได้ (เช่น ค้นหา "สนาม" + กรอง "ฟุตบอล" + "พร้อมใช้งาน")
- Backend สร้าง Filter Object แบบ dynamic จาก Query Parameters
- ใช้ `$regex` กับ `$options: 'i'` สำหรับค้นหาชื่อแบบไม่สนตัวพิมพ์ใหญ่เล็ก

```
ผู้ใช้พิมพ์/เลือกตัวกรอง → GET /api/fields?search=สนาม&sportType=ฟุตบอล
                                              ↓
                         find({ name: { $regex: "สนาม", $options: "i" },
                                sportType: "ฟุตบอล" })
                                              ↓
                              แสดงผลลัพธ์ที่กรองแล้ว
```

---

### ฟีเจอร์เด่นของ Frontend

| # | ฟีเจอร์ | คำอธิบาย |
|---|---------|----------|
| 1 | **Dashboard** | แสดงสถิติ: จำนวนสนามทั้งหมด, พร้อมใช้งาน, ปิดปรับปรุง, จำนวนประเภทกีฬา |
| 2 | **Search & Filter** | ค้นหาสนามตามชื่อ, กรองตามประเภทกีฬา, กรองตามสถานะ แบบ real-time |
| 3 | **Form Validation** | ตรวจสอบข้อมูลก่อนส่ง — ชื่อ, ประเภท, ราคา เป็นข้อมูลจำเป็น |
| 4 | **Modal Dialog** | แสดงรายละเอียดสนาม และ ยืนยันการลบแบบ popup |
| 5 | **Toast Notification** | แจ้งผลลัพธ์ (สำเร็จ/ล้มเหลว) แบบ popup มุมบนขวา |
| 6 | **Connection Status** | แสดงสถานะการเชื่อมต่อกับ API แบบ real-time (เขียว = เชื่อมต่อ, แดง = ขาด) |
| 7 | **Responsive Design** | รองรับทั้ง Desktop และ Mobile ปรับ Layout อัตโนมัติ |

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
