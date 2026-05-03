// =============================================================
// MongoDB Initialization Script
// =============================================================
// สคริปต์นี้จะทำงานอัตโนมัติเมื่อ MongoDB container เริ่มต้นครั้งแรก
// ใช้สำหรับสร้าง Database, Collection และข้อมูลตัวอย่าง (Sample Data)
// =============================================================

// เลือกใช้ database ชื่อ "courtconnect"
db = db.getSiblingDB('courtconnect');

// สร้าง Collection ชื่อ "fields" สำหรับเก็บข้อมูลสนามกีฬา
db.createCollection('fields');

// เพิ่มข้อมูลตัวอย่าง (Sample Data) จำนวน 6 รายการ
db.fields.insertMany([
  {
    name: "สนามฟุตบอล A",
    sportType: "ฟุตบอล",
    pricePerHour: 800,
    isAvailable: true,
    description: "สนามหญ้าเทียมขนาดมาตรฐาน 11 คน พร้อมไฟส่องสว่าง",
    location: "โซน A อาคาร 1",
    capacity: 22,
    imageUrl: "/images/football.svg",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "สนามบาสเกตบอล B1",
    sportType: "บาสเกตบอล",
    pricePerHour: 500,
    isAvailable: true,
    description: "สนามบาสเกตบอลในร่ม พื้นไม้ปาร์เก้ มาตรฐาน FIBA",
    location: "โซน B ชั้น 2",
    capacity: 10,
    imageUrl: "/images/basketball.svg",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "คอร์ตแบดมินตัน C1",
    sportType: "แบดมินตัน",
    pricePerHour: 200,
    isAvailable: true,
    description: "คอร์ตแบดมินตัน มาตรฐาน BWF พร้อมอุปกรณ์ให้ยืม",
    location: "โซน C ชั้น 1",
    capacity: 4,
    imageUrl: "/images/badminton.svg",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "สนามเทนนิส D1",
    sportType: "เทนนิส",
    pricePerHour: 400,
    isAvailable: false,
    description: "สนามเทนนิสกลางแจ้ง พื้นฮาร์ดคอร์ท (ปิดปรับปรุง)",
    location: "โซน D กลางแจ้ง",
    capacity: 4,
    imageUrl: "/images/tennis.svg",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "สนามวอลเลย์บอล E1",
    sportType: "วอลเลย์บอล",
    pricePerHour: 350,
    isAvailable: true,
    description: "สนามวอลเลย์บอลในร่ม ขนาดมาตรฐานพร้อมตาข่าย",
    location: "โซน E ชั้น 1",
    capacity: 12,
    imageUrl: "/images/volleyball.svg",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "สระว่ายน้ำ F1",
    sportType: "ว่ายน้ำ",
    pricePerHour: 150,
    isAvailable: true,
    description: "สระว่ายน้ำ ขนาด 25 เมตร 8 เลน อุณหภูมิน้ำ 28°C",
    location: "โซน F ชั้น B1",
    capacity: 30,
    imageUrl: "/images/swimming.svg",
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

// แสดงข้อความยืนยันว่า initialization สำเร็จ
print('✅ Database "courtconnect" initialized with sample data!');
print('📊 Inserted ' + db.fields.countDocuments() + ' fields.');
