// Volunteer screens: Home, Map, Tasks, Task Detail, Mission, History

const MISSION_STEPS = [
  { icon: 'Hand', label: 'รับงานแล้ว', desc: 'แจ้งผู้ประสบภัยแล้ว' },
  { icon: 'Navigation', label: 'กำลังเดินทาง', desc: 'ผู้ประสบภัยเห็นว่าคุณกำลังมา' },
  { icon: 'MapPinCheck', label: 'ถึงจุดหมาย', desc: 'เริ่มช่วยเหลือ' },
  { icon: 'HeartHandshake', label: 'ช่วยเหลือสำเร็จ', desc: 'รายงานผลแล้ว' },
];
const travelIcon = (h) => h === 'flood' ? 'Ship' : h === 'tsunami' ? 'Ship' : 'CarFront';
const needTitle = (r, long) => r.needs.map(n => FC_DATA.NEEDS[n][long ? 'label' : 'short']).join(' + ');
// ภัยที่มีคำร้องอยู่จริง (ใช้ทำตัวกรอง)
const hazardsOf = (list) => FC_DATA.HAZARD_KEYS.filter(k => list.some(r => r.hazard === k));

function TaskCard({ r, onClick }) {
  return (
    <button className="card" style={{ width: '100%', textAlign: 'left', display: 'block', ...(r.isMine ? { border: '2.5px solid var(--red)', background: '#FFF8F7' } : {}) }} onClick={onClick}>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <span className="row" style={{ gap: 6, flexWrap: 'wrap' }}><UrgencyChip u={r.urgency} /><HazardChip type={r.hazard} />{r.isMine && <span className="chip chip-navy"><Icon name="Siren" size={14} />SOS ใหม่</span>}</span>
        <span className="muted" style={{ fontSize: 14 }}>{r.mins < 1 ? 'เมื่อสักครู่' : r.mins + ' นาทีที่แล้ว'}</span>
      </div>
      <div className="row" style={{ marginTop: 12, gap: 12, alignItems: 'flex-start' }}>
        <NeedIcon type={r.needs[0]} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h4 style={{ fontSize: 17, lineHeight: 1.3 }}>{needTitle(r)} · {r.people} คน</h4>
          <p style={{ fontSize: 15, color: 'var(--ink-2)', marginTop: 2 }}>{r.area}</p>
        </div>
      </div>
      <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
        <span className="chip chip-gray"><Icon name="Gauge" size={14} />{r.sev}</span>
        {r.flags.map(f => <span key={f} className="chip chip-gray">{f}</span>)}
      </div>
      <div className="row" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line)', justifyContent: 'space-between' }}>
        <span className="row" style={{ gap: 6, fontWeight: 600, color: 'var(--navy)' }}><Icon name="Navigation" size={18} /> ห่าง {r.dist} กม.</span>
        <span className="row" style={{ gap: 4, color: '#2B86B5', fontWeight: 600, fontFamily: 'var(--f-head)' }}>ดูรายละเอียด <Icon name="ChevronRight" size={18} /></span>
      </div>
    </button>
  );
}

