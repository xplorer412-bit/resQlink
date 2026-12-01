// resQlink E2E test harness — รันในเบราว์เซอร์ (โหลดผ่าน http://localhost:8765)
// ใช้: await import('/tests/e2e.js'); await E2E.reset(); ... await E2E.suiteA(); ... await E2E.suiteB();
(function () {
  const APP_KEY = 'resqlink-state-v2';
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const vis = (e) => !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const find = (sel, text, exact) => $$(sel).filter(vis).find(e => exact ? e.textContent.trim() === text : e.textContent.includes(text));
  const click = async (sel, text, exact, wait = 250) => { const e = find(sel, text, exact); if (!e) throw new Error(`ไม่พบปุ่ม "${text}" (${sel})`); e.click(); await sleep(wait); return e; };
  const screen = () => (document.querySelector('.main') || {}).dataset?.screenLabel;
  const waitFor = async (fn, ms = 4000, msg = 'timeout') => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (e) {} await sleep(100); } throw new Error(msg); };
  const setInput = (el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const text = () => document.querySelector('.main').innerText;
  const cards = () => $$('.fcard').filter(vis);
  const assert = (c, m) => { if (!c) throw new Error(m); };

  async function jump(role, label) {
    document.querySelector('.demo-fab').click(); await sleep(150);
    if (role) { await click('.sp-roles button', { victim: 'ผู้ประสบภัย', volunteer: 'อาสา', donor: 'ผู้บริจาค' }[role], true, 200); if (!document.querySelector('.demo-drawer')) { document.querySelector('.demo-fab').click(); await sleep(150); } }
    if (label) await click('.sp-list button', label, true, 350); else document.querySelector('.demo-back')?.click();
    await sleep(100);
  }
  async function feedTab(label) { const e = find('.feed-left button', label) || find('.seg button', label); assert(e, 'ไม่พบแท็บ ' + label); e.click(); await sleep(300); }
  function navMode() {
    const n = document.querySelector('.appnav'); if (!n || !vis(n)) return 'hidden';
    const w = n.getBoundingClientRect().width;
    return w > 200 && w < innerWidth - 50 ? 'sidebar' : w < 130 ? 'rail' : 'bottom';
  }
  function overflow() {
    const W = document.documentElement.clientWidth, bad = [];
    $$('.main *').forEach(e => {
      if (e.closest('.filters') || e.closest('svg') || e.closest('.map') || !vis(e)) return;
      const r = e.getBoundingClientRect();
      if (r.width && (r.right > W + 1 || r.left < -1)) bad.push((typeof e.className === 'string' ? e.className : e.tagName) + ' "' + (e.textContent || '').trim().slice(0, 20) + '"');
    });
    if (document.documentElement.scrollWidth > W + 1) bad.unshift('document scrollWidth ' + document.documentElement.scrollWidth);
    return bad;
  }

  const results = [];
  async function t(id, name, fn) {
    const t0 = performance.now();
    try { const d = await fn(); results.push({ id, name, pass: true, ms: Math.round(performance.now() - t0), detail: d || '' }); }
    catch (e) { results.push({ id, name, pass: false, ms: Math.round(performance.now() - t0), detail: e.message }); }
  }
  const ctx = {};

  async function reset() { try { localStorage.removeItem(APP_KEY); } catch (e) {} location.reload(); }

  // ---------- Suite A: ใช้งานจริงตั้งแต่เปิดแอป ----------
  async function suiteA() {
    results.length = 0;
    await waitFor(() => screen(), 15000, 'แอปไม่โหลด');

    await t('T01', 'Splash → Onboarding อัตโนมัติ', async () => { await waitFor(() => screen() === 'onboard', 5000, 'ไม่ไปหน้า onboarding'); });
    await t('T02', 'Onboarding 3 หน้า → เข้าสู่ระบบ', async () => {
      await click('.btn', 'ถัดไป'); await click('.btn', 'ถัดไป'); await click('.btn', 'เริ่มใช้งาน');
      assert(screen() === 'login', 'ไม่ถึงหน้า login (' + screen() + ')');
    });
    await t('T03', 'เข้าสู่ระบบด้วยเบอร์ + OTP', async () => {
      const keypad = find('.keypad', '1');
      await click('.btn', 'รับรหัส OTP', false, 300);
      if (keypad) { for (let i = 0; i < 6; i++) await click('.keypad button', String(i + 1), true, 60); }
      else { const inp = document.querySelector('.otp-input'); assert(inp, 'ไม่มีช่องกรอก OTP บนจอใหญ่'); setInput(inp, '123456'); }
      await waitFor(() => screen() === 'role', 3000, 'OTP แล้วไม่ไปหน้าเลือกบทบาท');
      return keypad ? 'ใช้แป้นตัวเลขบนจอ' : 'พิมพ์จากคีย์บอร์ด';
    });
    await t('T04', 'เลือกบทบาทผู้ประสบภัย', async () => {
      await click('button.card', 'ฉันต้องการความช่วยเหลือ'); await click('.btn', 'ต่อไป', false, 400);
      assert(screen() === 'victim:home', 'ไม่ถึงหน้าหลัก');
    });
    await t('T05', 'เมนูนำทางเปลี่ยนตามขนาดจอ', async () => {
      const W = innerWidth, want = W < 768 ? 'bottom' : W < 1200 ? 'rail' : 'sidebar', got = navMode();
      assert(got === want, `ควรเป็น ${want} แต่เป็น ${got}`); return got + ' @ ' + W + 'px';
    });
    await t('T06', 'SOS ครบ 4 ขั้น (ไฟป่า) → ติดตามสถานะ', async () => {
      await jump('victim', 'แจ้ง SOS');
      await click('.tile', 'ไฟไหม้ / ไฟป่า'); await click('.bar-bottom .btn', 'ถัดไป');
      const first = $$('.tile .tl').map(e => e.textContent)[0]; assert(first === 'ดับไฟ / ไฟลามใกล้', 'ความต้องการแรกไม่ตรงภัย: ' + first);
      await click('.tile', 'ดับไฟ'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.fchip', 'ผู้สูงอายุ'); await click('.counter button[aria-label="เพิ่ม"]', ''); await click('.bar-bottom .btn', 'ถัดไป');
      assert(text().includes('ไฟไหม้ / ไฟป่า') && text().includes('2 คน') && text().includes('ผู้สูงอายุ'), 'หน้าตรวจสอบข้อมูลไม่ครบ');
      await click('.bar-bottom .btn', 'ส่งขอความช่วยเหลือ', false, 300);
      assert(text().includes('ก้มต่ำหนีควัน'), 'ไม่แสดงคำแนะนำระหว่างรอ');
      await waitFor(() => screen() === 'track', 4000, 'ไม่ไปหน้าติดตาม');
      assert(text().includes('ไฟไหม้ / ไฟป่า'), 'หน้าติดตามไม่แสดงภัย');
    });
    await t('T07', 'รายการความช่วยเหลือเปลี่ยนตามภัย (12 ภัย)', async () => {
      const wrong = [];
      for (const k of RQL_DATA.HAZARD_KEYS) {
        await jump(null, 'แจ้ง SOS');
        await click('.tile', RQL_DATA.HAZARDS[k].label, false, 120); await click('.bar-bottom .btn', 'ถัดไป', false, 200);
        const got = $$('.tile .tl').map(e => e.textContent).join('|'), want = RQL_DATA.HAZARDS[k].needs.map(n => RQL_DATA.NEEDS[n].label).join('|');
        if (got !== want) wrong.push(k);
      }
      assert(!wrong.length, 'ไม่ตรง: ' + wrong.join(', ')); return '12/12 ภัยถูกต้อง';
    });
    await t('T08', 'จำลองสถานะคำร้องจนสำเร็จ', async () => {
      await jump(null, 'ติดตามสถานะ');
      await click('.btn', 'จำลอง: สถานะถัดไป'); await click('.btn', 'จำลอง: สถานะถัดไป');
      assert(text().includes('ยืนยันว่าได้รับความช่วยเหลือแล้ว'), 'สถานะไม่ถึง "ช่วยเหลือสำเร็จ"');
    });
    await t('T09', 'SOS ด่วน "ส่งตำแหน่งทันที"', async () => {
      await jump(null, 'แจ้ง SOS'); await click('button', 'ไม่มีเวลา? ส่งตำแหน่งทันที', false, 200);
      await waitFor(() => screen() === 'track', 4000, 'ไม่ส่งคำร้อง'); assert(text().includes('เหตุอื่น ๆ'), 'คำร้องด่วนไม่มีประเภทภัย');
    });
    await t('T10', 'ฟีดข่าว: กรองภัย / ค้นหา / เตือนภัยด่วน', async () => {
      await jump(null, 'ฟีดข่าว'); assert(cards().length >= 10, 'ข่าวน้อยกว่า 10');
      await click('.fchip', 'แผ่นดินไหว', false, 300); assert(cards().length && cards().every(c => c.innerText.includes('แผ่นดินไหว')), 'กรองแผ่นดินไหวผิด');
      await click('.fchip', 'ทุกภัย', true, 200);
      const s = document.querySelector('.search input'); setInput(s, 'ระยอง'); await sleep(250);
      assert(cards().length && cards().every(c => c.innerText.includes('ระยอง')), 'ค้นหาผิด'); setInput(s, ''); await sleep(200);
      await feedTab('เตือนภัยด่วน');
      const ok = cards().every(c => ['rgb(217, 58, 43)', 'rgb(164, 82, 14)'].includes(getComputedStyle(c).borderLeftColor));
      assert(cards().length && ok, 'แท็บเตือนภัยด่วนมีข่าวระดับต่ำปน'); await feedTab('ทั้งหมด');
    });
    await t('T11', 'บันทึกข่าว → แท็บบันทึกไว้', async () => {
      const c = cards()[0]; ctx.savedTitle = c.querySelector('h3').textContent;
      [...c.querySelectorAll('.acts button')].find(b => b.textContent.includes('บันทึก')).click(); await sleep(200);
      await feedTab('บันทึกไว้'); assert(cards().length === 1 && cards()[0].innerText.includes(ctx.savedTitle), 'ไม่พบข่าวที่บันทึก');
      await feedTab('ทั้งหมด');
    });
    await t('T12', 'เปิดรายละเอียดข่าว + คู่มือที่เกี่ยวข้อง', async () => {
      cards()[1].querySelector('h3').closest('button').click(); await sleep(350);
      assert(screen() === 'feed-item', 'ไม่เปิดหน้ารายละเอียด'); assert(text().includes('ควรทำอย่างไร') && $$('.main .gart').length >= 2, 'ไม่มีคำแนะนำ/ภาพ');
      await click('.iconbtn[aria-label="ย้อนกลับ"]', '', false, 300); assert(screen() === 'feed', 'ย้อนกลับไม่ถึงฟีด');
    });
    await t('T13', 'คู่มือ 12 ภัย × 3 ช่วง มีภาพทุกขั้น', async () => {
      const bad = []; let n = 0;
      for (const k of RQL_DATA.HAZARD_KEYS) {
        await jump(null, 'คู่มือรับมือภัย');
        const card = $$('button.card').find(c => c.querySelector('h3')?.textContent === RQL_DATA.HAZARDS[k].label); card.click(); await sleep(250);
        for (const [p, l] of PHASES) { await click('[role=tab]', l, true, 150); const a = $$('.stack .gart').filter(vis).length; n += a; if (a !== RQL_GUIDES[k].phases[p].length) bad.push(k + ':' + p); }
      }
      assert(!bad.length, 'ภาพไม่ครบ: ' + bad.join(', ')); return n + ' ภาพ';
    });
    await t('T14', 'คู่มือโหมดทีละขั้น (ถัดไป/ก่อนหน้า)', async () => {
      await jump(null, 'คู่มือ: แผ่นดินไหว'); await click('.seg button', 'ทีละขั้น');
      const h = () => document.querySelector('.gfocus h2').textContent, a = h();
      await click('.gfocus .btn', 'ถัดไป'); const b = h(); await click('.gfocus .btn', 'ก่อนหน้า');
      assert(a !== b && h() === a, 'เปลี่ยนขั้นไม่ถูก'); return `${a} → ${b}`;
    });
    await t('T15', 'เช็กลิสต์กระเป๋ายังชีพ', async () => {
      const k = $$('.kit-i'); k[0].click(); await sleep(80); k[1].click(); await sleep(200);
      assert(text().includes('เตรียมแล้ว 2/'), 'ตัวนับไม่อัปเดต');
    });
    await t('T16', 'ตั้งค่าภัยที่ติดตาม → ฟีด "กำลังติดตาม"', async () => {
      await jump(null, 'โปรไฟล์'); const b = await click('.fchip', 'ภัยแล้ง');
      assert(b.getAttribute('aria-pressed') === 'true', 'ไม่ได้เลือกภัยแล้ง');
      await jump(null, 'ฟีดข่าว'); await feedTab('กำลังติดตาม');
      assert(cards().some(c => c.innerText.includes('ภัยแล้ง')), 'ไม่มีข่าวภัยแล้งในแท็บติดตาม'); await feedTab('ทั้งหมด');
    });
    await t('T17', 'สวิตช์ตัวอักษรใหญ่', async () => {
      await jump(null, 'โปรไฟล์'); await click('.list-i', 'ตัวอักษรใหญ่');
      assert(document.querySelector('.app').classList.contains('large-text'), 'ไม่เปิดตัวอักษรใหญ่');
      await click('.list-i', 'ตัวอักษรใหญ่'); assert(!document.querySelector('.app').classList.contains('large-text'), 'ปิดไม่ได้');
    });
    await t('T18', 'อาสา: กรองภัย → รับภารกิจ → รายงานผล → ประวัติ', async () => {
      await jump('volunteer', 'รายการภารกิจ');
      await click('.fchip', 'PM2.5', false, 250); const tc = $$('.main button.card').filter(vis);
      assert(tc.length && tc.every(c => c.innerText.includes('PM2.5')), 'กรอง PM2.5 ผิด');
      const name = RQL_DATA.requests.find(r => r.hazard === 'haze').name;
      tc[0].click(); await sleep(300); assert(screen() === 'task', 'ไม่เปิดรายละเอียดคำร้อง');
      await click('.bar-bottom .btn', 'รับภารกิจนี้', false, 350); assert(screen() === 'mission', 'ไม่เข้าหน้าภารกิจ');
      await click('.bar-bottom .btn', 'เริ่มเดินทาง'); await click('.bar-bottom .btn', 'ถึงจุดหมายแล้ว'); await click('.bar-bottom .btn', 'ช่วยเหลือเสร็จ');
      await click('.sheet .fchip', 'ครบทุกคน'); await click('.sheet .btn', 'ส่งรายงาน', false, 350);
      assert(text().includes('ภารกิจสำเร็จ'), 'ไม่แสดงภารกิจสำเร็จ');
      await click('.btn', 'ดูประวัติ', false, 300); assert(text().includes(name), 'ประวัติไม่มีภารกิจใหม่');
    });
    await t('T19', 'อาสา: แผนที่ เลือกหมุด + กรองภัย', async () => {
      await jump(null, 'แผนที่'); const pins = $$('.pin').filter(vis); assert(pins.length >= 5, 'หมุดน้อย');
      pins[0].click(); await sleep(300); assert(find('.btn', 'รับภารกิจ'), 'ไม่แสดงการ์ดคำร้องที่เลือก');
      await click('.fchip', 'น้ำท่วม', false, 250); const n = $$('.pin').length;
      assert(n === RQL_DATA.requests.filter(r => r.hazard === 'flood').length, 'จำนวนหมุดหลังกรองผิด: ' + n); return pins.length + ' → ' + n + ' หมุด';
    });
    await t('T20', 'ผู้บริจาค: บริจาคเงิน 1,000 บาท → ติดตามจนส่งถึง', async () => {
      await jump('donor', 'ขั้นตอนบริจาค');
      assert(text().includes('เลือกพื้นที่ก่อน'), 'ขั้นเลือกพื้นที่ไม่มีแผงบอกสิ่งที่ต้องช่วย');
      await click('.area-pick', 'อ.บางบาล'); assert(text().includes('สิ่งที่พื้นที่นี้ยังขาด'), 'เลือกพื้นที่แล้วไม่เห็นสิ่งที่ขาด'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('button.card', 'บริจาคเงิน'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('button', '1,000', true); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.photo-slot', 'อัปโหลดรูป'); await click('.bar-bottom .btn', 'ยืนยันการบริจาค', false, 350);
      assert(screen() === 'dtrack' && text().includes('บริจาคเงิน 1,000 บาท'), 'ไม่พบรายการบริจาคใหม่');
      for (let i = 0; i < 3; i++) await click('.btn', 'จำลอง: สถานะถัดไป', false, 200);
      assert(text().includes('ส่งมอบให้ผู้ประสบภัย'), 'สถานะไม่ถึงส่งมอบ');
    });
    await t('T21', 'ผู้บริจาค: บริจาคสิ่งของ (หน้ากาก N95)', async () => {
      await jump(null, 'ขั้นตอนบริจาค'); await click('.fchip', 'เชียงใหม่'); await click('.area-pick', 'อ.เมือง จ.เชียงใหม่'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('button.card', 'หน้ากาก/ป้องกัน'); await click('.bar-bottom .btn', 'ถัดไป');
      const row = $$('.list-i').find(r => r.innerText.includes('หน้ากาก N95')); for (let i = 0; i < 3; i++) { row.querySelector('[aria-label="เพิ่ม"]').click(); await sleep(60); }
      await click('.bar-bottom .btn', 'ถัดไป'); await click('.photo-slot', 'อัปโหลดรูป');
      assert(document.querySelector('.bar-bottom .btn').disabled, 'ยืนยันได้ทั้งที่ยังไม่เลือกวิธีส่ง');
      await click('.deliv-mode', 'ศูนย์พักพิง'); assert($$('.drop-card').filter(vis).length >= 1, 'ไม่แสดงรายชื่อศูนย์พักพิง');
      const sh = await click('.drop-card', 'ห้องปลอดฝุ่น'); assert(sh.innerText.includes('ถ.โชตนา') && sh.innerText.includes('053-000-401'), 'ไม่แสดงที่อยู่/เบอร์ศูนย์พักพิง');
      await click('.bar-bottom .btn', 'ยืนยันการบริจาค', false, 350);
      assert(text().includes('ส่งให้ศูนย์พักพิง') && text().includes('ห้องปลอดฝุ่น'), 'หน้าติดตามไม่บอกว่าส่งที่ไหน');
      assert(text().includes('หน้ากาก N95 3'), 'ไม่พบรายการสิ่งของ');
    });
    await t('T22', 'ศูนย์บริจาค กรองภัยหนาว', async () => {
      await jump(null, 'ศูนย์รวมการบริจาค'); await click('.fchip', 'ภัยหนาว', false, 250);
      const c = $$('.main .grid-auto > .card').filter(vis).filter(x => !x.innerText.includes('ช่วยคำร้องนี้')); assert(c.length === 1 && c[0].innerText.includes('อุ้มผาง'), 'ผลกรองผิด');
    });
    await t('T26', 'SOS จากผู้ประสบภัยไปถึงอาสา และสถานะกลับมาที่ผู้ประสบภัย', async () => {
      await jump('victim', 'แจ้ง SOS');
      await click('.tile', 'น้ำท่วม'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.tile', 'อพยพ'); await click('.bar-bottom .btn', 'ถัดไป'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.bar-bottom .btn', 'ส่งขอความช่วยเหลือ', false, 300);
      await waitFor(() => screen() === 'track', 4000, 'ส่งคำร้องไม่สำเร็จ');
      const id = (document.querySelector('.apphead .sub').textContent.match(/FC-\w+/) || [])[0]; assert(id, 'ไม่พบเลขคำร้อง');
      await jump('volunteer', 'รายการภารกิจ');
      const card = $$('.main button.card').filter(vis).find(c => c.innerText.includes('SOS ใหม่'));
      assert(card, 'อาสาไม่เห็นคำร้องใหม่ของผู้ประสบภัย');
      card.click(); await sleep(300); assert(text().includes(id) || document.querySelector('.apphead h2').textContent.includes(id), 'เปิดคำร้องผิดรายการ');
      await click('.bar-bottom .btn', 'รับภารกิจนี้', false, 350);
      await jump('victim', 'ติดตามสถานะ'); assert(text().includes('กำลังดำเนินการ'), 'ผู้ประสบภัยไม่เห็นว่าอาสารับเรื่องแล้ว');
      await jump('volunteer', 'หน้าหลัก'); await click('button', 'ภารกิจที่กำลังทำ', false, 300);
      await click('.bar-bottom .btn', 'เริ่มเดินทาง'); await click('.bar-bottom .btn', 'ถึงจุดหมายแล้ว'); await click('.bar-bottom .btn', 'ช่วยเหลือเสร็จ');
      await click('.sheet .fchip', 'ครบทุกคน'); await click('.sheet .btn', 'ส่งรายงาน', false, 350);
      await jump('victim', 'ติดตามสถานะ'); assert(text().includes('ยืนยันว่าได้รับความช่วยเหลือแล้ว'), 'สถานะผู้ประสบภัยไม่เป็น "ช่วยเหลือสำเร็จ"');
      await jump('volunteer', 'รายการภารกิจ'); assert(!$$('.main button.card').some(c => c.innerText.includes('SOS ใหม่')), 'คำร้องที่เสร็จแล้วยังค้างในรายการ');
      return id;
    });
    await t('T27', 'ผู้ประสบภัยยกเลิกคำร้อง → หายจากรายการอาสา', async () => {
      await jump('victim', 'แจ้ง SOS'); await click('button', 'ไม่มีเวลา? ส่งตำแหน่งทันที', false, 200);
      await waitFor(() => screen() === 'track', 4000, 'ส่งคำร้องไม่สำเร็จ');
      await jump('volunteer', 'รายการภารกิจ'); assert($$('.main button.card').some(c => c.innerText.includes('SOS ใหม่')), 'อาสาไม่เห็นคำร้อง');
      await jump('victim', 'ติดตามสถานะ'); await click('.btn', 'ยกเลิกคำร้อง', false, 300);
      await jump('volunteer', 'รายการภารกิจ'); assert(!$$('.main button.card').some(c => c.innerText.includes('SOS ใหม่')), 'คำร้องที่ยกเลิกยังค้างอยู่');
    });
    await t('T28', 'SOS ระดับ "ด่วน" (อาหารอย่างเดียว) ขึ้นบนสุดในหน้าหลัก/รายการ/แผนที่ของอาสา', async () => {
      await jump('victim', 'แจ้ง SOS');
      await click('.tile', 'น้ำท่วม'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.tile', 'อาหาร'); await click('.bar-bottom .btn', 'ถัดไป'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.bar-bottom .btn', 'ส่งขอความช่วยเหลือ', false, 300);
      await waitFor(() => screen() === 'track', 4000, 'ส่งคำร้องไม่สำเร็จ');
      await jump('volunteer', 'หน้าหลัก');
      const first = $$('.main button.card').filter(vis)[0]; assert(first && first.innerText.includes('SOS ใหม่'), 'หน้าหลักอาสาไม่แสดงคำร้องใหม่เป็นอันดับแรก');
      const badge = $$('.an-i').find(b => b.textContent.includes('คำร้อง'))?.querySelector('.badge'); assert(badge && badge.textContent === '1', 'ไม่มีตัวเลขแจ้งเตือนที่เมนูคำร้อง');
      await jump(null, 'รายการภารกิจ'); assert($$('.main button.card').filter(vis)[0].innerText.includes('SOS ใหม่'), 'รายการคำร้องไม่ปักคำร้องใหม่ไว้บนสุด');
      await jump(null, 'แผนที่'); assert($$('.pin').some(p => p.textContent.includes('SOS ใหม่')), 'แผนที่ไม่แสดงหมุด SOS ใหม่');
      await jump('victim', 'ติดตามสถานะ'); await click('.btn', 'ยกเลิกคำร้อง', false, 300);
    });
    await t('T29', 'ผู้บริจาคเห็นคำร้อง SOS และบริจาคให้คำร้องนั้นได้ (ไม่เห็นเบอร์โทร)', async () => {
      await jump('victim', 'แจ้ง SOS');
      await click('.tile', 'ภัยหนาว'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.tile', 'เครื่องกันหนาว'); await click('.bar-bottom .btn', 'ถัดไป'); await click('.bar-bottom .btn', 'ถัดไป');
      await click('.bar-bottom .btn', 'ส่งขอความช่วยเหลือ', false, 300);
      await waitFor(() => screen() === 'track', 4000, 'ส่งคำร้องไม่สำเร็จ');
      const id = document.querySelector('.apphead .sub').textContent.match(/FC-\w+/)[0];
      await jump('donor', 'หน้าหลัก');
      const card = $$('.main .card').filter(vis).find(c => c.innerText.includes('ช่วยคำร้องนี้') && c.innerText.includes('ภัยหนาว'));
      assert(card, 'ผู้บริจาคไม่เห็นคำร้อง SOS'); assert(!text().includes('081-234-5678'), 'ผู้บริจาคเห็นเบอร์โทรผู้ประสบภัย');
      [...card.querySelectorAll('.btn')].find(b => b.textContent.includes('ช่วยคำร้องนี้')).click(); await sleep(400);
      assert(text().includes('คุณกำลังช่วย') && text().includes('คำร้อง SOS #' + id) && text().includes('สิ่งที่ผู้ประสบภัยต้องการ'), 'ไม่แสดงว่าบริจาคให้คำร้องไหน/ต้องการอะไร');
      const row = $$('.list-i').find(r => r.innerText.includes('ผ้าห่ม')); assert(row, 'ไม่ได้เลือกประเภทเสื้อผ้า/ผ้าห่มให้อัตโนมัติ');
      row.querySelector('[aria-label="เพิ่ม"]').click(); await sleep(150);
      await click('.bar-bottom .btn', 'ถัดไป'); await click('.photo-slot', 'อัปโหลดรูป');
      await click('.deliv-mode', 'จัดส่ง'); await click('.seg button', 'ส่งเอง', true); assert(text().includes('นำของไปส่งถึงผู้ประสบภัยด้วยตัวเอง') && text().includes('คำร้อง SOS #' + id), 'ตัวเลือกส่งเองไม่แสดงปลายทาง');
      await click('.bar-bottom .btn', 'ยืนยันการบริจาค', false, 350);
      assert(text().includes('ให้คำร้อง #' + id), 'รายการบริจาคไม่ผูกกับคำร้อง');
      await jump('victim', 'ติดตามสถานะ'); await click('.btn', 'ยกเลิกคำร้อง', false, 300);
      return id;
    });
    await t('T30', 'ผู้บริจาค: เห็นความขาดแคลนรายจังหวัด เลือกพื้นที่ และเห็นสิ่งที่ต้องช่วยทุกขั้นตอน', async () => {
      await jump('donor', 'ศูนย์รวมการบริจาค');
      const provCards = $$('.prov-card').filter(vis); assert(provCards.length >= 5, 'ไม่แสดงการ์ดรายจังหวัด');
      assert(provCards.every(c => c.innerText.includes('ขาดอีก') || c.innerText.includes('SOS')), 'การ์ดจังหวัดไม่บอกว่าขาดอะไรเท่าไหร่');
      provCards.find(c => c.dataset.prov === 'น่าน').click(); await sleep(350);
      assert(text().includes('สิ่งที่ จ.น่าน ขาดแคลน') && text().includes('เต็นท์'), 'ไม่แสดงรายละเอียดจังหวัดที่เลือก');
      const card = $$('.main [data-area]').filter(vis); assert(card.length === 1 && card[0].dataset.area === 'a5', 'พื้นที่ในจังหวัดกรองไม่ถูก');
      const gapBefore = +(card[0].innerText.match(/เต็นท์\s*ขาดอีก ([\d,]+)/) || [])[1]?.replace(/,/g, ''); assert(gapBefore > 0, 'อ่านจำนวนเต็นท์ที่ขาดไม่ได้');
      [...card[0].querySelectorAll('.btn')].find(b => b.textContent.includes('ช่วยพื้นที่นี้')).click(); await sleep(350);
      const panelOK = () => text().includes('คุณกำลังช่วย') && text().includes('อ.บ่อเกลือ จ.น่าน') && text().includes('สิ่งที่พื้นที่นี้ยังขาด');
      assert(panelOK(), 'ขั้น "บริจาคแบบไหน" ไม่เห็นสิ่งที่ต้องช่วย');
      assert(find('button.card', 'บริจาคอุปกรณ์').innerText.includes('ต้องการ: เต็นท์'), 'การ์ดประเภทไม่บอกว่าพื้นที่ต้องการอะไร');
      await click('button.card', 'บริจาคอุปกรณ์'); await click('.bar-bottom .btn', 'ถัดไป');
      assert(panelOK(), 'ขั้นเลือกสิ่งของไม่เห็นสิ่งที่ต้องช่วย');
      const row = $$('.list-i').find(r => r.innerText.startsWith('เต็นท์')); assert(row && row.innerText.includes('ขาดอีก'), 'รายการสิ่งของไม่บอกจำนวนที่ขาด');
      row.querySelector('[aria-label="เพิ่ม 10"]').click(); await sleep(200);
      assert(text().includes('ขาด ' + gapBefore.toLocaleString() + ' → ' + (gapBefore - 10).toLocaleString()), 'ไม่แสดงผลหลังบริจาค');
      await click('.bar-bottom .btn', 'ถัดไป');
      assert(panelOK() && text().includes('สรุปสิ่งที่คุณช่วย') && text().includes('เต็นท์ × 10'), 'ขั้นสุดท้ายไม่สรุปสิ่งที่ช่วย');
      await click('.photo-slot', 'อัปโหลดรูป'); await click('.deliv-mode', 'จัดส่ง'); await click('.seg button', 'ส่งให้อาสาในพื้นที่');
      const v = await click('.drop-card', 'อาสาภัยพิบัติบ่อเกลือ'); assert(v.innerText.includes('อบต.บ่อเกลือใต้') && v.innerText.includes('081-000-1501'), 'ไม่แสดงที่อยู่ของอาสาในพื้นที่');
      assert(text().includes('วิธีส่ง: ส่งให้อาสาในพื้นที่'), 'สรุปไม่บอกวิธีส่ง');
      await click('.bar-bottom .btn', 'ยืนยันการบริจาค', false, 350);
      await jump(null, 'ศูนย์รวมการบริจาค'); $$('.prov-card').find(c => c.dataset.prov === 'น่าน').click(); await sleep(300);
      const after = +($$('.main [data-area="a5"]')[0].innerText.match(/เต็นท์\s*ขาดอีก ([\d,]+)/) || [])[1]?.replace(/,/g, '');
      assert(after === gapBefore - 10, `จำนวนที่ขาดไม่ลดลง (${gapBefore} → ${after})`);
      return `เต็นท์ ขาด ${gapBefore} → ${after}`;
    });
    await t('T23', 'ไม่มีการล้นแนวนอนทุกหน้า (20 หน้า)', async () => {
      const plan = { victim: ['หน้าหลัก', 'แจ้ง SOS', 'ติดตามสถานะ', 'ฟีดข่าว', 'คู่มือรับมือภัย', 'คู่มือ: แผ่นดินไหว', 'แจ้งเตือน', 'โปรไฟล์'], volunteer: ['หน้าหลัก', 'แผนที่', 'รายการภารกิจ', 'รายละเอียดคำร้อง', 'ประวัติภารกิจ'], donor: ['หน้าหลัก', 'ศูนย์รวมการบริจาค', 'ขั้นตอนบริจาค', 'ติดตามการบริจาค', 'รายงานสรุป'] };
      const bad = []; let n = 0;
      for (const [role, ls] of Object.entries(plan)) { await jump(role, null); for (const l of ls) { await jump(null, l); n++; const o = overflow(); if (o.length) bad.push(role + '/' + l + ': ' + o[0]); } }
      for (const s of ['เข้าสู่ระบบ', 'เลือกประเภทผู้ใช้']) { await jump(null, s.startsWith('เข้า') ? '3. เข้าสู่ระบบ' : '4. เลือกประเภทผู้ใช้'); n++; const o = overflow(); if (o.length) bad.push(s + ': ' + o[0]); }
      await jump('donor', 'หน้าหลัก');
      assert(!bad.length, bad.join(' ; ')); return n + ' หน้า';
    });
    localStorage.setItem('e2e-ctx', JSON.stringify(ctx));
    return results.slice();
  }

  // ---------- Suite B: หลังรีโหลด (การจำข้อมูล) + ข่าวสด ----------
  async function suiteB() {
    results.length = 0; Object.assign(ctx, JSON.parse(localStorage.getItem('e2e-ctx') || '{}'));
    await waitFor(() => screen(), 15000, 'แอปไม่โหลด');
    await t('T24', 'จำบทบาท/ข้อมูลหลังรีโหลด', async () => {
      assert(screen() === 'donor:home', 'ไม่กลับมาที่หน้าเดิม: ' + screen());
      await jump(null, 'ติดตามการบริจาค'); assert(text().includes('บริจาคเงิน 1,000 บาท'), 'รายการบริจาคหาย');
      await jump(null, 'ฟีดข่าว'); await feedTab('บันทึกไว้'); assert(cards().some(c => c.innerText.includes(ctx.savedTitle)), 'ข่าวที่บันทึกหาย');
      await feedTab('ทั้งหมด');
      await jump(null, 'คู่มือ: แผ่นดินไหว'); assert(text().includes('เตรียมแล้ว 2/'), 'เช็กลิสต์หาย');
    });
    await t('T25', 'ข่าวสดเข้ามาใหม่ภายใน 25 วินาที', async () => {
      await jump(null, 'ฟีดข่าว'); const before = cards().length;
      await waitFor(() => document.querySelector('.newpill'), 32000, 'ไม่มีปุ่ม "มีข่าวใหม่"');
      document.querySelector('.newpill').click(); await sleep(400);
      assert(cards().length === before + 1 || cards().length === 10, 'ข่าวใหม่ไม่แสดง'); return document.querySelector('.fcard h3').textContent;
    });
    return results.slice();
  }

  window.E2E = { reset, suiteA, suiteB, overflow, navMode };
})();
