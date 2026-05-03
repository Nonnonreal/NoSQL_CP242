// =============================================================
// Fields Routes - เส้นทาง API สำหรับจัดการข้อมูลสนามกีฬา
// =============================================================
// ไฟล์นี้กำหนด API Endpoints ทั้งหมดสำหรับการทำ CRUD Operations
// กับข้อมูลสนามกีฬา (Sports Fields) ใน MongoDB
// =============================================================
// CRUD Operations ประกอบด้วย:
//   C - Create  : POST   /api/fields       → เพิ่มข้อมูลสนามกีฬาใหม่
//   R - Read    : GET    /api/fields       → ดึงข้อมูลสนามกีฬาทั้งหมด
//   R - Read    : GET    /api/fields/:id   → ดึงข้อมูลสนามกีฬาตาม ID
//   U - Update  : PUT    /api/fields/:id   → แก้ไขข้อมูลสนามกีฬา
//   D - Delete  : DELETE /api/fields/:id   → ลบข้อมูลสนามกีฬา
// =============================================================

const express = require('express');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');

// สร้าง Router instance สำหรับจัดกลุ่ม routes
const router = express.Router();

// ชื่อ Collection ที่ใช้เก็บข้อมูลสนามกีฬา
const COLLECTION_NAME = 'fields';

// =============================================================
// [C] CREATE - เพิ่มข้อมูลสนามกีฬาใหม่
// =============================================================
// POST /api/fields
// Request Body (JSON):
// {
//   "name": "ชื่อสนาม",
//   "sportType": "ประเภทกีฬา",
//   "pricePerHour": 500,
//   "isAvailable": true,
//   "description": "รายละเอียด",
//   "location": "ตำแหน่ง",
//   "capacity": 10
// }
// =============================================================
router.post('/', async (req, res) => {
  try {
    // ดึง database object ที่เชื่อมต่อแล้ว
    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    // ดึงข้อมูลจาก Request Body
    const { name, sportType, pricePerHour, isAvailable, description, location, capacity, imageUrl } = req.body;

    // ========================================
    // Validation - ตรวจสอบข้อมูลที่จำเป็น
    // ========================================
    if (!name || !sportType || pricePerHour === undefined) {
      return res.status(400).json({
        success: false,
        message: '⚠️ กรุณากรอกข้อมูลที่จำเป็น: name, sportType, pricePerHour'
      });
    }

    // ========================================
    // สร้าง Document ใหม่สำหรับบันทึกลง MongoDB
    // ========================================
    const newField = {
      name: name,                              // ชื่อสนามกีฬา
      sportType: sportType,                    // ประเภทกีฬา (เช่น ฟุตบอล, บาสเกตบอล)
      pricePerHour: Number(pricePerHour),      // ราคาต่อชั่วโมง (แปลงเป็นตัวเลข)
      isAvailable: isAvailable !== false,      // สถานะพร้อมใช้งาน (ค่าเริ่มต้น: true)
      description: description || '',          // รายละเอียด (ค่าเริ่มต้น: ว่าง)
      location: location || '',               // ตำแหน่งสนาม
      capacity: Number(capacity) || 0,         // ความจุ (จำนวนคน)
      imageUrl: imageUrl || '/images/default.svg', // URL รูปภาพ
      createdAt: new Date(),                   // วันที่สร้าง (timestamp อัตโนมัติ)
      updatedAt: new Date()                    // วันที่แก้ไขล่าสุด
    };

    // ========================================
    // บันทึกข้อมูลลง MongoDB ด้วย insertOne()
    // ========================================
    // insertOne() จะเพิ่ม document 1 รายการเข้าไปใน collection
    // และคืนค่า result ที่มี insertedId (ObjectId ที่ MongoDB สร้างให้อัตโนมัติ)
    const result = await collection.insertOne(newField);

    // ส่ง Response กลับพร้อม HTTP Status 201 (Created)
    res.status(201).json({
      success: true,
      message: '✅ เพิ่มข้อมูลสนามกีฬาสำเร็จ!',
      data: {
        _id: result.insertedId,  // ID ที่ MongoDB สร้างให้อัตโนมัติ
        ...newField               // ข้อมูลสนามกีฬาที่เพิ่งบันทึก
      }
    });

  } catch (error) {
    console.error('❌ Error creating field:', error);
    res.status(500).json({
      success: false,
      message: '❌ เกิดข้อผิดพลาดในการเพิ่มข้อมูล',
      error: error.message
    });
  }
});

