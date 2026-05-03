// =============================================================
// Server Entry Point - จุดเริ่มต้นของแอปพลิเคชัน
// =============================================================
// ไฟล์นี้เป็นไฟล์หลักที่ใช้รัน Express Server
// ทำหน้าที่:
// 1. โหลด Environment Variables
// 2. สร้าง Express Application
// 3. ตั้งค่า Middleware (CORS, JSON Parser, Static Files)
// 4. เชื่อมต่อ MongoDB
// 5. กำหนด API Routes
// 6. เริ่มต้น Server
// =============================================================

// โหลด Environment Variables จากไฟล์ .env
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB, closeDB } = require('./config/database');
const fieldsRoutes = require('./routes/fields');

// สร้าง Express Application
const app = express();
const PORT = process.env.PORT || 3000;

// =============================================================
// Middleware Configuration - ตั้งค่า Middleware
// =============================================================

// 1. CORS (Cross-Origin Resource Sharing)
// อนุญาตให้ Frontend เรียกใช้ API จากโดเมนอื่นได้
app.use(cors());

// 2. JSON Body Parser
// แปลง Request Body จาก JSON string เป็น JavaScript Object
app.use(express.json());

// 3. URL-encoded Parser
// แปลง Request Body จาก form data เป็น JavaScript Object
app.use(express.urlencoded({ extended: true }));

// 4. Static Files
// ให้บริการไฟล์ static (HTML, CSS, JS, รูปภาพ) จากโฟลเดอร์ "public"
app.use(express.static(path.join(__dirname, 'public')));

// =============================================================
// API Routes - กำหนดเส้นทาง API
// =============================================================

// ใช้ fieldsRoutes สำหรับ endpoint /api/fields
// ทุก request ที่ขึ้นต้นด้วย /api/fields จะถูกส่งไปที่ routes/fields.js
app.use('/api/fields', fieldsRoutes);

// API Health Check - ตรวจสอบสถานะ Server
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🏟️ CourtConnect API กำลังทำงาน!',
    timestamp: new Date().toISOString()
  });
});

// =============================================================
// Start Server - เริ่มต้น Server
// =============================================================

async function startServer() {
  try {
    // 1. เชื่อมต่อ MongoDB ก่อน
    await connectDB();

    // 2. เริ่มต้น Express Server
    app.listen(PORT, () => {
      console.log('');
      console.log('🏟️  ================================================');
      console.log('    CourtConnect - Sports Field Management System');
      console.log('   ================================================');
      console.log(`   🌐 Frontend:      http://localhost:${PORT}`);
      console.log(`   🔗 API Endpoint:  http://localhost:${PORT}/api/fields`);
      console.log(`   💚 Health Check:  http://localhost:${PORT}/api/health`);
      console.log('   ================================================');
      console.log('');
    });
  } catch (error) {
    console.error('❌ ไม่สามารถเริ่มต้น Server ได้:', error.message);
    process.exit(1);
  }
}

// =============================================================
// Graceful Shutdown - ปิด Server อย่างสมบูรณ์
// =============================================================
// รับ Signal จากระบบปฏิบัติการเมื่อต้องการหยุด Server
// เพื่อปิดการเชื่อมต่อ MongoDB อย่างเรียบร้อยก่อนปิดโปรแกรม
process.on('SIGINT', async () => {
  console.log('\n🛑 กำลังปิด Server...');
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 กำลังปิด Server...');
  await closeDB();
  process.exit(0);
});

// เรียกฟังก์ชันเริ่มต้น Server
startServer();
