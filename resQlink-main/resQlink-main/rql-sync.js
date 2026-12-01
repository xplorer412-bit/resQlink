// resQlink sync: ส่งคำร้อง SOS ข้ามเครื่องแบบเรียลไทม์
// backend: 'firebase' (ใช้งานจริง ต้องตั้งค่า rql-config.js) · 'local' (ทดสอบข้ามแท็บในเครื่องเดียว: เปิดด้วย ?sync=local) · null (ปิด)
// สถานะคำร้อง: 1 รอรับเรื่อง · 2 กำลังดำเนินการ · 3 ช่วยเหลือสำเร็จ · -1 ยกเลิก
window.RQL_SYNC = (function () {
  const FB_VER = '10.12.2';
  const cfg = window.RQL_FIREBASE_CONFIG;
  const params = new URLSearchParams(location.search);
  // ?sync=off ปิดการซิงก์ (ใช้ตอนรันชุดทดสอบ ไม่ให้เขียนข้อมูลทดสอบลงฐานข้อมูลจริง)
  const mode = params.get('sync') === 'off' ? null : params.get('sync') === 'local' ? 'local' : cfg && cfg.apiKey && cfg.projectId ? 'firebase' : null;

  function localId() {
    if (mode === 'local' && params.get('dev')) return 'dev-' + params.get('dev'); // จำลองหลายเครื่องในเบราว์เซอร์เดียว
    try { let id = localStorage.getItem('resqlink-device'); if (!id) { id = 'dev-' + Math.random().toString(36).slice(2, 10); localStorage.setItem('resqlink-device', id); } return id; }
    catch (e) { return 'dev-' + Math.random().toString(36).slice(2, 10); }
  }
  let uid = localId();

  // ---------- local bus (ทดสอบ): เก็บใน localStorage และฟัง storage event จากแท็บอื่น ----------
  const BUS = 'resqlink-bus';
  const busRead = () => { try { return JSON.parse(localStorage.getItem(BUS)) || {}; } catch (e) { return {}; } };
  const busWrite = (all) => { localStorage.setItem(BUS, JSON.stringify(all)); window.dispatchEvent(new Event('resqlink-bus')); };
  function busWatch(fn) {
    const h = (e) => { if (!e.key || e.key === BUS) fn(busRead()); };
    window.addEventListener('storage', h); window.addEventListener('resqlink-bus', h); fn(busRead());
    return () => { window.removeEventListener('storage', h); window.removeEventListener('resqlink-bus', h); };
  }

  // ---------- firebase ----------
  let db = null;
  const loadScript = (src) => new Promise((ok, fail) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => fail(new Error('โหลด ' + src + ' ไม่ได้')); document.head.appendChild(s); });
  async function initFirebase() {
    const base = `https://www.gstatic.com/firebasejs/${FB_VER}/`;
    await loadScript(base + 'firebase-app-compat.js');
    await Promise.all([loadScript(base + 'firebase-auth-compat.js'), loadScript(base + 'firebase-firestore-compat.js')]);
    firebase.initializeApp(cfg);
    const cred = await firebase.auth().signInAnonymously();
    uid = cred.user.uid;
    db = firebase.firestore();
    return true;
  }

  const ready = mode === 'firebase' ? initFirebase().catch(e => { console.error('[resQlink sync]', e); return false; }) : Promise.resolve(mode === 'local');
  const col = () => db.collection('requests');

  // ห่อ watcher ให้ยกเลิกได้แม้ยังเชื่อมต่อไม่เสร็จ
  function lazyWatch(start) {
    let unsub = null, dead = false;
    ready.then(ok => { if (ok && !dead) unsub = start(); });
    return () => { dead = true; if (unsub) unsub(); };
  }

  return {
    mode, ready,
    get uid() { return uid; },

    async create(req) {
      if (!(await ready)) throw new Error('offline');
      const doc = { ...req, ownerUid: uid, status: 1, takenBy: null, takenAt: null, updatedAt: Date.now() };
      if (mode === 'local') { const all = busRead(); all[req.id] = doc; busWrite(all); return; }
      await col().doc(req.id).set(doc);
    },

    // คำร้องที่ยังเปิดอยู่ (รอรับ/กำลังดำเนินการ)
    watchOpen(cb, onError) {
      if (mode === 'local') return lazyWatch(() => busWatch(all => cb(Object.values(all).filter(d => d.status === 1 || d.status === 2))));
      return lazyWatch(() => col().where('status', 'in', [1, 2]).onSnapshot(s => cb(s.docs.map(d => d.data())), e => { console.error(e); onError && onError(e); }));
    },

    watchOne(id, cb) {
      if (mode === 'local') return lazyWatch(() => busWatch(all => all[id] && cb(all[id])));
      return lazyWatch(() => col().doc(id).onSnapshot(d => d.exists && cb(d.data()), e => console.error(e)));
    },

    // รับภารกิจ: กันอาสาสองคนรับคำร้องเดียวกัน
    async accept(id) {
      if (!(await ready)) throw new Error('offline');
      const patch = { status: 2, takenBy: uid, takenAt: Date.now(), updatedAt: Date.now() };
      if (mode === 'local') {
        const all = busRead(); const d = all[id];
        if (!d || d.status !== 1) throw new Error('taken');
        all[id] = { ...d, ...patch }; busWrite(all); return;
      }
      const ref = col().doc(id);
      await db.runTransaction(async tx => {
        const s = await tx.get(ref);
        if (!s.exists || s.data().status !== 1) throw new Error('taken');
        tx.update(ref, patch);
      });
    },

    async setStatus(id, status) {
      if (!(await ready)) throw new Error('offline');
      if (mode === 'local') { const all = busRead(); if (all[id]) { all[id] = { ...all[id], status, updatedAt: Date.now() }; busWrite(all); } return; }
      await col().doc(id).update({ status, updatedAt: Date.now() });
    },
  };
})();