// =============================================================
// [R] READ ALL - ดึงข้อมูลสนามกีฬาทั้งหมด
// =============================================================
// GET /api/fields
// Query Parameters (optional):
//   ?sportType=ฟุตบอล    → กรองตามประเภทกีฬา
//   ?isAvailable=true     → กรองตามสถานะพร้อมใช้งาน
//   ?search=สนาม         → ค้นหาจากชื่อสนาม
// =============================================================
router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    // ========================================
    // สร้าง Filter Object สำหรับกรองข้อมูล
    // ========================================
    const filter = {};

    // กรองตามประเภทกีฬา (ถ้าระบุ)
    if (req.query.sportType) {
      filter.sportType = req.query.sportType;
    }

    // กรองตามสถานะพร้อมใช้งาน (ถ้าระบุ)
    if (req.query.isAvailable !== undefined) {
      filter.isAvailable = req.query.isAvailable === 'true';
    }

    // ค้นหาจากชื่อสนาม (ถ้าระบุ) ด้วย Regular Expression
    if (req.query.search) {
      filter.name = { $regex: req.query.search, $options: 'i' }; // 'i' = case-insensitive
    }

    // ========================================
    // ดึงข้อมูลจาก MongoDB ด้วย find()
    // ========================================
    // find() จะคืนค่า Cursor สำหรับเข้าถึงผลลัพธ์
    // .sort({ createdAt: -1 }) เรียงจากใหม่ไปเก่า
    // .toArray() แปลง Cursor เป็น Array
    const fields = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    // ส่ง Response กลับพร้อม HTTP Status 200 (OK)
    res.status(200).json({
      success: true,
      message: `📋 พบข้อมูลสนามกีฬาทั้งหมด ${fields.length} รายการ`,
      count: fields.length,
      data: fields
    });

  } catch (error) {
    console.error('❌ Error reading fields:', error);
    res.status(500).json({
      success: false,
      message: '❌ เกิดข้อผิดพลาดในการดึงข้อมูล',
      error: error.message
    });
  }
});

// =============================================================
// [R] READ ONE - ดึงข้อมูลสนามกีฬาตาม ID
// =============================================================
// GET /api/fields/:id
// Path Parameter:
//   :id → ObjectId ของสนามกีฬาที่ต้องการดูรายละเอียด
// =============================================================
router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    // ========================================
    // ตรวจสอบรูปแบบ ID ว่าถูกต้องหรือไม่
    // ========================================
    // ObjectId ของ MongoDB จะต้องเป็น string ขนาด 24 ตัวอักษร (hex)
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: '⚠️ รูปแบบ ID ไม่ถูกต้อง'
      });
    }

    // ========================================
    // ค้นหาข้อมูลด้วย findOne() ตาม _id
    // ========================================
    // findOne() จะคืนค่า document แรกที่ตรงกับเงื่อนไข
    // หรือ null ถ้าไม่พบ
    const field = await collection.findOne({
      _id: new ObjectId(req.params.id)
    });

    // ตรวจสอบว่าพบข้อมูลหรือไม่
    if (!field) {
      return res.status(404).json({
        success: false,
        message: '❌ ไม่พบข้อมูลสนามกีฬาที่ระบุ'
      });
    }

    // ส่ง Response กลับพร้อมข้อมูลที่พบ
    res.status(200).json({
      success: true,
      message: '✅ พบข้อมูลสนามกีฬา',
      data: field
    });

  } catch (error) {
    console.error('❌ Error reading field:', error);
    res.status(500).json({
      success: false,
      message: '❌ เกิดข้อผิดพลาดในการดึงข้อมูล',
      error: error.message
    });
  }
});

