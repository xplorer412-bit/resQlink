# ตั้งค่า Firebase เพื่อส่งคำร้องข้ามเครื่อง

เว็บบน GitHub Pages ไม่มีฐานข้อมูลของตัวเอง resQlink จึงใช้ **Cloud Firestore** (ฟรีในแผน Spark) เป็นฐานข้อมูลกลาง
เมื่อตั้งค่าเสร็จ คำร้อง SOS จากเครื่องหนึ่งจะขึ้นที่หน้าอาสาของทุกเครื่องทันที และสถานะ (รับเรื่อง / สำเร็จ / ยกเลิก) จะอัปเดตกลับไปที่ผู้ประสบภัยอัตโนมัติ

ใช้เวลาประมาณ 10 นาที

## 1. สร้างโปรเจกต์
1. เข้า https://console.firebase.google.com แล้วกด **Create a project** (ตั้งชื่ออะไรก็ได้ เช่น `resqlink`)
2. Google Analytics ปิดได้

## 2. เปิดการเข้าสู่ระบบแบบไม่ระบุตัวตน (Anonymous)
1. เมนูซ้าย **Build → Authentication → Get started**
2. แท็บ **Sign-in method** → เลือก **Anonymous** → เปิด **Enable** → Save

> ใช้เพื่อให้แต่ละเครื่องมีรหัสประจำเครื่อง กฎความปลอดภัยจะรู้ว่าใครเป็นเจ้าของคำร้อง / ใครเป็นอาสาที่รับงาน

## 3. สร้างฐานข้อมูล Firestore
1. เมนูซ้าย **Build → Firestore Database → Create database**
2. เลือก location ใกล้ไทย เช่น `asia-southeast1 (Singapore)`
3. เลือก **Start in production mode** → Create

## 4. ใส่กฎความปลอดภัย (Rules)
แท็บ **Rules** ของ Firestore → ลบของเดิม วางกฎนี้ → **Publish**

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /requests/{id} {
      allow read: if request.auth != null;

      // สร้างคำร้องใหม่: ต้องเป็นเจ้าของ และเริ่มที่สถานะ "รอรับเรื่อง"
      allow create: if request.auth != null
        && request.resource.data.ownerUid == request.auth.uid
        && request.resource.data.status == 1
        && request.resource.data.takenBy == null
        && request.resource.data.people is int
        && request.resource.data.people > 0 && request.resource.data.people < 1000;

      // แก้ได้เฉพาะสถานะ และต้องเป็นการเปลี่ยนที่ถูกต้อง
      allow update: if request.auth != null
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'takenBy', 'takenAt', 'updatedAt'])
        && (
          // เจ้าของ: ยกเลิก (-1) หรือยืนยันว่าได้รับความช่วยเหลือ (3)
          (resource.data.ownerUid == request.auth.uid && resource.data.status in [1, 2] && request.resource.data.status in [-1, 3])
          // อาสา: รับคำร้องที่ยังว่าง
          || (resource.data.status == 1 && request.resource.data.status == 2 && request.resource.data.takenBy == request.auth.uid)
          // อาสาที่รับงาน: ปิดงานว่าสำเร็จ
          || (resource.data.status == 2 && resource.data.takenBy == request.auth.uid && request.resource.data.status == 3)
        );

      allow delete: if false;
    }
  }
}
```

## 5. คัดลอก config ใส่เว็บ
1. ⚙️ **Project settings** → เลื่อนลงไปที่ **Your apps** → กดไอคอน **`</>`** (Web) → ตั้งชื่อแอป → Register app
2. จะเห็นโค้ด `const firebaseConfig = { ... }` — คัดลอกเฉพาะส่วนใน `{ ... }`
3. เปิดไฟล์ [`rql-config.js`](rql-config.js) แล้วแทน `null`:

```js
window.RQL_FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "resqlink-xxxx.firebaseapp.com",
  projectId: "resqlink-xxxx",
  storageBucket: "resqlink-xxxx.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};
```

> ค่าเหล่านี้**ไม่ใช่รหัสผ่าน** ใส่ในเว็บสาธารณะ/GitHub ได้ตามปกติ ความปลอดภัยมาจากกฎในข้อ 4

## 6. อนุญาตโดเมน GitHub Pages
**Authentication → Settings → Authorized domains → Add domain** → ใส่ `ชื่อผู้ใช้.github.io`

## 7. อัปโหลดขึ้น GitHub แล้วทดสอบ
1. อัปโหลดไฟล์ที่เปลี่ยน: `rql-config.js`, `rql-sync.js`, `rql-app.jsx`, `rql-ui.jsx`, `rql-victim.jsx`, `rql-volunteer.jsx`, `index.html`, `resQlink.html`
2. รอ GitHub Pages อัปเดต 1–2 นาที แล้วกด **Ctrl+F5** ทุกเครื่อง
3. เครื่องที่ 1: ผู้ประสบภัย → กด SOS → ส่ง
4. เครื่องที่ 2: อาสา → หน้า "คำร้อง" ใต้หัวข้อจะขึ้น 🟢 **ออนไลน์ · เห็นคำร้องจากทุกเครื่อง** และเห็นคำร้อง "SOS ใหม่" อยู่บนสุด

ถ้าขึ้น 🔴 **เชื่อมต่อไม่ได้** ให้เปิด DevTools (F12) → Console ดูข้อความ error ที่ขึ้นต้นด้วย `[resQlink sync]` สาเหตุที่พบบ่อย: ยังไม่เปิด Anonymous (ข้อ 2), ยังไม่เพิ่มโดเมน (ข้อ 6), หรือกฎยังไม่ Publish (ข้อ 4)

## ทดสอบโดยไม่ต้องมี Firebase
เปิดสองแท็บในเครื่องเดียว (ผ่านเซิร์ฟเวอร์ local):
- `http://localhost:8765/?sync=local&dev=A` — เป็นผู้ประสบภัย
- `http://localhost:8765/?sync=local&dev=B` — เป็นอาสา

โหมดนี้จำลอง "หลายเครื่อง" ด้วย localStorage ใช้ได้เฉพาะเบราว์เซอร์เดียวกัน ไว้ทดสอบเท่านั้น

## ข้อควรทราบก่อนใช้งานจริง
- ทุกคนที่เปิดเว็บอ่านคำร้องที่ยังเปิดอยู่ได้ (รวมชื่อ/เบอร์/พื้นที่) ปัจจุบันเบอร์และที่อยู่ในคำร้องยังเป็นค่าตัวอย่าง ถ้าจะเก็บข้อมูลจริงควรเพิ่มการยืนยันตัวตนอาสา และจำกัดการอ่านเบอร์โทรเฉพาะอาสาที่รับงาน
- แผน Spark ฟรี: อ่าน 50,000 / เขียน 20,000 ครั้งต่อวัน เพียงพอสำหรับการทดลองและชุมชนขนาดเล็ก
