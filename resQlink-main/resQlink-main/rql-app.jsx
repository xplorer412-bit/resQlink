// resQlink app shell + router (responsive web)

const SCREENS = {
  splash: SplashScreen, onboard: OnboardScreen, login: LoginScreen, role: RoleScreen,
  notif: NotifScreen, profile: ProfileScreen,
  feed: FeedScreen, 'feed-item': FeedDetailScreen, guides: GuideScreen, guide: GuideDetailScreen,
  // victim
  'victim:home': VictimHome, sos: SOSScreen, track: TrackScreen,
  // volunteer
  'volunteer:home': VolunteerHome, map: MapScreen, tasks: TasksScreen, task: TaskDetailScreen, mission: MissionScreen, history: HistoryScreen,
  // donor
  'donor:home': DonorHome, center: DonationCenter, donate: DonateFlow, dtrack: DonateTrackScreen, report: ReportScreen,
};

const PRE_AUTH = ['splash', 'onboard', 'login', 'role'];
// หน้าที่เป็นขั้นตอน (ซ่อนแถบเมนูล่างบนมือถือ)
const FLOW = ['sos', 'donate', 'task', 'mission', 'notif', 'feed-item', 'guide'];

const JUMP = {
  common: [['splash', '1. Splash'], ['onboard', '2. Onboarding'], ['login', '3. เข้าสู่ระบบ'], ['role', '4. เลือกประเภทผู้ใช้']],
  shared: [['feed', 'ฟีดข่าว'], ['guides', 'คู่มือรับมือภัย'], ['guide', 'คู่มือ: แผ่นดินไหว', { h: 'quake' }], ['notif', 'แจ้งเตือน'], ['profile', 'โปรไฟล์']],
  victim: [['home', 'หน้าหลัก'], ['sos', 'แจ้ง SOS'], ['track', 'ติดตามสถานะ']],
  volunteer: [['home', 'หน้าหลัก'], ['map', 'แผนที่'], ['tasks', 'รายการภารกิจ'], ['task', 'รายละเอียดคำร้อง', { id: 'FC-2418' }], ['history', 'ประวัติภารกิจ']],
  donor: [['home', 'หน้าหลัก'], ['center', 'ศูนย์รวมการบริจาค'], ['donate', 'ขั้นตอนบริจาค'], ['dtrack', 'ติดตามการบริจาค'], ['report', 'รายงานสรุป']],
};

// โหมดทดสอบ ?sync=local&dev=X ใช้ที่เก็บข้อมูลแยกต่อ "เครื่อง"
const LS_KEY = 'resqlink-state-v2' + (RQL_SYNC.mode === 'local' && new URLSearchParams(location.search).get('dev') ? '-' + new URLSearchParams(location.search).get('dev') : '');
function loadState() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { return {}; } }
function saveState(s) { try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {} }

// ฟีดข่าว: จุดเดียวสำหรับต่อ API จริงภายหลัง
const FEED_T0 = Date.now();
function loadFeed() { return RQL_DATA.feed.map(n => ({ ...n, at: FEED_T0 - n.mins * 60000 })); }

// แปลงคำร้อง SOS ของผู้ประสบภัยให้อยู่ในรูปแบบเดียวกับคำร้องที่อาสาเห็น
const VULNERABLE = ['ผู้สูงอายุ', 'เด็กเล็ก', 'ผู้บาดเจ็บ', 'ผู้ป่วยติดเตียง', 'หญิงตั้งครรภ์', 'ผู้พิการ', 'ติดค้างในอาคาร'];
function requestToTask(q) {
  const critical = q.needs.some(n => ['rescue', 'evac', 'med', 'fire'].includes(n)) || q.flags.some(f => VULNERABLE.includes(f)) || q.people >= 5;
  const needText = q.needs.map(n => (RQL_DATA.NEEDS[n] || RQL_DATA.NEEDS.other).short).join(', ');
  return {
    id: q.id, hazard: q.hazard || 'other', isMine: true, remote: !!q.remote,
    status: q.status, takenBy: q.takenBy || null, ownerUid: q.ownerUid || null,
    name: q.name || 'ผู้ประสบภัย', area: q.area || 'ต.บางหลวง อ.บางบาล จ.พระนครศรีอยุธยา',
    needs: q.needs && q.needs.length ? q.needs : ['rescue'], people: q.people || 1, flags: q.flags || [],
    urgency: critical ? 'high' : 'med', dist: q.dist || 0.8, x: q.x || 47, y: q.y || 52,
    mins: Math.max(0, Math.round((Date.now() - (q.at || Date.now())) / 60000)),
    note: 'แจ้งผ่านปุ่ม SOS · ต้องการ ' + needText + (q.photo ? ' · แนบรูป 1 รูป' : ''),
    phone: q.phone || '081-234-5678', sev: 'แจ้ง SOS ผ่านแอป',
  };
}
const newRequestId = () => 'FC-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();