// =============================================================
// [U] UPDATE - แก้ไขข้อมูลสนามกีฬา
// =============================================================
// PUT /api/fields/:id
// Path Parameter:
//   :id → ObjectId ของสนามกีฬาที่ต้องการแก้ไข
// Request Body (JSON) - ส่งเฉพาะฟิลด์ที่ต้องการแก้ไข:
// {
//   "pricePerHour": 600,
//   "isAvailable": false
// }
// =============================================================
router.put('/:id', async (req, res) => {
  try {
    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    // ตรวจสอบรูปแบบ ID
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: '⚠️ รูปแบบ ID ไม่ถูกต้อง'
      });
    }

    // ========================================
    // สร้าง Update Object จากข้อมูลที่ส่งมา
    // ========================================
    const { name, sportType, pricePerHour, isAvailable, description, location, capacity, imageUrl } = req.body;
    
    // สร้าง object สำหรับ update เฉพาะฟิลด์ที่ส่งมา
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (sportType !== undefined) updateData.sportType = sportType;
    if (pricePerHour !== undefined) updateData.pricePerHour = Number(pricePerHour);
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;
    if (description !== undefined) updateData.description = description;
    if (location !== undefined) updateData.location = location;
    if (capacity !== undefined) updateData.capacity = Number(capacity);
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;

    // เพิ่ม timestamp ของการแก้ไข
    updateData.updatedAt = new Date();

    // ========================================
    // อัปเดตข้อมูลด้วย findOneAndUpdate()
    // ========================================
    // findOneAndUpdate() จะค้นหาและอัปเดต document พร้อมกัน
    // $set operator ใช้กำหนดค่าฟิลด์ที่ต้องการเปลี่ยน
    // returnDocument: 'after' คืนค่า document หลังอัปเดต
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },   // เงื่อนไขการค้นหา
      { $set: updateData },                    // ข้อมูลที่จะอัปเดต
      { returnDocument: 'after' }              // คืนค่า document ที่อัปเดตแล้ว
    );

    // ตรวจสอบว่าพบข้อมูลที่จะอัปเดตหรือไม่
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '❌ ไม่พบข้อมูลสนามกีฬาที่ต้องการแก้ไข'
      });
    }

    // ส่ง Response กลับพร้อมข้อมูลที่อัปเดตแล้ว
    res.status(200).json({
      success: true,
      message: '✅ แก้ไขข้อมูลสนามกีฬาสำเร็จ!',
      data: result
    });

  } catch (error) {
    console.error('❌ Error updating field:', error);
    res.status(500).json({
      success: false,
      message: '❌ เกิดข้อผิดพลาดในการแก้ไขข้อมูล',
      error: error.message
    });
  }
});

// =============================================================
// [D] DELETE - ลบข้อมูลสนามกีฬา
// =============================================================
// DELETE /api/fields/:id
// Path Parameter:
//   :id → ObjectId ของสนามกีฬาที่ต้องการลบ
// =============================================================
router.delete('/:id', async (req, res) => {
  try {
    const db = getDB();
    const collection = db.collection(COLLECTION_NAME);

    // ตรวจสอบรูปแบบ ID
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: '⚠️ รูปแบบ ID ไม่ถูกต้อง'
      });
    }

    // ========================================
    // ลบข้อมูลด้วย findOneAndDelete()
    // ========================================
    // findOneAndDelete() จะค้นหาและลบ document พร้อมกัน
    // คืนค่า document ที่ถูกลบ (ก่อนลบ) หรือ null ถ้าไม่พบ
    const result = await collection.findOneAndDelete({
      _id: new ObjectId(req.params.id)
    });

    // ตรวจสอบว่าพบข้อมูลที่จะลบหรือไม่
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '❌ ไม่พบข้อมูลสนามกีฬาที่ต้องการลบ'
      });
    }

    // ส่ง Response กลับพร้อมข้อมูลที่ถูกลบ
    res.status(200).json({
      success: true,
      message: `✅ ลบข้อมูลสนามกีฬา "${result.name}" สำเร็จ!`,
      data: result
    });

  } catch (error) {
    console.error('❌ Error deleting field:', error);
    res.status(500).json({
      success: false,
      message: '❌ เกิดข้อผิดพลาดในการลบข้อมูล',
      error: error.message
    });
  }
});

// ส่งออก Router เพื่อใช้ใน server.js
module.exports = router;