function ActiveMissionBanner() {
  const fc = useFC();
  const m = fc.mission;
  if (!m || m.step >= 3) return null;
  const r = fc.findRequest(m.id);
  return (
    <button onClick={() => fc.go('mission')} style={{ width: '100%', textAlign: 'left', background: 'var(--orange)', color: '#fff', borderRadius: 18, padding: 14, display: 'flex', gap: 12, alignItems: 'center', boxShadow: '0 6px 16px rgba(255,159,67,.35)', marginBottom: 12 }}>
      <span style={{ width: 46, height: 46, borderRadius: 14, background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={MISSION_STEPS[m.step].icon} size={24} /></span>
      <span style={{ flex: 1 }}>
        <span style={{ fontSize: 14, opacity: .9, display: 'block' }}>ภารกิจที่กำลังทำ · {MISSION_STEPS[m.step].label}</span>
        <b style={{ fontFamily: 'var(--f-head)', fontSize: 17 }}>{r.name}</b>
      </span>
      <Icon name="ChevronRight" size={24} />
    </button>
  );
}

function Pin({ r, sel, onClick, small }) {
  const c = URGENCY[r.urgency].color;
  const h = FC_DATA.HAZARDS[r.hazard];
  return (
    <button className={'pin' + (sel ? ' sel' : '')} style={{ left: r.x + '%', top: r.y + '%', zIndex: sel ? 5 : 1 }} onClick={onClick} aria-label={h.short + ' · ' + r.name}>
      {r.isMine && <span className="chip chip-red" style={{ height: 22, fontSize: 11.5, marginBottom: 4, boxShadow: 'var(--shadow)', border: '2px solid #fff' }}>SOS ใหม่</span>}
      <span className="pb" style={{ background: c, width: small ? 30 : undefined, height: small ? 30 : undefined }}><Icon name={h.icon} size={sel ? 22 : small ? 14 : 18} color="#fff" /></span>
    </button>
  );
}

function VolunteerHome() {
  const fc = useFC();
  const open = fc.openRequests;
  const fresh = open.filter(r => r.isMine);
  const urgent = open.filter(r => r.urgency === 'high' && !r.isMine);
  return (
    <div className="screen">
      <AppHeader title="สวัสดี อาสาธนา" sub={<span className="row" style={{ gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: fc.online ? 'var(--green)' : 'var(--ink-3)' }} />{fc.online ? 'พร้อมรับงาน' : 'พักอยู่'} · <SyncBadge /></span>} right={<BellButton />} />
      <div className="scroll pad">
        <ActiveMissionBanner />
        {fresh.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div className="sec-h" style={{ marginTop: 4 }}><h3 className="row" style={{ gap: 8 }}><span className="live"><i />ใหม่</span>คำร้อง SOS ที่เพิ่งเข้ามา</h3></div>
            <div className="grid-auto">{fresh.map(r => <TaskCard key={r.id} r={r} onClick={() => fc.go('task', { id: r.id })} />)}</div>
          </div>
        )}
        <div className="two-col wide-l">
          <div className="sticky-col">
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 18 }}>สถานะของฉัน</h3>
                <p className="muted" style={{ fontSize: 15 }}>{fc.online ? 'คุณจะได้รับแจ้งคำร้องใกล้ตัวทุกประเภทภัย' : 'เปิดเพื่อเริ่มรับงาน'}</p>
              </div>
              <button className={'switch' + (fc.online ? ' on' : '')} style={{ transform: 'scale(1.15)' }} onClick={() => fc.setOnline(!fc.online)} role="switch" aria-checked={fc.online} aria-label="สลับสถานะ" />
            </div>
            <div className="stat-grid" style={{ marginTop: 12 }}>
              {[[open.length, 'คำร้องรอ', 'var(--navy)'], [urgent.length, 'ด่วนมาก', 'var(--red)'], [hazardsOf(open).length, 'ประเภทภัย', 'var(--orange-dk)'], [24 + fc.extraHistory.length, 'ทำแล้ว', 'var(--green)']].map(([n, l, c], i) => (
                <div key={i} className="card" style={{ padding: '12px 10px', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--f-head)', fontWeight: 700, fontSize: 28, color: c }}>{n}</div>
                  <div className="muted" style={{ fontSize: 14 }}>{l}</div>
                </div>
              ))}
            </div>
            <button className="card" onClick={() => fc.tab('map')} style={{ width: '100%', marginTop: 12, padding: 0, overflow: 'hidden', textAlign: 'left' }}>
              <div className="map" style={{ height: 'clamp(150px, 26vw, 260px)' }}>
                <MapZones items={open} />
                {open.map(r => <span key={r.id} style={{ position: 'absolute', left: r.x + '%', top: r.y + '%', width: 16, height: 16, borderRadius: '50%', background: URGENCY[r.urgency].color, border: '3px solid #fff', transform: 'translate(-50%,-50%)' }} />)}
                <div className="me-dot" style={{ left: '46%', top: '44%' }} />
              </div>
              <div className="row" style={{ padding: '12px 16px', justifyContent: 'space-between' }}>
                <b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>ดูแผนที่จุดขอความช่วยเหลือ</b>
                <Icon name="ChevronRight" size={22} color="var(--ink-3)" />
              </div>
            </button>
          </div>
          <div>
            <div className="sec-h"><h3>ด่วนมาก ใกล้คุณ</h3><button onClick={() => fc.tab('tasks')}>ดูทั้งหมด</button></div>
            <div className="stack">
              {urgent.slice(0, 3).map(r => <TaskCard key={r.id} r={r} onClick={() => fc.go('task', { id: r.id })} />)}
            </div>
            <div className="sec-h"><h3>ข่าวสำหรับอาสา</h3><button onClick={() => fc.tab('feed')}>ดูฟีดข่าว</button></div>
            <FeedMini limit={2} />
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

function MapScreen() {
  const fc = useFC();
  const [hz, setHz] = useState('all');
  const [sel, setSel] = useState(null);
  const [q, setQ] = useState('');
  const list = fc.openRequests.filter(r => (hz === 'all' || r.hazard === hz) && (!q || (r.area + r.name).includes(q))).sort((a, b) => (b.isMine ? 1 : 0) - (a.isMine ? 1 : 0));
  const s = sel && list.find(r => r.id === sel);
  const SelCard = ({ s }) => (
    <div className="card fade-in" key={s.id}>
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="row" style={{ gap: 6 }}><UrgencyChip u={s.urgency} /><HazardChip type={s.hazard} /></span><span className="muted" style={{ fontSize: 14 }}>ห่าง {s.dist} กม.</span></div>
      <div className="row" style={{ marginTop: 10, gap: 12 }}>
        <NeedIcon type={s.needs[0]} />
        <div style={{ flex: 1 }}><h4 style={{ fontSize: 17 }}>{needTitle(s)} · {s.people} คน</h4><p className="muted" style={{ fontSize: 15 }}>{s.area}</p></div>
      </div>
      <div className="row" style={{ marginTop: 12, gap: 10 }}>
        <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => fc.go('task', { id: s.id })}>รายละเอียด</button>
        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => fc.acceptTask(s.id)}>รับภารกิจ</button>
      </div>
    </div>
  );
  const Legend = () => (
    <span className="row" style={{ gap: 10, fontSize: 13 }}>
      {[['var(--red)', 'ด่วนมาก'], ['var(--orange)', 'ด่วน'], ['var(--sky)', 'ปกติ']].map(([c, l]) => <span key={l} className="row" style={{ gap: 4 }}><i style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />{l}</span>)}
    </span>
  );
  return (
    <div className="screen" style={{ '--maxw': '100%' }}>
      <div className="map-layout">
        <div className="map-stage" style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <div className="map" style={{ position: 'absolute', inset: 0 }} onClick={() => setSel(null)}>
            <MapZones items={list} scale={1.3} />
            <div className="me-dot" style={{ left: '46%', top: '46%' }} />
            {list.map(r => <Pin key={r.id} r={r} sel={sel === r.id} onClick={(e) => { e.stopPropagation(); setSel(r.id); }} />)}
          </div>
          <div style={{ position: 'relative', zIndex: 3 }}>
            <div className="apphead" style={{ paddingBottom: 8 }}>
              <div className="search" style={{ flex: 1, boxShadow: 'var(--shadow)', border: 0, maxWidth: 560 }}>
                <Icon name="Search" size={20} color="var(--ink-3)" /><input placeholder="ค้นหาตำบล / อำเภอ / จังหวัด" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาพื้นที่" />
              </div>
              <span style={{ flex: '0 1 auto' }} /><BellButton />
            </div>
            <HazardFilter value={hz} onChange={(v) => { setHz(v); setSel(null); }} options={hazardsOf(fc.openRequests)} shadow />
          </div>
          <div style={{ flex: 1 }} />
          <div className="map-bottom" style={{ position: 'relative', zIndex: 3, padding: '0 16px 12px' }}>
            {s ? <SelCard s={s} /> : (
              <div className="card row" style={{ justifyContent: 'space-between', padding: '12px 16px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 15 }}><b>{list.length} จุด</b> ต้องการความช่วยเหลือ</span>
                <Legend />
              </div>
            )}
          </div>
        </div>
        <aside className="map-side">
          <div style={{ padding: '18px 16px 10px' }}>
            <h2 style={{ fontSize: 22 }}>จุดขอความช่วยเหลือ</h2>
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 4 }}><span className="muted" style={{ fontSize: 14 }}>{list.length} จุดในแผนที่</span><Legend /></div>
          </div>
          <div className="scroll" style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {s && <SelCard s={s} />}
            {list.filter(r => r.id !== sel).map(r => (
              <button key={r.id} className="card" style={{ textAlign: 'left', padding: 12, display: 'flex', gap: 12, alignItems: 'center' }} onClick={() => setSel(r.id)}>
                <HazardIcon type={r.hazard} size={40} iconSize={20} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontFamily: 'var(--f-head)', fontSize: 15, display: 'block' }}>{needTitle(r)} · {r.people} คน</b>
                  <span className="muted" style={{ fontSize: 13.5 }}>{r.area.split(' ').slice(1).join(' ')} · {r.dist} กม.</span>
                </span>
                <i style={{ width: 10, height: 10, borderRadius: '50%', background: URGENCY[r.urgency].color, flex: 'none' }} />
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function TasksScreen() {
  const fc = useFC();
  const [hz, setHz] = useState('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('urgent');
  const ord = { high: 0, med: 1, low: 2 };
  let list = fc.openRequests.filter(r => (hz === 'all' || r.hazard === hz) && (!q || (r.area + r.name + needTitle(r)).includes(q)));
  // คำร้อง SOS ใหม่ปักไว้บนสุดเสมอ แล้วจึงเรียงตามที่เลือก
  list = [...list].sort((a, b) => (b.isMine ? 1 : 0) - (a.isMine ? 1 : 0) || (sort === 'urgent' ? ord[a.urgency] - ord[b.urgency] || a.dist - b.dist : a.dist - b.dist));
  return (
    <div className="screen">
      <AppHeader title="คำร้องขอความช่วยเหลือ" sub={<span className="row" style={{ gap: 8, flexWrap: 'wrap' }}>{list.length} รายการรอรับ · <SyncBadge /></span>} right={<BellButton />} />
      <div className="pad"><div className="search"><Icon name="Search" size={20} color="var(--ink-3)" /><input placeholder="ค้นหาพื้นที่ หรือความต้องการ เช่น ยา" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาคำร้อง" />{q && <button onClick={() => setQ('')} aria-label="ล้าง"><Icon name="X" size={20} color="var(--ink-3)" /></button>}</div></div>
      <HazardFilter value={hz} onChange={setHz} options={hazardsOf(fc.openRequests)} style={{ marginTop: 10 }} />
      <div className="row pad" style={{ margin: '8px 0 8px', justifyContent: 'space-between' }}>
        <span className="muted" style={{ fontSize: 14 }}>เรียงตาม</span>
        <div className="seg" style={{ width: 220, padding: 3 }}>
          <button className={sort === 'urgent' ? 'on' : ''} style={{ height: 36, fontSize: 14 }} onClick={() => setSort('urgent')}>ความด่วน</button>
          <button className={sort === 'near' ? 'on' : ''} style={{ height: 36, fontSize: 14 }} onClick={() => setSort('near')}>ใกล้สุด</button>
        </div>
      </div>
      <div className="scroll pad" style={{ paddingBottom: 20 }}>
        {list.length === 0 && <div className="card muted" style={{ textAlign: 'center', padding: 30 }}>ไม่พบคำร้องที่ตรงกับเงื่อนไข</div>}
        <div className="grid-auto">
          {list.map(r => <TaskCard key={r.id} r={r} onClick={() => fc.go('task', { id: r.id })} />)}
        </div>
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

function TaskDetailScreen() {
  const fc = useFC();
  const r = fc.findRequest(fc.params.id);
  const taken = fc.mission && fc.mission.id === r.id;
  const h = FC_DATA.HAZARDS[r.hazard];
  const g = FC_GUIDES[r.hazard] || FC_GUIDES.other;
  return (
    <div className="screen">
      <AppHeader title={'คำร้อง #' + r.id} sub={h.label} back />
      <div className="scroll pad">
        <div className="two-col">
          <div className="sticky-col">
            <div className="map" style={{ height: 'clamp(170px, 30vw, 300px)', borderRadius: 20 }}>
              <MapZones items={[{ ...r, x: 78, y: 30 }]} scale={1.5} />
              <svg style={{ position: 'absolute', inset: 0 }} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M 26 76 Q 46 70 55 48 T 78 30" stroke="var(--navy)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" strokeDasharray="8 7" fill="none" strokeLinecap="round" style={{ strokeWidth: 4 }} /></svg>
              <div className="me-dot" style={{ left: '26%', top: '76%' }} />
              <span className="pin sel" style={{ left: '78%', top: '30%' }}><span className="pb" style={{ background: URGENCY[r.urgency].color }}><Icon name={h.icon} size={22} color="#fff" /></span></span>
              <span className="chip" style={{ position: 'absolute', left: 10, bottom: 10, background: '#fff', color: 'var(--navy)', boxShadow: 'var(--shadow)' }}><Icon name={travelIcon(r.hazard)} size={14} /> {r.dist} กม. · ~{Math.round(r.dist * 6)} นาที</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
              <PhotoPlaceholder label="รูปจากผู้แจ้ง" style={{ aspectRatio: '4/3' }} />
              <PhotoPlaceholder label="รูปจากผู้แจ้ง" style={{ aspectRatio: '4/3' }} />
            </div>
          </div>
          <div>
            <div className="card" style={{ marginTop: 12 }}>
              <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}><span className="row" style={{ gap: 6 }}><UrgencyChip u={r.urgency} /><HazardChip type={r.hazard} full /></span><span className="chip chip-sky">{r.sev}</span></div>
              <h2 style={{ fontSize: 22, marginTop: 12 }}>{needTitle(r, true)}</h2>
              <p style={{ fontSize: 16, color: 'var(--ink-2)', marginTop: 6, lineHeight: 1.5 }}>“{r.note}”</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
                <div className="row"><Icon name="Users" size={22} color="var(--navy)" /><span style={{ fontSize: 16 }}><b>{r.people} คน</b>{r.flags.length > 0 && ' · ' + r.flags.join(', ')}</span></div>
                <div className="row"><Icon name="MapPin" size={22} color="var(--navy)" /><span style={{ fontSize: 16 }}>{r.area}</span></div>
                <div className="row"><Icon name="User" size={22} color="var(--navy)" /><span style={{ fontSize: 16 }}>{r.name} · {r.phone}</span></div>
              </div>
            </div>
            <div className="row" style={{ gap: 10, marginTop: 12 }}>
              <a className="btn btn-outline btn-sm" style={{ flex: 1 }} href={'tel:' + r.phone.replace(/-/g, '')}><Icon name="Phone" size={20} /> โทร</a>
              <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => fc.toast('เปิดเส้นทางในแอปแผนที่')}><Icon name="Route" size={20} /> เส้นทาง</button>
            </div>
            <div className="card" style={{ marginTop: 12, background: 'var(--orange-soft)', boxShadow: 'none' }}>
              <div className="row" style={{ gap: 8 }}><Icon name="ShieldAlert" size={22} color="var(--orange-dk)" /><b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>ความปลอดภัยของอาสา ({h.short})</b></div>
              <ul style={{ margin: '8px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                {g.dont.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
              <button style={{ marginTop: 8, color: '#B9600F', fontWeight: 600, fontFamily: 'var(--f-head)' }} onClick={() => fc.go('guide', { h: r.hazard, phase: 'during' })}>อ่านคู่มือ{h.short} →</button>
            </div>
          </div>
        </div>
        <div style={{ height: 20 }} />
      </div>
      <div className="bar-bottom">
        {taken ? (
          <button className="btn btn-navy" onClick={() => fc.go('mission')}>ไปที่ภารกิจของฉัน <Icon name="ArrowRight" size={22} /></button>
        ) : (
          <button className="btn btn-primary" onClick={() => fc.acceptTask(r.id)}><Icon name="Hand" size={24} /> รับภารกิจนี้</button>
        )}
      </div>
    </div>
  );
}

function MissionScreen() {
  const fc = useFC();
  const m = fc.mission;
  const [report, setReport] = useState(false);
  const [photos, setPhotos] = useState(0);
  const [helped, setHelped] = useState(null);
  if (!m) return null;
  const r = fc.findRequest(m.id);
  const nextLabel = ['เริ่มเดินทาง', 'ถึงจุดหมายแล้ว', 'ช่วยเหลือเสร็จ · รายงานผล'][m.step];
  const nextIcon = ['Navigation', 'MapPinCheck', 'CircleCheck'][m.step];

  if (m.step >= 3) return (
    <div className="screen narrow" style={{ background: '#fff', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 30 }}>
      <div style={{ width: 120, height: 120, borderRadius: '50%', background: 'var(--green-soft)', display: 'grid', placeItems: 'center' }}><Icon name="CircleCheck" size={64} color="var(--green)" /></div>
      <h1 style={{ fontSize: 28, marginTop: 24, color: 'var(--navy)' }}>ภารกิจสำเร็จ!</h1>
      <p style={{ fontSize: 18, color: 'var(--ink-2)', marginTop: 8 }}>คุณช่วยเหลือ {r.people} คน วันนี้<br />ขอบคุณที่เป็นส่วนหนึ่ง</p>
      <div className="center-col" style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button className="btn btn-primary" onClick={() => { fc.clearMission(); fc.tab('tasks'); }}>รับภารกิจต่อไป</button>
        <button className="btn btn-outline" onClick={() => { fc.clearMission(); fc.tab('history'); }}>ดูประวัติ</button>
      </div>
    </div>
  );

  return (
    <div className="screen mid">
      <AppHeader title="ภารกิจของฉัน" sub={'#' + r.id + ' · ' + FC_DATA.HAZARDS[r.hazard].label} back onBack={() => fc.tab('home')} />
      <div className="scroll pad">
        <div className="card" style={{ background: 'var(--navy)', color: '#fff' }}>
          <p style={{ fontSize: 14, opacity: .8 }}>สถานะตอนนี้</p>
          <h2 style={{ fontSize: 24 }}>{MISSION_STEPS[m.step].label}</h2>
          <div className="steps" style={{ marginTop: 12 }}>{[0, 1, 2, 3].map(i => <i key={i} style={{ background: i <= m.step ? 'var(--orange)' : 'rgba(255,255,255,.2)' }} />)}</div>
        </div>
        <div className="card" style={{ marginTop: 12 }}>
          <div className="row" style={{ gap: 12 }}>
            <HazardIcon type={r.hazard} />
            <div style={{ flex: 1 }}><h4 style={{ fontSize: 17 }}>{r.name}</h4><p className="muted" style={{ fontSize: 15 }}>{r.area}</p></div>
            <a className="iconbtn" style={{ background: 'var(--green)', boxShadow: 'none' }} href={'tel:' + r.phone.replace(/-/g, '')} aria-label="โทร"><Icon name="Phone" size={22} color="#fff" /></a>
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 12 }}>{r.needs.map(n => <span key={n} className="chip chip-red">{FC_DATA.NEEDS[n].short}</span>)}<span className="chip chip-gray">{r.people} คน</span>{r.flags.map(f => <span key={f} className="chip chip-gray">{f}</span>)}</div>
        </div>
        <div className="card" style={{ marginTop: 12 }}><Timeline steps={MISSION_STEPS} cur={m.step} /></div>
        <button className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={() => fc.toast('แจ้งศูนย์ประสานงานแล้ว จะมีทีมเสริมเข้ามา')}><Icon name="TriangleAlert" size={20} /> ขอกำลังเสริม / มีปัญหา</button>
        <div style={{ height: 20 }} />
      </div>
      <div className="bar-bottom">
        <button className={'btn ' + (m.step === 2 ? 'btn-green' : 'btn-primary')} onClick={() => m.step === 2 ? setReport(true) : fc.advanceMission()}>
          <Icon name={nextIcon} size={24} /> {nextLabel}
        </button>
      </div>

      {report && (
        <Sheet onClose={() => setReport(false)}>
          <h2 style={{ fontSize: 22 }}>รายงานผลการช่วยเหลือ</h2>
          <p className="muted" style={{ fontSize: 15, marginTop: 4 }}>ใช้เวลาไม่ถึง 30 วินาที</p>
          <label className="field-l" style={{ marginTop: 18 }}>ช่วยเหลือได้กี่คน?</label>
          <div className="row" style={{ gap: 8 }}>
            {[['all', 'ครบทุกคน'], ['some', 'บางส่วน']].map(([k, l]) => <button key={k} className={'fchip' + (helped === k ? ' on' : '')} style={{ flex: 1, justifyContent: 'center', height: 50 }} onClick={() => setHelped(k)}>{l}</button>)}
          </div>
          <label className="field-l" style={{ marginTop: 18 }}>รูปถ่ายยืนยัน</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
            {Array.from({ length: photos }).map((_, i) => <PhotoPlaceholder key={i} label={'รูป ' + (i + 1)} />)}
            {photos < 3 && <button className="photo-slot" style={{ aspectRatio: 1, minHeight: 0, flexDirection: 'column', gap: 4, fontSize: 14 }} onClick={() => setPhotos(photos + 1)}><Icon name="Camera" size={24} />เพิ่มรูป</button>}
          </div>
          <label className="field-l" style={{ marginTop: 18 }}>หมายเหตุ (ไม่บังคับ)</label>
          <textarea className="input" placeholder="เช่น ส่งตัวผู้สูงอายุไปโรงพยาบาล" />
          <button className="btn btn-green" style={{ marginTop: 18 }} disabled={!helped} onClick={() => { setReport(false); fc.advanceMission(); }}><Icon name="Send" size={22} /> ส่งรายงาน</button>
        </Sheet>
      )}
    </div>
  );
}

function HistoryScreen() {
  const fc = useFC();
  const list = [...fc.extraHistory, ...FC_DATA.history];
  return (
    <div className="screen">
      <AppHeader title="ประวัติภารกิจ" right={<BellButton />} />
      <div className="scroll pad">
        <div className="card" style={{ background: 'var(--navy)', color: '#fff', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', textAlign: 'center', padding: '16px 8px' }}>
          {[[24 + fc.extraHistory.length, 'ภารกิจ'], [86 + fc.extraHistory.reduce((s, h) => s + h.people, 0), 'คนที่ช่วย'], ['38', 'ชั่วโมง']].map(([n, l], i) => (
            <div key={i} style={{ borderLeft: i ? '1px solid rgba(255,255,255,.15)' : 0 }}>
              <div style={{ fontFamily: 'var(--f-head)', fontWeight: 700, fontSize: 28 }}>{n}</div>
              <div style={{ fontSize: 14, opacity: .8 }}>{l}</div>
            </div>
          ))}
        </div>
        <div className="sec-h"><h3>ภารกิจที่สำเร็จ</h3></div>
        <div className="grid-auto">
          {list.map(h => (
            <div key={h.id} className="card row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <HazardIcon type={h.hazard} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>{h.name}</b><span className="muted" style={{ fontSize: 14 }}>{h.date}</span></div>
                <p style={{ fontSize: 15, color: 'var(--ink-2)' }}>{FC_DATA.HAZARDS[h.hazard].short} · {h.area} · {h.people} คน</p>
                <span className="chip chip-green" style={{ marginTop: 8, whiteSpace: 'normal', height: 'auto', minHeight: 28, padding: '3px 11px' }}><Icon name="Check" size={14} stroke={3} />{h.result}</span>
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

Object.assign(window, { VolunteerHome, MapScreen, TasksScreen, TaskDetailScreen, MissionScreen, HistoryScreen });
