// resQlink sample data — รองรับภัยพิบัติทุกประเภท
window.RQL_DATA = (function () {
  // ---------- ประเภทภัยพิบัติ ----------
  const HAZARDS = {
    flood:     { label: 'น้ำท่วม', short: 'น้ำท่วม', icon: 'Waves', color: '#2F8FC4', hotline: ['1784', 'ปภ.'], alt: ['1460', 'กรมชลประทาน'], needs: ['evac', 'food', 'water', 'med', 'shelter', 'elder'] },
    fire:      { label: 'ไฟไหม้ / ไฟป่า', short: 'ไฟไหม้', icon: 'Flame', color: '#E8590C', hotline: ['199', 'ดับเพลิง'], alt: ['1362', 'ไฟป่า'], needs: ['fire', 'rescue', 'evac', 'med', 'mask', 'shelter'] },
    quake:     { label: 'แผ่นดินไหว / อาคารถล่ม', short: 'แผ่นดินไหว', icon: 'Activity', color: '#8A5A2B', hotline: ['1784', 'ปภ.'], alt: ['1182', 'กรมอุตุฯ'], needs: ['rescue', 'med', 'shelter', 'evac', 'water', 'food'] },
    storm:     { label: 'พายุ / ลมแรง', short: 'พายุ', icon: 'CloudLightning', color: '#5B5FC7', hotline: ['1784', 'ปภ.'], alt: ['1182', 'กรมอุตุฯ'], needs: ['shelter', 'power', 'food', 'med', 'rescue'] },
    landslide: { label: 'ดินถล่ม / น้ำป่า', short: 'ดินถล่ม', icon: 'Mountain', color: '#9C6B30', hotline: ['1784', 'ปภ.'], alt: ['1669', 'การแพทย์'], needs: ['rescue', 'evac', 'med', 'shelter', 'food'] },
    tsunami:   { label: 'สึนามิ', short: 'สึนามิ', icon: 'Waves', color: '#0B7285', hotline: ['1784', 'ปภ.'], alt: ['1182', 'กรมอุตุฯ'], needs: ['evac', 'rescue', 'med', 'shelter', 'water'] },
    drought:   { label: 'ภัยแล้ง', short: 'ภัยแล้ง', icon: 'Sun', color: '#D9A400', hotline: ['1784', 'ปภ.'], alt: ['1460', 'กรมชลประทาน'], needs: ['water', 'food', 'med'] },
    haze:      { label: 'ฝุ่น PM2.5 / หมอกควัน', short: 'PM2.5', icon: 'CloudFog', color: '#6C757D', hotline: ['1650', 'กรมควบคุมมลพิษ'], alt: ['1669', 'การแพทย์'], needs: ['mask', 'med', 'elder', 'evac'] },
    chem:      { label: 'สารเคมีรั่ว / ระเบิด', short: 'สารเคมี', icon: 'Biohazard', color: '#7B9A00', hotline: ['199', 'ดับเพลิง'], alt: ['1650', 'กรมควบคุมมลพิษ'], needs: ['evac', 'med', 'mask', 'rescue'] },
    epidemic:  { label: 'โรคระบาด', short: 'โรคระบาด', icon: 'Syringe', color: '#C2255C', hotline: ['1422', 'กรมควบคุมโรค'], alt: ['1669', 'การแพทย์'], needs: ['med', 'food', 'mask', 'elder'] },
    cold:      { label: 'ภัยหนาว', short: 'ภัยหนาว', icon: 'Snowflake', color: '#4DABF7', hotline: ['1784', 'ปภ.'], alt: ['1669', 'การแพทย์'], needs: ['blanket', 'shelter', 'food', 'med', 'elder'] },
    other:     { label: 'เหตุอื่น ๆ', short: 'อื่น ๆ', icon: 'CircleHelp', color: '#5B7083', hotline: ['1784', 'ปภ.'], alt: ['191', 'ตำรวจ'], needs: ['rescue', 'med', 'food', 'shelter', 'evac', 'other'] },
  };
  const HAZARD_KEYS = Object.keys(HAZARDS);

  // ---------- ความต้องการ ----------
  const NEEDS = {
    rescue:  { label: 'ติดค้าง / ต้องการกู้ภัย', short: 'กู้ภัย', icon: 'LifeBuoy', color: '#E03131' },
    evac:    { label: 'อพยพ / เคลื่อนย้าย', short: 'อพยพ', icon: 'Ambulance', color: '#48A9D6' },
    med:     { label: 'ยาและการรักษา', short: 'ยา', icon: 'Pill', color: '#E74C3C' },
    food:    { label: 'อาหาร', short: 'อาหาร', icon: 'Utensils', color: '#FF9F43' },
    water:   { label: 'น้ำดื่ม / น้ำใช้', short: 'น้ำ', icon: 'Droplets', color: '#1C7ED6' },
    shelter: { label: 'ที่พักชั่วคราว', short: 'ที่พัก', icon: 'Tent', color: '#123B5D' },
    elder:   { label: 'ผู้สูงอายุ / ผู้ป่วย', short: 'ผู้สูงอายุ', icon: 'Accessibility', color: '#8E5BD0' },
    fire:    { label: 'ดับไฟ / ไฟลามใกล้', short: 'ดับไฟ', icon: 'FireExtinguisher', color: '#E8590C' },
    mask:    { label: 'หน้ากาก / อากาศสะอาด', short: 'หน้ากาก', icon: 'ShieldPlus', color: '#6C757D' },
    blanket: { label: 'เครื่องกันหนาว', short: 'กันหนาว', icon: 'Shirt', color: '#4DABF7' },
    power:   { label: 'ไฟฟ้า / การสื่อสาร', short: 'ไฟฟ้า', icon: 'BatteryCharging', color: '#5B5FC7' },
    other:   { label: 'อื่น ๆ', short: 'อื่น ๆ', icon: 'CircleHelp', color: '#5B7083' },
  };

  // สีของภัยเก็บไว้ใช้เฉพาะในภาพประกอบคู่มือ (art) ส่วนหน้าจอใช้สีกลางสีเดียว
  // เพื่อให้สีแดงมีความหมายเฉพาะ SOS และความเร่งด่วนเท่านั้น
  const NEUTRAL = '#4A5D6E';
  Object.values(HAZARDS).forEach(h => { h.art = h.color; h.color = NEUTRAL; });
  Object.values(NEEDS).forEach(n => { n.color = NEUTRAL; });

  // สถานการณ์ปัจจุบันต่อภัย (การ์ดสรุปบนฟีด)
  const SITUATION = {
    flood:     { place: 'อ.บางบาล จ.อยุธยา', label: 'ระดับน้ำ', value: '1.8 ม.', delta: '▲ 30 ซม. / 24 ชม.', level: 'วิกฤต' },
    fire:      { place: 'จ.เชียงใหม่', label: 'จุดความร้อน', value: '128 จุด', delta: '▲ 41 จุดจากเมื่อวาน', level: 'สูง' },
    quake:     { place: 'อ.แม่ลาว จ.เชียงราย', label: 'ขนาด', value: 'M 4.6', delta: 'ลึก 10 กม. · 2 ชม.ที่แล้ว', level: 'เฝ้าระวัง' },
    storm:     { place: 'ภาคใต้ตอนบน', label: 'ความเร็วลม', value: '85 กม./ชม.', delta: 'คลื่นสูง 3–4 ม.', level: 'สูง' },
    landslide: { place: 'อ.บ่อเกลือ จ.น่าน', label: 'ฝนสะสม 24 ชม.', value: '240 มม.', delta: 'เกินเกณฑ์เตือน 150 มม.', level: 'วิกฤต' },
    tsunami:   { place: 'ชายฝั่งอันดามัน', label: 'สถานะ', value: 'ปกติ', delta: 'ไม่มีประกาศเตือน', level: 'ปกติ' },
    drought:   { place: 'จ.ขอนแก่น', label: 'น้ำในอ่าง', value: '18%', delta: '▼ 3% / สัปดาห์', level: 'สูง' },
    haze:      { place: 'จ.เชียงใหม่', label: 'AQI', value: '186', delta: 'PM2.5 92 มคก./ลบ.ม.', level: 'มีผลต่อสุขภาพ' },
    chem:      { place: 'อ.เมือง จ.ระยอง', label: 'รัศมีอพยพ', value: '1 กม.', delta: 'ควบคุมเพลิงได้ 60%', level: 'สูง' },
    epidemic:  { place: 'ทั่วประเทศ', label: 'ผู้ป่วยใหม่', value: '1,240 / วัน', delta: 'ไข้เลือดออก ▲ 12%', level: 'เฝ้าระวัง' },
    cold:      { place: 'อ.อุ้มผาง จ.ตาก', label: 'อุณหภูมิต่ำสุด', value: '8°C', delta: 'ยอดดอย 3°C', level: 'เฝ้าระวัง' },
    other:     { place: 'ทั่วประเทศ', label: 'เหตุอื่น ๆ', value: '—', delta: 'ไม่มีรายงาน', level: 'ปกติ' },
  };

  // ภัยที่กำลังเกิดในพื้นที่ (แบนเนอร์หน้าหลัก)
  const ACTIVE_HAZARDS = [
    { hazard: 'flood', title: 'เตือนภัยน้ำท่วมระดับสูง', body: 'น้ำเพิ่มขึ้น 30 ซม. ใน 24 ชม. · อ.บางบาล' },
    { hazard: 'haze', title: 'ฝุ่น PM2.5 เกินมาตรฐาน', body: 'AQI 186 · งดกิจกรรมกลางแจ้ง · จ.เชียงใหม่' },
    { hazard: 'landslide', title: 'เฝ้าระวังดินถล่ม / น้ำป่า', body: 'ฝนสะสม 240 มม. · อ.บ่อเกลือ จ.น่าน' },
    { hazard: 'fire', title: 'ไฟป่าลุกลาม', body: 'จุดความร้อน 128 จุด · จ.เชียงใหม่' },
  ];

  const requests = [
    { id: 'FC-2418', hazard: 'flood', name: 'คุณสมศรี ใจดี', area: 'ต.บางหลวง อ.บางบาล จ.อยุธยา', needs: ['evac', 'elder'], people: 4, flags: ['ผู้สูงอายุ 2 คน', 'ผู้ป่วยติดเตียง 1 คน'], urgency: 'high', dist: 1.2, mins: 4, x: 38, y: 34, note: 'น้ำสูงถึงชั้นสอง ยายเดินไม่ได้', phone: '081-234-5678', sev: 'น้ำสูง 1.8 ม.' },
    { id: 'FC-2421', hazard: 'fire', name: 'บ้านสวนลำไย', area: 'ต.ดอนแก้ว อ.แม่ริม จ.เชียงใหม่', needs: ['fire', 'evac'], people: 5, flags: ['เด็กเล็ก 1 คน'], urgency: 'high', dist: 2.0, mins: 6, x: 70, y: 22, note: 'ไฟป่าลามลงมาใกล้บ้าน ควันเยอะมาก', phone: '089-404-1122', sev: 'ไฟห่าง 300 ม.' },
    { id: 'FC-2423', hazard: 'landslide', name: 'บ้านห้วยขาบ', area: 'ต.บ่อเกลือใต้ อ.บ่อเกลือ จ.น่าน', needs: ['rescue', 'med'], people: 7, flags: ['บาดเจ็บ 2 คน'], urgency: 'high', dist: 3.4, mins: 9, x: 20, y: 22, note: 'ดินสไลด์ทับบ้าน 1 หลัง ทางเข้าถูกปิด', phone: '086-777-1201', sev: 'ดินปิดทาง 200 ม.' },
    { id: 'FC-2427', hazard: 'chem', name: 'ชุมชนหนองแฟบ', area: 'ต.มาบตาพุด อ.เมือง จ.ระยอง', needs: ['evac', 'mask'], people: 22, flags: ['ผู้สูงอายุ 5 คน', 'เด็กเล็ก 6 คน'], urgency: 'high', dist: 4.8, mins: 11, x: 82, y: 70, note: 'ได้กลิ่นแก๊สรุนแรง แสบตา หายใจลำบาก', phone: '080-555-7788', sev: 'รัศมี 1 กม.' },
    { id: 'FC-2417', hazard: 'flood', name: 'คุณประยุทธ แสงทอง', area: 'ต.กบเจา อ.บางบาล จ.อยุธยา', needs: ['food', 'water'], people: 6, flags: ['เด็กเล็ก 2 คน'], urgency: 'med', dist: 2.4, mins: 12, x: 62, y: 48, note: 'อาหารเหลือสำหรับวันเดียว', phone: '089-111-2233', sev: 'น้ำสูง 1.2 ม.' },
    { id: 'FC-2422', hazard: 'haze', name: 'คุณมาลี คำแสน', area: 'ต.ช้างเผือก อ.เมือง จ.เชียงใหม่', needs: ['mask', 'elder'], people: 3, flags: ['ผู้ป่วยหอบหืด 1 คน'], urgency: 'med', dist: 2.9, mins: 15, x: 55, y: 18, note: 'คุณตาหอบหืดกำเริบ ไม่มีหน้ากาก N95', phone: '081-998-4545', sev: 'AQI 210' },
    { id: 'FC-2415', hazard: 'flood', name: 'บ้านเลขที่ 45/2', area: 'ต.น้ำเต้า อ.บางบาล จ.อยุธยา', needs: ['med'], people: 2, flags: ['ผู้ป่วยเบาหวาน'], urgency: 'high', dist: 3.1, mins: 18, x: 24, y: 62, note: 'ยาอินซูลินหมด', phone: '086-555-0101', sev: 'น้ำสูง 0.9 ม.' },
    { id: 'FC-2424', hazard: 'quake', name: 'หอพักสายใจ', area: 'ต.ดงมะดะ อ.แม่ลาว จ.เชียงราย', needs: ['shelter', 'rescue'], people: 12, flags: [], urgency: 'med', dist: 5.2, mins: 24, x: 44, y: 82, note: 'ผนังอาคารร้าว ไม่กล้าเข้าไปนอน', phone: '087-200-3344', sev: 'อาคารร้าว' },
    { id: 'FC-2425', hazard: 'storm', name: 'คุณสมชาย ทะเลงาม', area: 'ต.ท่าทอง อ.กาญจนดิษฐ์ จ.สุราษฎร์ฯ', needs: ['shelter', 'power'], people: 4, flags: [], urgency: 'med', dist: 6.0, mins: 31, x: 88, y: 40, note: 'หลังคาปลิว ไฟดับทั้งหมู่บ้าน', phone: '082-321-6655', sev: 'ลม 85 กม./ชม.' },
    { id: 'FC-2410', hazard: 'flood', name: 'ชุมชนริมคลอง', area: 'ต.บางชะนี อ.บางบาล จ.อยุธยา', needs: ['evac', 'food'], people: 15, flags: ['เด็กเล็ก 4 คน', 'ผู้สูงอายุ 3 คน'], urgency: 'high', dist: 5.6, mins: 41, x: 52, y: 66, note: 'ทางออกถูกตัดขาดทั้งหมด', phone: '080-123-4567', sev: 'น้ำสูง 2.0 ม.' },
    { id: 'FC-2429', hazard: 'epidemic', name: 'บ้านโนนสวรรค์', area: 'ต.ศิลา อ.เมือง จ.ขอนแก่น', needs: ['med', 'food'], people: 5, flags: ['ผู้ป่วยไข้เลือดออก 2 คน'], urgency: 'med', dist: 6.8, mins: 46, x: 12, y: 46, note: 'ไข้สูงหลายวัน ต้องการรถไปโรงพยาบาล', phone: '084-090-7788', sev: 'ผู้ป่วย 2 คน' },
    { id: 'FC-2426', hazard: 'drought', name: 'บ้านหนองโน', area: 'ต.บ้านแฮด อ.บ้านแฮด จ.ขอนแก่น', needs: ['water'], people: 30, flags: [], urgency: 'low', dist: 7.4, mins: 52, x: 30, y: 46, note: 'บ่อบาดาลแห้ง ไม่มีน้ำใช้ 5 วัน', phone: '083-456-1212', sev: 'ไม่มีน้ำ 5 วัน' },
    { id: 'FC-2428', hazard: 'cold', name: 'บ้านกล้อทอ', area: 'ต.แม่กลอง อ.อุ้มผาง จ.ตาก', needs: ['blanket', 'elder'], people: 8, flags: ['ผู้สูงอายุ 3 คน'], urgency: 'low', dist: 8.1, mins: 60, x: 6, y: 74, note: 'ผ้าห่มไม่พอ อากาศหนาวจัดตอนกลางคืน', phone: '085-787-2323', sev: '8°C' },
    { id: 'FC-2412', hazard: 'flood', name: 'คุณมานพ ศรีสุข', area: 'ต.วัดตะกู อ.บางบาล จ.อยุธยา', needs: ['food', 'shelter'], people: 9, flags: [], urgency: 'low', dist: 4.0, mins: 35, x: 74, y: 56, note: 'ต้องการเต็นท์และน้ำดื่ม', phone: '082-777-8899', sev: 'น้ำสูง 0.6 ม.' },
  ];

  const history = [
    { id: 'FC-2387', hazard: 'flood', name: 'คุณสุดา ทองคำ', area: 'ต.บางหลวง', needs: ['food'], people: 5, date: '1 พ.ย.', result: 'ส่งอาหาร 10 ชุด' },
    { id: 'FC-2370', hazard: 'haze', name: 'โรงเรียนบ้านป่าตึง', area: 'อ.แม่ริม', needs: ['mask'], people: 120, date: '31 ต.ค.', result: 'แจกหน้ากาก N95 120 ชิ้น' },
    { id: 'FC-2361', hazard: 'flood', name: 'ชุมชนวัดสะแก', area: 'ต.กบเจา', needs: ['evac'], people: 12, date: '31 ต.ค.', result: 'อพยพ 12 คน ไปศูนย์พักพิง' },
    { id: 'FC-2340', hazard: 'landslide', name: 'คุณบุญมี ใจงาม', area: 'อ.บ่อเกลือ', needs: ['rescue'], people: 1, date: '30 ต.ค.', result: 'นำส่งโรงพยาบาลน่าน' },
  ];

  const areaNeeds = [
    { id: 'a1', hazard: 'flood', area: 'อ.บางบาล', prov: 'พระนครศรีอยุธยา', people: 3240, level: 'high', items: [
      { k: 'น้ำดื่ม (แพ็ก)', need: 2000, got: 1240, type: 'food' },
      { k: 'อาหารแห้ง (ชุด)', need: 1500, got: 620, type: 'food' },
      { k: 'ยาสามัญ (ชุด)', need: 400, got: 310, type: 'med' },
      { k: 'เสื้อชูชีพ', need: 300, got: 95, type: 'gear' },
    ]},
    { id: 'a3', hazard: 'haze', area: 'อ.เมือง', prov: 'เชียงใหม่', people: 5200, level: 'high', items: [
      { k: 'หน้ากาก N95 (กล่อง)', need: 3000, got: 820, type: 'safety' },
      { k: 'เครื่องฟอกอากาศ', need: 120, got: 34, type: 'safety' },
      { k: 'ยาสามัญ (ชุด)', need: 300, got: 210, type: 'med' },
    ]},
    { id: 'a5', hazard: 'landslide', area: 'อ.บ่อเกลือ', prov: 'น่าน', people: 640, level: 'high', items: [
      { k: 'เต็นท์', need: 80, got: 22, type: 'gear' },
      { k: 'ผ้าห่ม', need: 400, got: 150, type: 'cloth' },
      { k: 'อาหารแห้ง (ชุด)', need: 600, got: 300, type: 'food' },
    ]},
    { id: 'a2', hazard: 'flood', area: 'อ.เสนา', prov: 'พระนครศรีอยุธยา', people: 1870, level: 'med', items: [
      { k: 'ผ้าห่ม', need: 800, got: 410, type: 'cloth' },
      { k: 'น้ำดื่ม (แพ็ก)', need: 1200, got: 900, type: 'food' },
      { k: 'ผ้าอ้อมผู้ใหญ่', need: 500, got: 120, type: 'med' },
    ]},
    { id: 'a4', hazard: 'fire', area: 'อ.แม่ริม', prov: 'เชียงใหม่', people: 960, level: 'med', items: [
      { k: 'ถังดับเพลิง', need: 200, got: 90, type: 'gear' },
      { k: 'หน้ากาก N95 (กล่อง)', need: 600, got: 380, type: 'safety' },
      { k: 'น้ำดื่ม (แพ็ก)', need: 500, got: 330, type: 'food' },
    ]},
    { id: 'a6', hazard: 'drought', area: 'อ.บ้านแฮด', prov: 'ขอนแก่น', people: 2100, level: 'med', items: [
      { k: 'น้ำใช้ (ถัง 20 ลิตร)', need: 3000, got: 1500, type: 'food' },
      { k: 'น้ำดื่ม (แพ็ก)', need: 1000, got: 700, type: 'food' },
    ]},
    { id: 'a7', hazard: 'cold', area: 'อ.อุ้มผาง', prov: 'ตาก', people: 1300, level: 'low', items: [
      { k: 'ผ้าห่ม', need: 1300, got: 1040, type: 'cloth' },
      { k: 'เสื้อกันหนาว', need: 800, got: 610, type: 'cloth' },
    ]},
  ];

  // จุดรับของบริจาคในแต่ละพื้นที่ (ข้อมูลตัวอย่าง): อาสาในพื้นที่ และศูนย์พักพิง/ศูนย์หลบภัย
  const dropPoints = {
    a1: {
      volunteers: [
        { id: 'v-a1-1', name: 'ทีมอาสากู้ภัยบางบาล', contact: 'คุณสมชาย รักษ์ถิ่น', address: 'ศาลาวัดบางบาล หมู่ 2 ต.บางบาล อ.บางบาล จ.พระนครศรีอยุธยา 13250', phone: '081-000-1101', hours: '07:00–20:00 ทุกวัน', dist: 1.4 },
        { id: 'v-a1-2', name: 'อาสาชุมชนบางหลวง', contact: 'คุณวิภา ใจงาม', address: 'ร้านค้าชุมชนบางหลวง 12/5 หมู่ 4 ต.บางหลวง อ.บางบาล จ.พระนครศรีอยุธยา 13250', phone: '081-000-1102', hours: '08:00–18:00', dist: 2.2 },
      ],
      shelters: [
        { id: 's-a1-1', name: 'ศูนย์พักพิงโรงเรียนบางบาลวิทยา', address: '99 หมู่ 1 ต.บางบาล อ.บางบาล จ.พระนครศรีอยุธยา 13250', cap: 300, now: 182, accepts: ['food', 'med', 'cloth'], hours: 'รับของ 24 ชม.', phone: '035-000-201' },
        { id: 's-a1-2', name: 'ศูนย์พักพิงวัดสะแก', address: 'วัดสะแก ต.กบเจา อ.บางบาล จ.พระนครศรีอยุธยา 13250', cap: 200, now: 164, accepts: ['food', 'cloth', 'gear'], hours: '06:00–21:00', phone: '035-000-202' },
      ],
    },
    a2: {
      volunteers: [{ id: 'v-a2-1', name: 'มูลนิธิอาสาเสนา', contact: 'คุณประเสริฐ ทองดี', address: 'ตลาดเสนา ถ.เสนา-บางบาล ต.เสนา อ.เสนา จ.พระนครศรีอยุธยา 13110', phone: '081-000-1201', hours: '08:00–19:00', dist: 3.0 }],
      shelters: [{ id: 's-a2-1', name: 'ศูนย์พักพิงที่ว่าการอำเภอเสนา', address: 'ที่ว่าการอำเภอเสนา ต.บ้านแพน อ.เสนา จ.พระนครศรีอยุธยา 13110', cap: 250, now: 140, accepts: ['food', 'med', 'cloth'], hours: 'รับของ 24 ชม.', phone: '035-000-301' }],
    },
    a3: {
      volunteers: [
        { id: 'v-a3-1', name: 'เครือข่ายอาสาฝ่าฝุ่นเชียงใหม่', contact: 'คุณนภา คำแสน', address: 'ศูนย์เยาวชนช้างเผือก ถ.โชตนา ต.ช้างเผือก อ.เมือง จ.เชียงใหม่ 50300', phone: '081-000-1301', hours: '09:00–18:00', dist: 2.6 },
        { id: 'v-a3-2', name: 'อาสา อสม. สุเทพ', contact: 'คุณบุญเรือน ปัญญา', address: 'รพ.สต.สุเทพ ต.สุเทพ อ.เมือง จ.เชียงใหม่ 50200', phone: '081-000-1302', hours: '08:30–16:30 จ.–ศ.', dist: 4.1 },
      ],
      shelters: [{ id: 's-a3-1', name: 'ห้องปลอดฝุ่น ศาลากลางจังหวัดเชียงใหม่', address: 'ศาลากลางจังหวัดเชียงใหม่ ถ.โชตนา ต.ช้างเผือก อ.เมือง จ.เชียงใหม่ 50300', cap: 120, now: 76, accepts: ['safety', 'med'], hours: '08:00–20:00', phone: '053-000-401' }],
    },
    a4: {
      volunteers: [{ id: 'v-a4-1', name: 'ทีมดับไฟป่าแม่ริม', contact: 'คุณอินทร์ ดอยคำ', address: 'หน่วยป้องกันไฟป่าแม่ริม ต.ดอนแก้ว อ.แม่ริม จ.เชียงใหม่ 50180', phone: '081-000-1401', hours: '06:00–20:00', dist: 5.3 }],
      shelters: [{ id: 's-a4-1', name: 'ศูนย์อพยพเทศบาลตำบลแม่ริม', address: 'สำนักงานเทศบาลตำบลแม่ริม ต.ริมใต้ อ.แม่ริม จ.เชียงใหม่ 50180', cap: 150, now: 42, accepts: ['food', 'safety', 'gear'], hours: 'รับของ 24 ชม.', phone: '053-000-501' }],
    },
    a5: {
      volunteers: [{ id: 'v-a5-1', name: 'อาสาภัยพิบัติบ่อเกลือ', contact: 'คุณจันทร์ดี ศรีเมือง', address: 'ที่ทำการ อบต.บ่อเกลือใต้ ต.บ่อเกลือใต้ อ.บ่อเกลือ จ.น่าน 55220', phone: '081-000-1501', hours: '07:00–19:00', dist: 6.8 }],
      shelters: [
        { id: 's-a5-1', name: 'ศูนย์พักพิงโรงเรียนบ่อเกลือ', address: 'โรงเรียนบ่อเกลือ ต.บ่อเกลือใต้ อ.บ่อเกลือ จ.น่าน 55220', cap: 180, now: 171, accepts: ['food', 'cloth', 'gear'], hours: '06:00–20:00', phone: '054-000-601' },
      ],
    },
    a6: {
      volunteers: [{ id: 'v-a6-1', name: 'อาสาแจกน้ำบ้านแฮด', contact: 'คุณสมพร ภูมิดี', address: 'ศาลาประชาคมบ้านหนองโน ต.บ้านแฮด อ.บ้านแฮด จ.ขอนแก่น 40110', phone: '081-000-1601', hours: '07:00–17:00', dist: 3.9 }],
      shelters: [{ id: 's-a6-1', name: 'จุดแจกจ่ายน้ำ อบต.บ้านแฮด', address: 'ที่ทำการ อบต.บ้านแฮด ต.บ้านแฮด อ.บ้านแฮด จ.ขอนแก่น 40110', cap: 0, now: 0, accepts: ['food'], hours: '08:00–16:00', phone: '043-000-701' }],
    },
    a7: {
      volunteers: [{ id: 'v-a7-1', name: 'อาสาส่งความอุ่นอุ้มผาง', contact: 'คุณพะเยาว์ มูเซอ', address: 'ศูนย์ประสานงานอำเภออุ้มผาง ต.อุ้มผาง อ.อุ้มผาง จ.ตาก 63170', phone: '081-000-1701', hours: '08:00–17:00', dist: 2.0 }],
      shelters: [{ id: 's-a7-1', name: 'ศูนย์พักพิงภัยหนาวโรงเรียนอุ้มผางวิทยาคม', address: 'โรงเรียนอุ้มผางวิทยาคม ต.อุ้มผาง อ.อุ้มผาง จ.ตาก 63170', cap: 220, now: 95, accepts: ['cloth', 'food', 'med'], hours: '07:00–19:00', phone: '055-000-801' }],
    },
  };

  const donations = [
    { id: 'DN-0931', type: 'money', hazard: 'flood', title: 'บริจาคเงิน 500 บาท', area: 'อ.บางบาล', date: '2 พ.ย.', status: 3, result: 'นำไปจัดซื้อถุงยังชีพ 2 ชุด' },
    { id: 'DN-0904', type: 'safety', hazard: 'haze', title: 'หน้ากาก N95 10 กล่อง', area: 'อ.เมือง เชียงใหม่', date: '31 ต.ค.', status: 1, result: '' },
  ];

  // ---------- ฟีดข่าว ----------
  // kind: alert | update | shelter | road | official | community · level: red | orange | yellow | info
  const feed = [
    { id: 'N-101', hazard: 'flood', kind: 'alert', level: 'red', title: 'เตือนภัยระดับสูง: แม่น้ำเจ้าพระยาเพิ่มขึ้น 30 ซม.', body: 'ประชาชนริมน้ำ อ.บางบาล อ.เสนา เตรียมย้ายของขึ้นที่สูงภายใน 24 ชม. งดใช้เส้นทางริมตลิ่ง และติดตามประกาศจากอำเภออย่างใกล้ชิด', area: 'อ.บางบาล จ.อยุธยา', src: 'ปภ.', verified: true, mins: 15, stats: [['ระดับน้ำ', '1.8 ม.'], ['เพิ่มขึ้น', '30 ซม.']] },
    { id: 'N-102', hazard: 'haze', kind: 'alert', level: 'orange', title: 'PM2.5 เกินมาตรฐาน 17 จังหวัดภาคเหนือ', body: 'ค่าฝุ่นเฉลี่ย 92 มคก./ลบ.ม. แนะนำให้กลุ่มเสี่ยงงดออกนอกอาคาร สวมหน้ากาก N95 และปิดประตูหน้าต่าง', area: 'จ.เชียงใหม่', src: 'กรมควบคุมมลพิษ', verified: true, mins: 32, stats: [['AQI', '186'], ['PM2.5', '92']] },
    { id: 'N-103', hazard: 'landslide', kind: 'alert', level: 'red', title: 'แจ้งเตือนดินถล่ม-น้ำป่าไหลหลาก อ.บ่อเกลือ', body: 'ฝนสะสมเกิน 240 มม. ใน 24 ชม. หมู่บ้านเชิงเขาให้เตรียมอพยพ หากได้ยินเสียงดังผิดปกติจากภูเขาให้ออกจากพื้นที่ทันที', area: 'อ.บ่อเกลือ จ.น่าน', src: 'ปภ.', verified: true, mins: 48, stats: [['ฝนสะสม', '240 มม.']] },
    { id: 'N-104', hazard: 'flood', kind: 'shelter', level: 'info', title: 'เปิดศูนย์พักพิงเพิ่ม: โรงเรียนบางบาลวิทยา', body: 'รับได้ 300 คน มีอาหาร 3 มื้อ หน่วยแพทย์ และพื้นที่สำหรับสัตว์เลี้ยง', area: 'อ.บางบาล จ.อยุธยา', src: 'อำเภอบางบาล', verified: true, mins: 60, stats: [['ว่าง', '182 ที่']] },
    { id: 'N-105', hazard: 'fire', kind: 'update', level: 'orange', title: 'ไฟป่าดอยสุเทพลุกลาม เจ้าหน้าที่เร่งทำแนวกันไฟ', body: 'พบจุดความร้อน 128 จุดใน จ.เชียงใหม่ ขอความร่วมมืองดเผาทุกชนิด ผู้พบเห็นไฟป่าแจ้ง 1362', area: 'อ.แม่ริม จ.เชียงใหม่', src: 'กรมอุทยานฯ', verified: true, mins: 75, stats: [['จุดความร้อน', '128']] },
    { id: 'N-106', hazard: 'quake', kind: 'update', level: 'yellow', title: 'แผ่นดินไหวขนาด 4.6 ที่ อ.แม่ลาว รับรู้แรงสั่นไหวหลายอำเภอ', body: 'ยังไม่มีรายงานผู้บาดเจ็บ ขอให้ตรวจสอบรอยร้าวของอาคาร หากพบรอยร้าวขนาดใหญ่ให้ออกจากอาคารและแจ้ง อบต.', area: 'อ.แม่ลาว จ.เชียงราย', src: 'กองเฝ้าระวังแผ่นดินไหว', verified: true, mins: 120, stats: [['ขนาด', 'M 4.6'], ['ความลึก', '10 กม.']] },
    { id: 'N-107', hazard: 'flood', kind: 'road', level: 'orange', title: 'ถนนสาย 3263 ปิดการจราจร', body: 'น้ำท่วมสูง รถเล็กผ่านไม่ได้ ใช้เส้นทางเลี่ยงผ่านถนนสาย 347', area: 'อ.บางบาล จ.อยุธยา', src: 'ตำรวจทางหลวง', verified: true, mins: 180 },
    { id: 'N-108', hazard: 'storm', kind: 'alert', level: 'orange', title: 'พายุดีเปรสชันเข้าภาคใต้ คลื่นสูง 3–4 เมตร', body: 'เรือเล็กงดออกจากฝั่งถึงวันศุกร์ ประชาชนเตรียมรับมือฝนตกหนักและลมกระโชกแรง', area: 'ภาคใต้ตอนบน', src: 'กรมอุตุนิยมวิทยา', verified: true, mins: 200, stats: [['ลม', '85 กม./ชม.'], ['คลื่น', '3–4 ม.']] },
    { id: 'N-109', hazard: 'chem', kind: 'alert', level: 'red', title: 'เพลิงไหม้โรงงานสารเคมี มาบตาพุด อพยพรัศมี 1 กม.', body: 'ประชาชนให้ปิดประตูหน้าต่าง ปิดแอร์ที่ดึงอากาศจากภายนอก และเดินทางออกจากพื้นที่ทิศเหนือลม ศูนย์พักพิงที่ อบจ.ระยอง', area: 'อ.เมือง จ.ระยอง', src: 'จังหวัดระยอง', verified: true, mins: 240, stats: [['รัศมีอพยพ', '1 กม.']] },
    { id: 'N-110', hazard: 'drought', kind: 'update', level: 'yellow', title: 'รถบรรทุกน้ำเข้าแจกจ่าย 12 หมู่บ้าน อ.บ้านแฮด', body: 'เริ่มแจกน้ำวันละ 2 รอบ เวลา 08:00 และ 15:00 นำภาชนะมาเอง ครัวเรือนละไม่เกิน 200 ลิตร', area: 'อ.บ้านแฮด จ.ขอนแก่น', src: 'อบต.บ้านแฮด', verified: true, mins: 300 },
    { id: 'N-111', hazard: 'epidemic', kind: 'official', level: 'yellow', title: 'ไข้เลือดออกระบาดหลังน้ำลด เร่งกำจัดลูกน้ำยุงลาย', body: 'หลังน้ำลดให้คว่ำภาชนะที่มีน้ำขัง หากมีไข้สูงเกิน 2 วันให้รีบพบแพทย์ ห้ามซื้อยาแอสไพรินกินเอง', area: 'ทั่วประเทศ', src: 'กรมควบคุมโรค', verified: true, mins: 360 },
    { id: 'N-112', hazard: 'flood', kind: 'community', level: 'info', title: 'อาสากู้ภัยต้องการเรือท้องแบนเพิ่ม 5 ลำ ที่ ต.บางชะนี', body: 'ใครมีเรือหรือเครื่องยนต์ติดเรือ ติดต่อศูนย์ประสานงานวัดบางชะนีได้ตลอด 24 ชม.', area: 'อ.บางบาล จ.อยุธยา', src: 'กลุ่มอาสากู้ภัยบางบาล', verified: false, mins: 400 },
    { id: 'N-113', hazard: 'cold', kind: 'official', level: 'yellow', title: 'ประกาศพื้นที่ประสบภัยหนาว 3 อำเภอ จ.ตาก', body: 'อุณหภูมิต่ำสุด 8°C ยอดดอย 3°C ผู้สูงอายุและเด็กเล็กควรสวมเสื้อผ้าหนา ห้ามดื่มสุราแก้หนาว', area: 'อ.อุ้มผาง จ.ตาก', src: 'จังหวัดตาก', verified: true, mins: 480, stats: [['ต่ำสุด', '8°C']] },
    { id: 'N-114', hazard: 'haze', kind: 'shelter', level: 'info', title: 'เปิดห้องปลอดฝุ่น 42 แห่งใน จ.เชียงใหม่', body: 'ห้องปลอดฝุ่นในโรงพยาบาลส่งเสริมสุขภาพตำบลและโรงเรียน สำหรับเด็ก ผู้สูงอายุ และผู้ป่วยโรคทางเดินหายใจ', area: 'จ.เชียงใหม่', src: 'สาธารณสุขจังหวัด', verified: true, mins: 540 },
    { id: 'N-115', hazard: 'tsunami', kind: 'official', level: 'info', title: 'ซ้อมอพยพหนีสึนามิ 6 จังหวัดอันดามัน', body: 'เสียงไซเรนหอเตือนภัยจะดังเวลา 10:00 เป็นการทดสอบ ไม่ต้องตกใจ ศึกษาเส้นทางหนีภัยใกล้บ้านไว้ล่วงหน้า', area: 'ชายฝั่งอันดามัน', src: 'ปภ.', verified: true, mins: 600 },
    { id: 'N-116', hazard: 'landslide', kind: 'road', level: 'orange', title: 'ทางหลวง 1081 ช่วงบ่อเกลือ-ปัว ดินสไลด์ปิดทาง', body: 'แขวงทางหลวงกำลังเปิดเส้นทาง คาดว่าใช้เวลา 6 ชั่วโมง หลีกเลี่ยงการเดินทางช่วงกลางคืน', area: 'อ.บ่อเกลือ จ.น่าน', src: 'กรมทางหลวง', verified: true, mins: 660 },
    { id: 'N-117', hazard: 'fire', kind: 'community', level: 'info', title: 'ชาวบ้านแม่ริมรวมตัวทำแนวกันไฟ 3 กม.', body: 'ต้องการน้ำดื่ม ไม้ตบไฟ และหน้ากากสำหรับอาสาสมัคร 80 คน', area: 'อ.แม่ริม จ.เชียงใหม่', src: 'เครือข่ายอาสาดับไฟป่า', verified: false, mins: 720 },
    { id: 'N-118', hazard: 'storm', kind: 'road', level: 'yellow', title: 'ต้นไม้ล้มขวางถนน 4 จุด อ.กาญจนดิษฐ์', body: 'การไฟฟ้ากำลังซ่อมสายไฟ ห้ามเข้าใกล้สายไฟที่ขาดหรือหย่อน', area: 'จ.สุราษฎร์ธานี', src: 'การไฟฟ้าส่วนภูมิภาค', verified: true, mins: 800 },
    { id: 'N-119', hazard: 'flood', kind: 'update', level: 'yellow', title: 'กรมชลฯ ลดการระบายน้ำเขื่อนเจ้าพระยา', body: 'ลดลงเหลือ 2,400 ลบ.ม./วินาที คาดว่าระดับน้ำท้ายเขื่อนจะทรงตัวใน 2–3 วัน', area: 'จ.ชัยนาท', src: 'กรมชลประทาน', verified: true, mins: 900, stats: [['ระบายน้ำ', '2,400 ลบ.ม./วิ']] },
    { id: 'N-120', hazard: 'quake', kind: 'official', level: 'info', title: 'วิศวกรอาสาตรวจอาคารฟรีหลังแผ่นดินไหว', body: 'ลงทะเบียนขอตรวจอาคารผ่านแอปหรือโทร 1784 ทีมวิศวกรจะเข้าตรวจภายใน 48 ชม.', area: 'จ.เชียงราย', src: 'สภาวิศวกร', verified: true, mins: 1000 },
    { id: 'N-121', hazard: 'drought', kind: 'community', level: 'info', title: 'โรงเรียนเปิดจุดเติมน้ำดื่มฟรีให้ชุมชน', body: 'ตู้น้ำดื่ม 3 จุดในโรงเรียนบ้านหนองโน เปิดทุกวัน 06:00–19:00', area: 'อ.บ้านแฮด จ.ขอนแก่น', src: 'ชุมชนบ้านหนองโน', verified: false, mins: 1100 },
    { id: 'N-122', hazard: 'epidemic', kind: 'shelter', level: 'info', title: 'หน่วยแพทย์เคลื่อนที่ลงพื้นที่น้ำลด อ.บางบาล', body: 'ตรวจโรคผิวหนัง น้ำกัดเท้า และแจกยาฟรีที่วัดสะแก 09:00–15:00', area: 'อ.บางบาล จ.อยุธยา', src: 'โรงพยาบาลบางบาล', verified: true, mins: 1300 },
  ];

  // ข่าวที่จะเข้ามาแบบสด (จำลอง)
  const feedQueue = [
    { id: 'L-1', hazard: 'flood', kind: 'alert', level: 'red', title: 'ด่วน: คันกั้นน้ำ ต.บางหลวง รั่ว น้ำทะลักเข้าหมู่บ้าน', body: 'ให้ประชาชนหมู่ 3–5 อพยพขึ้นที่สูงทันที เรือกู้ภัยกำลังเข้าพื้นที่', area: 'อ.บางบาล จ.อยุธยา', src: 'ปภ.', verified: true },
    { id: 'L-2', hazard: 'haze', kind: 'update', level: 'orange', title: 'ค่าฝุ่นเชียงใหม่พุ่งแตะ AQI 210', body: 'ขอให้ทำงานจากบ้านหากทำได้ โรงเรียน 34 แห่งประกาศหยุดเรียน', area: 'จ.เชียงใหม่', src: 'กรมควบคุมมลพิษ', verified: true, stats: [['AQI', '210']] },
    { id: 'L-3', hazard: 'flood', kind: 'shelter', level: 'info', title: 'ศูนย์พักพิงวัดสะแกรับเพิ่มอีก 120 คน', body: 'มีรถรับส่งจากปากซอยทุก 30 นาที', area: 'อ.บางบาล จ.อยุธยา', src: 'อำเภอบางบาล', verified: true },
    { id: 'L-4', hazard: 'quake', kind: 'alert', level: 'orange', title: 'แผ่นดินไหวตาม (aftershock) ขนาด 3.8', body: 'หลีกเลี่ยงการเข้าอาคารที่มีรอยร้าว เตรียมพร้อมหมอบ ป้อง เกาะ', area: 'อ.แม่ลาว จ.เชียงราย', src: 'กองเฝ้าระวังแผ่นดินไหว', verified: true, stats: [['ขนาด', 'M 3.8']] },
    { id: 'L-5', hazard: 'fire', kind: 'road', level: 'yellow', title: 'ควันไฟป่าปกคลุมถนนสาย 107 ทัศนวิสัยต่ำ', body: 'เปิดไฟหน้ารถ ขับช้า และเว้นระยะห่าง', area: 'อ.แม่ริม จ.เชียงใหม่', src: 'ตำรวจภูธร', verified: true },
    { id: 'L-6', hazard: 'storm', kind: 'alert', level: 'red', title: 'เตือนคลื่นพายุซัดฝั่ง (storm surge) คืนนี้', body: 'ชุมชนริมชายฝั่งให้ย้ายไปอยู่ห่างฝั่งอย่างน้อย 500 เมตร', area: 'จ.สุราษฎร์ธานี', src: 'กรมอุตุนิยมวิทยา', verified: true },
  ];

  const notifs = {
    victim: [
      { t: 'status', title: 'อาสาสมัครรับเรื่องแล้ว', body: 'คุณธนา กำลังเดินทางไปหาคุณ', time: '2 นาที', unread: true },
      { t: 'alert', title: 'เตือนภัยน้ำท่วมระดับสูง', body: 'ระดับน้ำเพิ่มขึ้น 30 ซม. ใน อ.บางบาล', time: '15 นาที', unread: true },
      { t: 'alert', title: 'ฝุ่น PM2.5 เกินมาตรฐาน', body: 'AQI 186 สวมหน้ากาก N95 เมื่อออกนอกบ้าน', time: '32 นาที' },
      { t: 'info', title: 'ศูนย์พักพิงใหม่เปิดแล้ว', body: 'โรงเรียนบางบาลวิทยา ห่าง 2.1 กม.', time: '1 ชม.' },
    ],
    volunteer: [
      { t: 'alert', title: 'คำร้องด่วนใกล้คุณ', body: 'อพยพผู้สูงอายุ 4 คน ห่าง 1.2 กม.', time: '1 นาที', unread: true },
      { t: 'alert', title: 'ต้องการทีมดับไฟป่า', body: 'อ.แม่ริม ไฟลามใกล้บ้าน 300 ม.', time: '6 นาที', unread: true },
      { t: 'status', title: 'ภารกิจ FC-2387 ปิดแล้ว', body: 'ผู้ประสบภัยยืนยันได้รับความช่วยเหลือ ขอบคุณครับ', time: '2 ชม.' },
      { t: 'info', title: 'ศูนย์ประสานงานขอเรือเพิ่ม', body: 'ต้องการเรือท้องแบน 5 ลำ ที่ ต.บางชะนี', time: '4 ชม.' },
    ],
    donor: [
      { t: 'status', title: 'ของบริจาคถึงมือผู้รับแล้ว', body: 'DN-0931 ส่งมอบที่ อ.บางบาล เรียบร้อย', time: '30 นาที', unread: true },
      { t: 'alert', title: 'เชียงใหม่ต้องการหน้ากาก N95 ด่วน', body: 'ยังขาดอีก 2,180 กล่อง', time: '2 ชม.', unread: true },
      { t: 'info', title: 'สรุปยอดบริจาคประจำสัปดาห์', body: 'ช่วยเหลือแล้ว 6,840 ครัวเรือน ใน 7 ภัยพิบัติ', time: '1 วัน' },
    ],
  };

  return { HAZARDS, HAZARD_KEYS, NEEDS, SITUATION, ACTIVE_HAZARDS, requests, history, areaNeeds, dropPoints, donations, feed, feedQueue, notifs };
})();
