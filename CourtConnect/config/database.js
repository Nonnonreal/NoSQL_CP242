// =============================================================
// Database Connection Module - โมดูลเชื่อมต่อฐานข้อมูล MongoDB
// =============================================================
// ไฟล์นี้รับผิดชอบการเชื่อมต่อกับ MongoDB โดยใช้ Official MongoDB Driver
// และส่งออก (export) object สำหรับเข้าถึง database และ collection
// =============================================================

const { MongoClient } = require('mongodb');
require('dotenv').config();

// ดึงค่า Connection URI จาก Environment Variables
const uri = process.env.MONGODB_URI || 'mongodb://admin:password123@localhost:27017/courtconnect?authSource=admin';
const dbName = process.env.DB_NAME || 'courtconnect';

// สร้าง MongoClient instance พร้อม Connection Options
const client = new MongoClient(uri, {
  // ตั้งค่า Connection Pool สำหรับจัดการการเชื่อมต่อหลายๆ ตัวพร้อมกัน
  maxPoolSize: 10,
  // กำหนด timeout สำหรับการเชื่อมต่อ (milliseconds)
  serverSelectionTimeoutMS: 5000,
  // กำหนด timeout สำหรับ socket (milliseconds)
  socketTimeoutMS: 45000,
});

let db;

/**
 * connectDB() - ฟังก์ชันเชื่อมต่อกับ MongoDB
 * 
 * ทำงานโดย:
 * 1. ใช้ client.connect() เพื่อเปิดการเชื่อมต่อ
 * 2. เลือก database ที่ต้องการใช้งาน
 * 3. ทดสอบการเชื่อมต่อด้วยคำสั่ง ping
 * 4. คืนค่า database object สำหรับใช้งานต่อ
 * 
 * @returns {Db} MongoDB Database object
 */
async function connectDB() {
  try {
    // เปิดการเชื่อมต่อกับ MongoDB Server
    await client.connect();
    
    // เลือก database ที่จะใช้งาน
    db = client.db(dbName);
    
    // ทดสอบการเชื่อมต่อด้วยคำสั่ง ping
    await db.command({ ping: 1 });
    
    console.log(`✅ เชื่อมต่อ MongoDB สำเร็จ! (Database: ${dbName})`);
    return db;
  } catch (error) {
    console.error('❌ ไม่สามารถเชื่อมต่อ MongoDB ได้:', error.message);
    process.exit(1); // หยุดโปรแกรมถ้าเชื่อมต่อไม่ได้
  }
}

/**
 * getDB() - ฟังก์ชันดึง Database object ที่เชื่อมต่อแล้ว
 * ใช้ในกรณีที่ต้องการเข้าถึง database จากไฟล์อื่น
 * 
 * @returns {Db} MongoDB Database object
 */
function getDB() {
  if (!db) {
    throw new Error('⚠️ Database ยังไม่ได้เชื่อมต่อ! กรุณาเรียก connectDB() ก่อน');
  }
  return db;
}

/**
 * closeDB() - ฟังก์ชันปิดการเชื่อมต่อ MongoDB
 * ควรเรียกใช้เมื่อต้องการปิด Server อย่างสมบูรณ์
 */
async function closeDB() {
  try {
    await client.close();
    console.log('🔌 ปิดการเชื่อมต่อ MongoDB แล้ว');
  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาดขณะปิดการเชื่อมต่อ:', error.message);
  }
}

// ส่งออกฟังก์ชันทั้งหมดเพื่อใช้ในไฟล์อื่น
module.exports = { connectDB, getDB, closeDB };
