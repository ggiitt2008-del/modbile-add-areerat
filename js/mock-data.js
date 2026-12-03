/**
 * js/mock-data.js
 * ข้อมูลจำลองสำหรับทดสอบระบบ Travel Planner Frontend
 * ครอบคลุมทั้ง 2 ชุดหน้าจอตามภาพต้นแบบ
 */

const INITIAL_MOCK_TRIPS = [
  {
    id: "trip-phuket",
    name: "เที่ยวภูเก็ต",
    displayDateShort: "10 - 12 ธ.ค. 2568",
    displayDateFull: "วันที่ 10 – 12 ธันวาคม 2568",
    startDate: "2025-12-10",
    endDate: "2025-12-12",
    listThumb: "assets/doi-suthep.jpg",
    heroImage: "assets/longtail-beach.jpg",
    notes: "เตรียมชุดว่ายน้ำและกล้องถ่ายรูป",
    days: [
      {
        dayNumber: 1,
        title: "วันที่ 1",
        places: [
          { time: "08:00", name: "หาดป่าตอง" },
          { time: "13:00", name: "แหลมพรหมเทพ" }
        ]
      },
      {
        dayNumber: 2,
        title: "วันที่ 2",
        places: [
          { time: "09:00", name: "เกาะพีพี" },
          { time: "14:00", name: "ถนนคนเดินภูเก็ต" }
        ]
      }
    ]
  },
  {
    id: "trip-chiangmai",
    name: "เที่ยวเชียงใหม่",
    displayDateShort: "20 - 22 ธ.ค. 2568",
    displayDateFull: "วันที่ 20 – 22 ธันวาคม 2568",
    startDate: "2025-12-20",
    endDate: "2025-12-22",
    listThumb: "assets/hero-beach.jpg",
    heroImage: "assets/doi-suthep.jpg",
    notes: "เตรียมเสื้อกันหนาวและรองเท้าผ้าใบ",
    days: [
      {
        dayNumber: 1,
        title: "วันที่ 1",
        places: [
          { time: "08:00", name: "วัดพระธาตุดอยสุเทพ" },
          { time: "10:30", name: "คาเฟ่ในเมืองเชียงใหม่" }
        ]
      },
      {
        dayNumber: 2,
        title: "วันที่ 2",
        places: [
          { time: "08:00", name: "ดอยอินทนนท์" },
          { time: "14:30", name: "ประตูท่าแพ" }
        ]
      }
    ]
  },
  {
    id: "trip-bangkok",
    name: "เที่ยวกรุงเทพฯ",
    displayDateShort: "5 - 7 ก.พ. 2569",
    displayDateFull: "วันที่ 5 – 7 กุมภาพันธ์ 2569",
    startDate: "2026-02-05",
    endDate: "2026-02-07",
    listThumb: "assets/wat-arun.jpg",
    heroImage: "assets/wat-arun.jpg",
    notes: "พกร่มและแต่งกายสุภาพเข้าชมวัด",
    days: [
      {
        dayNumber: 1,
        title: "วันที่ 1",
        places: [
          { time: "09:00", name: "วัดพระศรีรัตนศาสดาราม (วัดพระแก้ว)" },
          { time: "13:30", name: "วัดอรุณราชวราราม" }
        ]
      },
      {
        dayNumber: 2,
        title: "วันที่ 2",
        places: [
          { time: "10:00", name: "ไอคอนสยาม (ICONSIAM)" },
          { time: "17:00", name: "เอเชียทีค เดอะ ริเวอร์ฟรอนท์" }
        ]
      }
    ]
  }
];

const MOCK_PLACES_CATALOG = [
  {
    id: "cat-04",
    name: "วัดพระธาตุดอยสุเทพ",
    province: "เชียงใหม่",
    category: "วัด/ศาสนสถาน",
    address: "ต.สุเทพ อ.เมือง จ.เชียงใหม่",
    description: "ปูชนียสถานคู่บ้านคู่เมืองเชียงใหม่ มีเจดีย์สีทองอร่าม",
    image: "assets/doi-suthep.jpg"
  },
  {
    id: "cat-09",
    name: "คาเฟ่ในเมืองเชียงใหม่",
    province: "เชียงใหม่",
    category: "ร้านอาหาร/คาเฟ่",
    address: "ถ.นิมมานเหมินท์ อ.เมือง จ.เชียงใหม่",
    description: "ร้านกาแฟ Specialty บรรยากาศสบาย",
    image: "assets/chiangmai-cafe.jpg"
  },
  {
    id: "cat-01",
    name: "แหลมพรหมเทพ",
    province: "ภูเก็ต",
    category: "จุดชมวิว/ธรรมชาติ",
    address: "ต.ราไวย์ อ.เมืองภูเก็ต จ.ภูเก็ต",
    description: "จุดชมวิวพระอาทิตย์ตกที่สวยที่สุด",
    image: "assets/phuket-beach.jpg"
  },
  {
    id: "cat-02",
    name: "หาดป่าตอง",
    province: "ภูเก็ต",
    category: "ธรรมชาติ/ชายหาด",
    address: "ต.ป่าตอง อ.กะทู้ จ.ภูเก็ต",
    description: "ชายหาดยอดนิยม ทรายขาว กิจกรรมทางน้ำหลากหลาย",
    image: "assets/longtail-beach.jpg"
  }
];