// ปุ่มเดโมลากไปวางตรงไหนก็ได้ (จำตำแหน่งไว้ในเครื่อง) · แตะเฉย ๆ = เปิดเมนู
const FAB_KEY = 'resqlink-demo-fab';
const FAB_EDGE = 8;
function clampFab(p, el) {
  const w = el ? el.offsetWidth : 88, h = el ? el.offsetHeight : 40;
  return {
    x: Math.min(Math.max(FAB_EDGE, p.x), window.innerWidth - w - FAB_EDGE),
    y: Math.min(Math.max(FAB_EDGE, p.y), window.innerHeight - h - FAB_EDGE),
  };
}
function useDraggableFab() {
  const ref = useRef();
  const drag = useRef(null);
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [pos, setPos] = useState(() => { try { return JSON.parse(localStorage.getItem(FAB_KEY)) || null; } catch (e) { return null; } });
  // ให้ปุ่มอยู่ในจอเสมอเมื่อหมุนจอหรือเปลี่ยนขนาดหน้าต่าง
  useEffect(() => {
    const fit = () => setPos(p => p && clampFab(p, ref.current));
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    const ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (ro) ro.observe(document.documentElement);
    return () => { window.removeEventListener('resize', fit); window.removeEventListener('orientationchange', fit); if (ro) ro.disconnect(); };
  }, []);
  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const r = ref.current.getBoundingClientRect();
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top };
    moved.current = false;
    // จับ pointer ตั้งแต่กดลง เพื่อให้ปัดเร็ว ๆ แล้วนิ้วหลุดออกนอกปุ่มก็ยังลากต่อได้
    try { ref.current.setPointerCapture(e.pointerId); } catch (err) {}
  };
  const onPointerMove = (e) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    if (!moved.current) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return; // กันนิ้วสั่นตอนแตะ
      moved.current = true; setDragging(true);
    }
    setPos(clampFab({ x: e.clientX - d.ox, y: e.clientY - d.oy }, ref.current));
  };
  const onPointerEnd = (e) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    drag.current = null; setDragging(false);
    if (moved.current) setPos(p => { try { localStorage.setItem(FAB_KEY, JSON.stringify(p)); } catch (err) {} return p; });
  };
  // หลังลากเสร็จ เบราว์เซอร์ยังส่ง click มา ให้ข้ามครั้งนั้น
  const wasDrag = () => { const m = moved.current; moved.current = false; return m; };
  const style = pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined;
  return { ref, style, dragging, wasDrag, handlers: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd } };
}

function DemoMenu({ screen, role, jump, setRole }) {
  const [open, setOpen] = useState(false);
  const fab = useDraggableFab();
  const go = (s, p) => { jump(s, p); setOpen(false); };
  return (
    <>
      <button ref={fab.ref} className={'demo-fab no-print' + (fab.dragging ? ' dragging' : '')} style={fab.style} {...fab.handlers}
        onClick={() => { if (!fab.wasDrag()) setOpen(true); }} aria-label="เมนูเดโม (ลากเพื่อย้ายตำแหน่ง)"><Icon name="LayoutGrid" size={16} /> เดโม</button>
      {open && <>
        <div className="demo-back" onClick={() => setOpen(false)} />
        <aside className="demo-drawer" aria-label="เมนูเดโม">
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row" style={{ gap: 10, color: 'var(--navy)', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 20 }}><Logo size={34} /><span>res<span style={{ color: 'var(--orange-dk)' }}>Q</span>link</span></div>
            <button className="iconbtn ghost" onClick={() => setOpen(false)} aria-label="ปิด"><Icon name="X" size={22} /></button>
          </div>
          <p style={{ marginTop: 6, lineHeight: 1.5 }}>ต้นแบบเว็บช่วยเหลือผู้ประสบภัยพิบัติทุกประเภท · ใช้ได้ทุกขนาดหน้าจอ</p>
          <h4>เริ่มต้น</h4>
          <div className="sp-list">{JUMP.common.map(([s, l]) => <button key={s} className={screen === s ? 'on' : ''} onClick={() => go(s)}>{l}</button>)}</div>
          <h4>มุมมองผู้ใช้</h4>
          <div className="sp-roles">
            {[['victim', 'ผู้ประสบภัย'], ['volunteer', 'อาสา'], ['donor', 'ผู้บริจาค']].map(([r, l]) => <button key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{l}</button>)}
          </div>
          <div className="sp-list" style={{ marginTop: 8 }}>{[...JUMP[role], ...JUMP.shared].map(([s, l, p]) => <button key={s + l} className={screen === s ? 'on' : ''} onClick={() => go(s, p)}>{l}</button>)}</div>
          <button style={{ marginTop: 18, fontSize: 13, color: 'var(--ink-3)', textDecoration: 'underline' }} onClick={() => { try { localStorage.removeItem(LS_KEY); } catch (e) {} location.reload(); }}>รีเซ็ตข้อมูลตัวอย่าง</button>
        </aside>
      </>}
    </>
  );
}

function App() {
  const saved = useMemo(loadState, []);
  const [screen, setScreen] = useState(saved.screen || 'splash');
  const [params, setParams] = useState(saved.params || {});
  const [stack, setStack] = useState([]);
  const [role, setRoleS] = useState(saved.role || 'victim');
  const [myRequest, setMyRequest] = useState(saved.myRequest || null);
  const [mission, setMission] = useState(saved.mission || null);
  const [taken, setTaken] = useState(saved.taken || []);
  const [extraHistory, setExtraHistory] = useState(saved.extraHistory || []);
  const [donations, setDonations] = useState(saved.donations || RQL_DATA.donations);
  const [online, setOnline] = useState(true);
  const [largeText, setLargeText] = useState(!!saved.largeText);
  const [readNotifs, setReadNotifs] = useState(false);
  const [followHazards, setFollowHazards] = useState(saved.followHazards || ['flood', 'haze', 'landslide']);
  const [followAreas, setFollowAreas] = useState(saved.followAreas || []);
  const [savedFeed, setSavedFeed] = useState(saved.savedFeed || []);
  const [kitChecked, setKitChecked] = useState(saved.kitChecked || {});
  // ของที่ผู้บริจาคเครื่องนี้ส่งให้แต่ละพื้นที่ { areaId: { สิ่งของ: จำนวน } } ใช้ลดตัวเลข "ขาดอีก"
  const [pledges, setPledges] = useState(saved.pledges || {});
  const [feed, setFeed] = useState(loadFeed);
  const [seenFeedAt, setSeenFeedAt] = useState(Date.now());
  const [toastMsg, setToastMsg] = useState(null);
  const toastT = useRef();
  const qi = useRef(0);

  // ---------- ซิงก์คำร้องข้ามเครื่อง ----------
  const [remote, setRemote] = useState([]);
  const [sync, setSync] = useState(RQL_SYNC.mode ? 'connecting' : 'off');
  const profileName = useMemo(() => '#' + RQL_SYNC.uid.replace(/^dev-/, '').slice(-4).toUpperCase(), [sync]);
  useEffect(() => {
    if (!RQL_SYNC.mode) return;
    RQL_SYNC.ready.then(ok => setSync(ok ? 'on' : 'error'));
    return RQL_SYNC.watchOpen(setRemote, () => setSync('error'));
  }, []);
  // ผู้ประสบภัย: ติดตามสถานะคำร้องของตัวเองจากฐานข้อมูลกลาง
  const myId = myRequest && myRequest.remote ? myRequest.id : null;
  useEffect(() => {
    if (!myId) return;
    return RQL_SYNC.watchOne(myId, d => {
      setMyRequest(q => {
        if (!q || q.id !== d.id) return q;
        if (d.status === -1) return null;
        return d.status !== q.status ? { ...q, status: d.status } : q;
      });
    });
  }, [myId]);
  // แจ้งอาสาเมื่อมีคำร้อง SOS ใหม่จากเครื่องอื่น
  const seenRemote = useRef(null);
  useEffect(() => {
    const ids = remote.filter(d => d.status === 1).map(d => d.id);
    if (seenRemote.current && (role === 'volunteer' || role === 'donor')) {
      const fresh = remote.find(d => d.status === 1 && !seenRemote.current.includes(d.id) && d.ownerUid !== RQL_SYNC.uid);
      if (fresh) toast('SOS ใหม่: ' + RQL_DATA.HAZARDS[fresh.hazard || 'other'].short + ' · ' + fresh.people + ' คน');
    }
    seenRemote.current = ids;
  }, [remote]);

  useEffect(() => {
    if (screen === 'splash') return;
    saveState({ screen: screen === 'mission' && !mission ? 'home' : screen, params, role, myRequest, mission, taken, extraHistory, donations, largeText, followHazards, followAreas, savedFeed, kitChecked, pledges });
  }, [screen, params, role, myRequest, mission, taken, extraHistory, donations, largeText, followHazards, followAreas, savedFeed, kitChecked, pledges]);

  const toast = (m) => { setToastMsg(m); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToastMsg(null), 2600); };

  // ข่าวเข้ามาแบบสด (จำลองทุก ~25 วินาที)
  const followRef = useRef(followHazards); followRef.current = followHazards;
  const screenRef = useRef(screen); screenRef.current = screen;
  useEffect(() => {
    const t = setInterval(() => {
      if (PRE_AUTH.includes(screenRef.current)) return;
      const q = RQL_DATA.feedQueue[qi.current];
      if (!q) return;
      qi.current += 1;
      const item = { ...q, id: q.id + '-' + Date.now(), at: Date.now() };
      setFeed(f => [item, ...f]);
      if (item.level === 'red' && followRef.current.includes(item.hazard)) toast('เตือนภัยด่วน: ' + item.title);
    }, 25000);
    return () => clearInterval(t);
  }, []);

  // navId เพิ่มทุกครั้งที่นำทาง เพื่อให้หน้าเดิมเริ่มใหม่เมื่อกดเข้าซ้ำ (เช่น กด SOS ขณะอยู่ในขั้นตอน SOS)
  const [navId, setNavId] = useState(0);
  const go = (s, p = {}) => { setStack(st => [...st, { screen, params }]); setScreen(s); setParams(p); setNavId(n => n + 1); };
  const tab = (s) => { setStack([]); setScreen(s); setParams({}); setNavId(n => n + 1); };
  const reset = (s) => { setStack([]); setScreen(s); setParams({}); setNavId(n => n + 1); };
  const back = () => {
    if (stack.length) { const prev = stack[stack.length - 1]; setStack(stack.slice(0, -1)); setScreen(prev.screen); setParams(prev.params); }
    else tab('home');
  };
  const toggleIn = (set) => (v) => set(a => a.includes(v) ? a.filter(x => x !== v) : [...a, v]);

  const newFeed = feed.filter(n => n.at > seenFeedAt).length;

  // คำร้องจากผู้ประสบภัย (SOS) → แปลงเป็นคำร้องในระบบของอาสา
  // ถ้าเปิดซิงก์: คำร้องมาจากฐานข้อมูลกลาง (ทุกเครื่อง) · ถ้าไม่: เฉพาะคำร้องของเครื่องนี้
  const myUid = RQL_SYNC.uid;
  const remoteTasks = remote
    .filter(d => d.status === 1 || (d.status === 2 && d.takenBy === myUid))
    .sort((a, b) => (b.at || 0) - (a.at || 0))
    .map(d => requestToTask({ ...d, remote: true }));
  const myTask = myRequest && myRequest.status >= 1 && myRequest.status < 3 && !remoteTasks.some(r => r.id === myRequest.id) && !(sync === 'on' && myRequest.remote) ? requestToTask(myRequest) : null;
  const sosTasks = myTask ? [myTask, ...remoteTasks] : remoteTasks;
  // ผู้บริจาคเห็นคำร้อง SOS ทั้งที่รออาสาและที่อาสากำลังไป (ยังต้องการของอยู่)
  const liveSOS = [
    ...(myTask ? [myTask] : []),
    ...remote.filter(d => (d.status === 1 || d.status === 2) && !(myTask && d.id === myTask.id))
      .sort((a, b) => (b.at || 0) - (a.at || 0)).map(d => requestToTask({ ...d, remote: true })),
  ];
  const allRequests = [...sosTasks, ...RQL_DATA.requests];
  const findRequest = (id) => allRequests.find(r => r.id === id) || (mission && mission.snap && mission.snap.id === id ? mission.snap : null);

  const fc = {
    screen, params, role, go, tab, reset, back, toast,
    setRole: (r) => { setRoleS(r); setReadNotifs(false); reset('home'); },
    myRequest, mission, extraHistory, donations, online, setOnline, largeText, setLargeText, readNotifs,
    markRead: () => setReadNotifs(true),
    openRequests: allRequests.filter(r => !taken.includes(r.id)),
    newSOS: sosTasks.filter(r => !taken.includes(r.id)).length,
    liveSOS, pledges,
    findRequest, sync, syncMode: RQL_SYNC.mode,
    // feed
    feed, newFeed, seenFeedAt, markFeedSeen: () => setSeenFeedAt(Date.now()),
    followHazards, toggleFollowHazard: toggleIn(setFollowHazards),
    followAreas, toggleFollowArea: toggleIn(setFollowAreas),
    savedFeed, toggleSaved: toggleIn(setSavedFeed),
    kitChecked, toggleKit: (h, i) => setKitChecked(k => { const cur = k[h] || []; return { ...k, [h]: cur.includes(i) ? cur.filter(x => x !== i) : [...cur, i] }; }),
    share: async (title, text) => {
      const url = location.href.split('#')[0];
      try {
        if (navigator.share) { await navigator.share({ title, text, url }); return; }
        await navigator.clipboard.writeText(title + '\n' + text + '\n' + url);
        toast('คัดลอกข้อความสำหรับแชร์แล้ว');
      } catch (e) { if (e && e.name !== 'AbortError') toast('แชร์ไม่สำเร็จ ลองคัดลอกข้อความแทน'); }
    },
    // victim
    submitRequest: ({ hazard, needs, people, flags, photo }) => {
      const req = {
        id: newRequestId(), hazard, needs, people, flags, photo: !!photo, at: Date.now(),
        name: 'ผู้ประสบภัย ' + profileName, phone: '081-234-5678', area: 'ต.บางหลวง อ.บางบาล จ.พระนครศรีอยุธยา',
        x: 30 + Math.round(Math.random() * 40), y: 30 + Math.round(Math.random() * 40), dist: +(0.3 + Math.random() * 2).toFixed(1),
      };
      const remoteOn = sync === 'on';
      setMyRequest({ ...req, status: 1, remote: remoteOn });
      reset('track');
      if (remoteOn) {
        RQL_SYNC.create(req)
          .then(() => toast('ส่งคำร้องแล้ว อาสาสมัครทุกเครื่องเห็นคำร้องของคุณ'))
          .catch(e => { console.error(e); setMyRequest(q => q && q.id === req.id ? { ...q, remote: false } : q); toast('ส่งขึ้นระบบออนไลน์ไม่สำเร็จ โปรดโทร 1784 ด่วน'); });
      } else toast('ส่งคำร้องแล้ว กำลังหาอาสาสมัครใกล้คุณ');
    },
    advanceRequest: () => setMyRequest(r => ({ ...r, status: Math.min(3, r.status + 1) })),
    confirmHelped: () => {
      if (myRequest && myRequest.remote) RQL_SYNC.setStatus(myRequest.id, 3).catch(e => console.error(e));
      toast('ขอบคุณที่ยืนยัน ขอให้ปลอดภัย');
    },
    cancelRequest: () => {
      // ถ้าอาสารับเรื่องอยู่ ให้ยกเลิกภารกิจนั้นด้วย
      if (myRequest && mission && mission.id === myRequest.id && mission.step < 3) setMission(null);
      if (myRequest && myRequest.remote) RQL_SYNC.setStatus(myRequest.id, -1).catch(e => console.error(e));
      setMyRequest(null); toast('ยกเลิกคำร้องแล้ว ดีใจที่คุณปลอดภัย'); tab('home');
    },
    // volunteer
    acceptTask: async (id) => {
      if (mission && mission.step < 3 && mission.id !== id) { toast('ทำภารกิจปัจจุบันให้เสร็จก่อนนะครับ'); return; }
      const r = findRequest(id);
      if (r && r.remote) {
        try { await RQL_SYNC.accept(id); }
        catch (e) { toast(e.message === 'taken' ? 'มีอาสาคนอื่นรับคำร้องนี้ไปแล้ว' : 'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง'); return; }
      }
      // เก็บสำเนาคำร้องไว้กับภารกิจ เผื่อผู้ประสบภัยปิดคำร้องระหว่างทาง
      setMission({ id, step: 0, snap: r && r.isMine ? r : undefined }); setTaken(t => t.includes(id) ? t : [...t, id]);
      if (myRequest && myRequest.id === id) setMyRequest(q => ({ ...q, status: Math.max(q.status, 2) }));
      setStack([]); setScreen('mission'); setParams({}); setNavId(n => n + 1);
      toast('รับภารกิจแล้ว แจ้งผู้ประสบภัยเรียบร้อย');
    },
    advanceMission: () => setMission(m => {
      const step = m.step + 1;
      if (step === 3) {
        const r = findRequest(m.id);
        if (r && r.remote) RQL_SYNC.setStatus(m.id, 3).catch(e => console.error(e));
        if (myRequest && myRequest.id === m.id) setMyRequest(q => q && ({ ...q, status: 3 }));
        setExtraHistory(h => [{ id: r.id, hazard: r.hazard, name: r.name, area: r.area.split(' ')[1] || r.area, needs: r.needs, people: r.people, date: 'วันนี้', result: 'ช่วยเหลือสำเร็จ' }, ...h]);
      }
      return { ...m, step };
    }),
    clearMission: () => setMission(null),
    // donor
    addDonation: (d) => {
      const nd = { ...d, id: 'DN-0' + (940 + donations.length), date: 'วันนี้', status: 0, result: '' };
      setDonations([nd, ...donations]);
      if (d.areaId && d.given) setPledges(p => { const cur = { ...(p[d.areaId] || {}) }; Object.entries(d.given).forEach(([k, n]) => { cur[k] = (cur[k] || 0) + n; }); return { ...p, [d.areaId]: cur }; });
      reset('dtrack');
      toast('ขอบคุณสำหรับการบริจาค ติดตามสถานะได้ที่นี่');
    },
    advanceDonation: (id) => setDonations(ds => ds.map(d => d.id === id ? { ...d, status: Math.min(3, d.status + 1), result: d.status + 1 === 3 ? 'ส่งมอบให้ผู้ประสบภัย 12 ครัวเรือน' : d.result } : d)),
  };

  const key = SCREENS[role + ':' + screen] ? role + ':' + screen : screen;
  let Comp = SCREENS[key] || SCREENS[role + ':home'];
  if (screen === 'mission' && !mission) Comp = SCREENS[role + ':home'];
  if (screen === 'task' && !findRequest(params.id)) Comp = TasksScreen;
  if (screen === 'feed-item' && !feed.find(n => n.id === params.id)) Comp = FeedScreen;
  if (screen === 'guide' && !RQL_GUIDES[params.h]) Comp = GuideScreen;
  const bare = PRE_AUTH.includes(screen);

  const jump = (s, p) => {
    if (PRE_AUTH.includes(s)) return reset(s);
    if (FLOW.includes(s)) { setStack([{ screen: 'home', params: {} }]); setScreen(s); setParams(p || {}); setNavId(n => n + 1); return; }
    tab(s);
  };

  return (
    <RQLContext.Provider value={fc}>
      <div className={'app' + (bare ? ' bare' : '') + (FLOW.includes(screen) ? ' flow' : '') + (largeText ? ' large-text' : '')}>
        {!bare && <AppNav />}
        <main className="main" data-screen-label={key}>
          <Comp key={key + JSON.stringify(params) + ':' + navId} />
        </main>
        <DemoMenu screen={screen} role={role} jump={jump} setRole={fc.setRole} />
        {toastMsg && <div className="toast" role="status"><Icon name="CircleCheck" size={20} color="var(--ok-on-dark)" />{toastMsg}</div>}
      </div>
    </RQLContext.Provider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
