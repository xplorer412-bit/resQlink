// Donor screens: Home, Donation Center, Donate flow, Tracking, Report

const DONATE_TYPES = [
  { id: 'money', label: 'เงิน', icon: 'Banknote', color: '#22A06B' },
  { id: 'food', label: 'อาหาร/น้ำ', icon: 'Utensils', color: '#FF9F43' },
  { id: 'cloth', label: 'เสื้อผ้า/ผ้าห่ม', icon: 'Shirt', color: '#48A9D6' },
  { id: 'med', label: 'ยา/เวชภัณฑ์', icon: 'Pill', color: '#E74C3C' },
  { id: 'safety', label: 'หน้ากาก/ป้องกัน', icon: 'ShieldPlus', color: '#6C757D' },
  { id: 'gear', label: 'อุปกรณ์', icon: 'Flashlight', color: '#123B5D' },
];
const ITEM_LIST = {
  food: ['น้ำดื่ม (แพ็ก)', 'อาหารแห้ง (ชุด)', 'น้ำใช้ (ถัง 20 ลิตร)', 'นมกล่อง (แพ็ก)'],
  cloth: ['ผ้าห่ม', 'เสื้อกันหนาว', 'เสื้อผ้าผู้ใหญ่', 'เสื้อผ้าเด็ก'],
  med: ['ยาสามัญ (ชุด)', 'ชุดปฐมพยาบาล', 'ผ้าอ้อมผู้ใหญ่', 'ยากันยุง'],
  safety: ['หน้ากาก N95 (กล่อง)', 'เครื่องฟอกอากาศ', 'ถุงมือ + แว่นตานิรภัย'],
  gear: ['เสื้อชูชีพ', 'ถังดับเพลิง', 'เต็นท์', 'ไฟฉาย + ถ่าน', 'พาวเวอร์แบงก์'],
};
const DTRACK_STEPS = [
  { icon: 'Upload', label: 'ได้รับหลักฐานแล้ว', desc: 'ตรวจสอบเรียบร้อย' },
  { icon: 'Package', label: 'คัดแยก / จัดซื้อ', desc: 'ศูนย์รับบริจาคประจำจังหวัด' },
  { icon: 'Truck', label: 'กำลังนำส่ง', desc: 'รถของอาสาสมัคร' },
  { icon: 'HeartHandshake', label: 'ส่งถึงผู้รับแล้ว', desc: 'มีรูปยืนยันการส่งมอบ' },
];
const LEVEL = { high: ['ขาดแคลนมาก', 'chip-red'], med: ['ขาดแคลน', 'chip-orange'], low: ['ใกล้ครบ', 'chip-green'] };
const areaHazards = () => FC_DATA.HAZARD_KEYS.filter(k => FC_DATA.areaNeeds.some(a => a.hazard === k));

// ความต้องการในคำร้อง SOS → ประเภทของบริจาคที่ช่วยได้
const NEED_TO_DONATE = { food: 'food', water: 'food', med: 'med', elder: 'med', mask: 'safety', blanket: 'cloth', shelter: 'gear', power: 'gear', fire: 'gear', rescue: 'money', evac: 'money', other: 'money' };
const donateTypeFor = (r) => NEED_TO_DONATE[r.needs.find(n => NEED_TO_DONATE[n] !== 'money')] || 'money';
// ผู้บริจาคไม่เห็นชื่อ/เบอร์ของผู้ประสบภัย เห็นเฉพาะระดับตำบล/อำเภอ
const publicArea = (area) => area.split(' ').filter(p => /^(ต\.|อ\.|จ\.)/.test(p)).slice(0, 2).join(' ') || area;

function SOSNeedCard({ r }) {
  const fc = useFC();
  const t = DONATE_TYPES.find(x => x.id === donateTypeFor(r));
  return (
    <div className="card" style={{ border: '2px solid var(--red-soft)' }}>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <span className="row" style={{ gap: 6, flexWrap: 'wrap' }}><span className="chip chip-red"><Icon name="Siren" size={14} />SOS</span><HazardChip type={r.hazard} /></span>
        <span className="muted" style={{ fontSize: 13.5 }}>{r.mins < 1 ? 'เมื่อสักครู่' : r.mins + ' นาทีที่แล้ว'}</span>
      </div>
      <h4 style={{ fontSize: 17, marginTop: 10 }}>ต้องการ {r.needs.map(n => (FC_DATA.NEEDS[n] || FC_DATA.NEEDS.other).short).join(', ')} · {r.people} คน</h4>
      <p className="muted row" style={{ fontSize: 14, marginTop: 4, gap: 4 }}><Icon name="MapPin" size={14} />{publicArea(r.area)}</p>
      {r.flags.length > 0 && <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>{r.flags.map(f => <span key={f} className="chip chip-gray">{f}</span>)}</div>}
      <div className="row" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line)', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <span className="row" style={{ gap: 6, fontSize: 14, color: r.status === 2 ? 'var(--green)' : 'var(--orange-dk)', fontWeight: 600 }}>
          <i style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }} />{r.status === 2 ? 'อาสากำลังเดินทางไป' : 'รออาสาสมัคร'}
        </span>
        <button className="btn btn-primary btn-sm" onClick={() => fc.go('donate', { req: r.id, type: t.id })}><Icon name={t.icon} size={18} />ช่วยคำร้องนี้</button>
      </div>
    </div>
  );
}

function LiveSOSSection({ limit, title = 'คำร้อง SOS ล่าสุดที่ต้องการของ' }) {
  const fc = useFC();
  const list = limit ? fc.liveSOS.slice(0, limit) : fc.liveSOS;
  return (
    <div>
      <div className="sec-h"><h3 className="row" style={{ gap: 8 }}><span className="live"><i />สด</span>{title}</h3>{limit && fc.liveSOS.length > limit && <button onClick={() => fc.tab('center')}>ดูทั้งหมด ({fc.liveSOS.length})</button>}</div>
      {list.length === 0
        ? <div className="card muted" style={{ textAlign: 'center', padding: 20, fontSize: 15 }}>ยังไม่มีคำร้อง SOS ใหม่ในตอนนี้<div style={{ marginTop: 6 }}><SyncBadge /></div></div>
        : <div className="grid-auto">{list.map(r => <SOSNeedCard key={r.id} r={r} />)}</div>}
    </div>
  );
}


// ---------- ความต้องการรายพื้นที่ / รายจังหวัด ----------
// รวมของที่ผู้บริจาคเครื่องนี้ส่งไปแล้ว (pledges) เพื่อให้เห็นว่าการขาดแคลนลดลง
const RANK = { low: 0, med: 1, high: 2 };
const pctColor = (p) => p < 40 ? 'var(--red)' : p < 75 ? 'var(--orange)' : 'var(--green)';
const areaById = (id) => FC_DATA.areaNeeds.find(x => x.id === id);
function areaItems(fc, a) {
  const pl = (fc.pledges || {})[a.id] || {};
  return a.items.map(it => {
    const got = Math.min(it.need, it.got + (pl[it.k] || 0));
    return { ...it, got, gap: it.need - got, pct: Math.round(got / it.need * 100), mine: pl[it.k] || 0 };
  });
}
const provOfSOS = (r) => (r.area.match(/จ\.(\S+)/) || [])[1];
function provinceSummary(fc) {
  const map = {};
  const get = (prov) => map[prov] || (map[prov] = { prov, areas: [], people: 0, hazards: [], level: 'low', items: {}, sos: [] });
  FC_DATA.areaNeeds.forEach(a => {
    const p = get(a.prov); p.areas.push(a); p.people += a.people;
    if (!p.hazards.includes(a.hazard)) p.hazards.push(a.hazard);
    if (RANK[a.level] > RANK[p.level]) p.level = a.level;
    areaItems(fc, a).forEach(it => { const x = p.items[it.k] || (p.items[it.k] = { k: it.k, type: it.type, need: 0, got: 0 }); x.need += it.need; x.got += it.got; });
  });
  fc.liveSOS.forEach(r => {
    const pv = provOfSOS(r); if (!pv) return;
    const p = get(pv); p.sos.push(r);
    if (!p.hazards.includes(r.hazard)) p.hazards.push(r.hazard);
    if (!p.areas.length) p.level = 'high';
  });
  return Object.values(map).map(p => {
    const items = Object.values(p.items).map(x => ({ ...x, gap: x.need - x.got, pct: Math.round(x.got / x.need * 100) })).sort((a, b) => b.gap - a.gap);
    const need = items.reduce((s, x) => s + x.need, 0), got = items.reduce((s, x) => s + x.got, 0);
    return { ...p, items, need, got, gap: need - got, pct: need ? Math.round(got / need * 100) : 0 };
  }).sort((a, b) => RANK[b.level] - RANK[a.level] || b.sos.length - a.sos.length || a.pct - b.pct);
}
// ราคาประมาณสำหรับแปลงเงินบริจาคเป็นสิ่งของ (บาท/หน่วย)
const PRICE = { 'น้ำดื่ม (แพ็ก)': 60, 'อาหารแห้ง (ชุด)': 250, 'ยาสามัญ (ชุด)': 300, 'เสื้อชูชีพ': 450, 'หน้ากาก N95 (กล่อง)': 350, 'เครื่องฟอกอากาศ': 2500, 'เต็นท์': 1200, 'ผ้าห่ม': 250, 'ผ้าอ้อมผู้ใหญ่': 280, 'ถังดับเพลิง': 900, 'น้ำใช้ (ถัง 20 ลิตร)': 40, 'เสื้อกันหนาว': 300, 'ไฟฉาย + ถ่าน': 150 };

// แถบแสดง "ขาดอีกเท่าไหร่" (+ส่วนที่คุณกำลังให้)
function NeedBar({ it, adding = 0, dim, noName }) {
  const after = Math.max(0, it.gap - adding);
  const addPct = Math.min(100 - it.pct, Math.round(Math.min(adding, it.gap) / it.need * 100));
  return (
    <div style={{ opacity: dim ? .45 : 1 }}>
      <div className="row" style={{ justifyContent: 'space-between', fontSize: 14.5, marginBottom: 4, gap: 8 }}>
        <span style={{ minWidth: 0 }}>{noName ? '' : it.k}</span>
        <span className="muted" style={{ whiteSpace: 'nowrap' }}>
          {adding > 0 ? <>ขาด {it.gap.toLocaleString()} → <b style={{ color: after ? 'var(--orange-dk)' : 'var(--green)' }}>{after ? after.toLocaleString() : 'ครบ!'}</b></>
            : it.gap > 0 ? <>ขาดอีก <b style={{ color: it.pct < 40 ? 'var(--red-dk)' : 'var(--ink)' }}>{it.gap.toLocaleString()}</b> / {it.need.toLocaleString()}</> : <b style={{ color: 'var(--green)' }}>ครบแล้ว</b>}
        </span>
      </div>
      <div className="progress" style={{ display: 'flex' }}>
        <i style={{ width: it.pct + '%', background: pctColor(it.pct), borderRadius: addPct ? '5px 0 0 5px' : 5 }} />
        {addPct > 0 && <i style={{ width: addPct + '%', background: 'repeating-linear-gradient(45deg, var(--green) 0 6px, #7EE2B0 6px 12px)', borderRadius: '0 5px 5px 0' }} />}
      </div>
    </div>
  );
}

function ProvinceCard({ p, compact, onSelect }) {
  const fc = useFC();
  const top = p.items.filter(x => x.gap > 0).slice(0, compact ? 2 : 3);
  return (
    <button className="card prov-card" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10 }} onClick={() => onSelect ? onSelect(p.prov) : fc.go('center', { prov: p.prov })} data-prov={p.prov}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <h3 style={{ fontSize: 19 }}>จ.{p.prov}</h3>
          <p className="muted" style={{ fontSize: 13.5 }}>{p.areas.length} พื้นที่ · ผู้ประสบภัย {p.people.toLocaleString()} คน{p.sos.length > 0 && <> · <b style={{ color: 'var(--red-dk)' }}>SOS {p.sos.length}</b></>}</p>
        </div>
        <span className={'chip ' + LEVEL[p.level][1]}>{LEVEL[p.level][0]}</span>
      </div>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{p.hazards.map(h => <HazardChip key={h} type={h} />)}</div>
      {p.need > 0 && <div>
        <div className="row" style={{ justifyContent: 'space-between', fontSize: 13.5, marginBottom: 4 }}><span className="muted">ได้รับแล้วรวม</span><b>{p.pct}%</b></div>
        <div className="progress" style={{ height: 8 }}><i style={{ width: p.pct + '%', background: pctColor(p.pct) }} /></div>
      </div>}
      {top.length > 0 && <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-3)', marginBottom: 6 }}>ขาดมากที่สุด</p>
        <div className="stack" style={{ gap: 8 }}>{top.map(it => <NeedBar key={it.k} it={it} />)}</div>
      </div>}
      {p.need === 0 && p.sos.length > 0 && <p style={{ fontSize: 14, color: 'var(--red-dk)' }}>มีคำร้อง SOS ที่ยังรอความช่วยเหลือ</p>}
      <span className="row" style={{ gap: 4, color: '#2B86B5', fontWeight: 600, fontFamily: 'var(--f-head)', fontSize: 15 }}>ดูและเลือกพื้นที่ช่วย <Icon name="ChevronRight" size={18} /></span>
    </button>
  );
}

function DonorHome() {
  const fc = useFC();
  const latest = fc.donations[0];
  const provs = provinceSummary(fc);
  const totalGap = provs.reduce((s, p) => s + p.gap, 0);
  return (
    <div className="screen">
      <AppHeader title="สวัสดี คุณธนา" sub="ขอบคุณที่ร่วมช่วยเหลือผู้ประสบภัยทุกพื้นที่" right={<BellButton />} />
      <div className="scroll pad">
        <div className="two-col wide-r">
          <div className="sticky-col">
            <div className="card" style={{ background: 'var(--navy)', color: '#fff' }}>
              <p style={{ fontSize: 15, opacity: .85 }}>ตอนนี้ยังขาดของบริจาครวม</p>
              <div className="row" style={{ alignItems: 'baseline', gap: 8, marginTop: 2, flexWrap: 'wrap' }}>
                <b style={{ fontFamily: 'var(--f-head)', fontSize: 40 }}>{totalGap.toLocaleString()}</b><span style={{ fontSize: 18 }}>ชิ้น</span>
              </div>
              <p style={{ fontSize: 14, opacity: .75 }}>ใน {provs.length} จังหวัด · {FC_DATA.areaNeeds.length} พื้นที่ · คำร้อง SOS {fc.liveSOS.length} รายการ</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => fc.tab('center')}><Icon name="MapPinned" size={22} /> เลือกพื้นที่ที่จะช่วย</button>
            </div>

            <div className="sec-h"><h3>บริจาคอะไรดี?</h3></div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 10 }}>
              {DONATE_TYPES.map(t => (
                <button key={t.id} onClick={() => fc.go('donate', { type: t.id })} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 58, height: 58, borderRadius: 18, background: '#fff', boxShadow: 'var(--shadow)', color: t.color, display: 'grid', placeItems: 'center' }}><Icon name={t.icon} size={26} /></span>
                  <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>{t.label}</span>
                </button>
              ))}
            </div>

            {latest && <>
              <div className="sec-h"><h3>การบริจาคล่าสุด</h3><button onClick={() => fc.tab('dtrack')}>ติดตาม</button></div>
              <button className="card" style={{ width: '100%', textAlign: 'left' }} onClick={() => fc.tab('dtrack')}>
                <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}><span className="muted" style={{ fontSize: 14 }}>#{latest.id} · {latest.date}</span><span className={'chip ' + (latest.status === 3 ? 'chip-green' : 'chip-sky')}><span className="d" />{DTRACK_STEPS[latest.status].label}</span></div>
                <h4 style={{ fontSize: 17, marginTop: 8 }}>{latest.title}</h4>
                <div className="steps" style={{ marginTop: 12 }}>{[0, 1, 2, 3].map(i => <i key={i} style={{ background: i <= latest.status ? 'var(--sky)' : undefined }} />)}</div>
              </button>
            </>}
          </div>
          <div>
            <LiveSOSSection limit={2} />
            <div className="sec-h"><h3>จังหวัดที่ขาดแคลน</h3><button onClick={() => fc.tab('center')}>ดูทุกจังหวัด ({provs.length})</button></div>
            <div className="prov-grid">{provs.slice(0, 3).map(p => <ProvinceCard key={p.prov} p={p} compact />)}</div>
            <div className="sec-h"><h3>ข่าวสถานการณ์</h3><button onClick={() => fc.tab('feed')}>ดูฟีดข่าว</button></div>
            <FeedMini limit={2} />
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

function AreaCard({ a, full }) {
  const fc = useFC();
  const all = areaItems(fc, a);
  const items = full ? all : all.slice(0, 2);
  const mine = all.reduce((s, x) => s + x.mine, 0);
  return (
    <div className="card" data-area={a.id}>
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        <div className="row" style={{ gap: 12, alignItems: 'flex-start', minWidth: 0, flex: '1 1 180px' }}>
          <HazardIcon type={a.hazard} size={42} iconSize={22} />
          <div><h4 style={{ fontSize: 18 }}>{a.area}</h4><p className="muted" style={{ fontSize: 14 }}>{FC_DATA.HAZARDS[a.hazard].short} · จ.{a.prov} · {a.people.toLocaleString()} คน</p></div>
        </div>
        <span className={'chip ' + LEVEL[a.level][1]}>{LEVEL[a.level][0]}</span>
      </div>
      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-3)', margin: '14px 0 6px' }}>ต้องการ {all.filter(x => x.gap > 0).length} รายการ</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map(it => <NeedBar key={it.k} it={it} />)}
      </div>
      {mine > 0 && <p style={{ fontSize: 13.5, color: 'var(--green)', fontWeight: 600, marginTop: 10 }} className="row"><Icon name="HeartHandshake" size={16} />คุณช่วยพื้นที่นี้แล้ว {mine.toLocaleString()} ชิ้น</p>}
      <button className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: 14 }} onClick={() => fc.go('donate', { area: a.id })}>ช่วยพื้นที่นี้</button>
    </div>
  );
}

function DonationCenter() {
  const fc = useFC();
  const [q, setQ] = useState('');
  const [hz, setHz] = useState('all');
  const [prov, setProv] = useState(fc.params.prov || null);
  const all = provinceSummary(fc);
  const match = (s) => !q || s.includes(q);
  const provs = all.filter(p => (hz === 'all' || p.hazards.includes(hz)) && match(p.prov + p.items.map(i => i.k).join() + p.areas.map(a => a.area).join()));
  const areas = FC_DATA.areaNeeds.filter(a => (!prov || a.prov === prov) && (hz === 'all' || a.hazard === hz) && match(a.area + a.prov + a.items.map(i => i.k).join()));
  const P = prov && all.find(p => p.prov === prov);
  const sos = fc.liveSOS.filter(r => !prov || provOfSOS(r) === prov);
  return (
    <div className="screen">
      <AppHeader title="ศูนย์รวมการบริจาค" sub={`${all.length} จังหวัด · ${FC_DATA.areaNeeds.length} พื้นที่ · ขาดรวม ${all.reduce((s, p) => s + p.gap, 0).toLocaleString()} ชิ้น`} right={<BellButton />} />
      <div className="pad"><div className="search"><Icon name="Search" size={20} color="var(--ink-3)" /><input placeholder="ค้นหาจังหวัด พื้นที่ หรือสิ่งของ เช่น ผ้าห่ม, N95" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหา" /></div></div>
      <HazardFilter value={hz} onChange={setHz} options={areaHazards()} style={{ marginTop: 10 }} />
      <div className="filters prov-chips" style={{ marginBottom: 8 }} role="tablist" aria-label="เลือกจังหวัด">
        <button className={'fchip' + (!prov ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setProv(null)}><Icon name="Map" size={15} />ทุกจังหวัด</button>
        {all.map(p => <button key={p.prov} className={'fchip' + (prov === p.prov ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setProv(p.prov)}>
          {p.level === 'high' && <i style={{ width: 7, height: 7, borderRadius: '50%', background: prov === p.prov ? '#fff' : 'var(--red)' }} />}{p.prov}</button>)}
      </div>
      <div className="scroll pad" style={{ paddingBottom: 20 }}>
        {!prov && <>
          <div className="sec-h" style={{ marginTop: 6 }}><h3>ความต้องการรายจังหวัด</h3><span className="muted tablet-up" style={{ fontSize: 14 }}>เลือกจังหวัดเพื่อดูรายละเอียด</span></div>
          {provs.length === 0 && <div className="card muted" style={{ textAlign: 'center', padding: 30 }}>ไม่พบจังหวัดที่ตรงกับการค้นหา</div>}
          <div className="prov-grid">{provs.map(p => <ProvinceCard key={p.prov} p={p} onSelect={setProv} />)}</div>
        </>}

        {P && <>
          <div className="card" style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <button className="row" style={{ gap: 4, color: '#2B86B5', fontWeight: 600, fontSize: 14, marginBottom: 4 }} onClick={() => setProv(null)}><Icon name="ChevronLeft" size={16} />ทุกจังหวัด</button>
                <h2 style={{ fontSize: 24 }}>จ.{P.prov}</h2>
                <p className="muted" style={{ fontSize: 14 }}>{P.areas.length} พื้นที่ · ผู้ประสบภัย {P.people.toLocaleString()} คน · ได้รับแล้ว {P.pct}%</p>
              </div>
              <span className={'chip ' + LEVEL[P.level][1]}>{LEVEL[P.level][0]}</span>
            </div>
            {P.items.length > 0 && <>
              <p style={{ fontSize: 14, fontWeight: 600 }}>สิ่งที่ จ.{P.prov} ขาดแคลน (รวมทุกพื้นที่)</p>
              <div className="grid-auto sm" style={{ gap: '10px 20px' }}>{P.items.map(it => <NeedBar key={it.k} it={it} />)}</div>
            </>}
          </div>
        </>}

        {sos.length > 0 && <div style={{ marginTop: 6 }}><LiveSOSSection title={prov ? `คำร้อง SOS ใน จ.${prov}` : 'คำร้อง SOS จากผู้ประสบภัยตอนนี้'} /></div>}

        <div className="sec-h"><h3>{prov ? `เลือกพื้นที่ใน จ.${prov} ที่จะช่วย` : 'พื้นที่ประสบภัยทั้งหมด'}</h3><span className="muted" style={{ fontSize: 14 }}>{areas.length} พื้นที่</span></div>
        {areas.length === 0 && <div className="card muted" style={{ textAlign: 'center', padding: 30 }}>ไม่พบพื้นที่ที่ตรงกับการค้นหา</div>}
        <div className="grid-auto">{areas.map(a => <AreaCard key={a.id} a={a} full />)}</div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--orange-soft)', boxShadow: 'none', marginTop: 16, flexWrap: 'wrap' }}>
          <Icon name="Sparkles" size={24} color="var(--orange-dk)" />
          <p style={{ flex: '1 1 200px', fontSize: 15 }}>ไม่แน่ใจ? <b>บริจาคเงิน</b> ให้ศูนย์ฯ จัดซื้อสิ่งที่ขาดแคลนที่สุดให้</p>
          <button className="btn btn-primary btn-sm" onClick={() => fc.go('donate', { type: 'money', prov: prov || undefined })}>บริจาคเงิน</button>
        </div>
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

// แผง "ต้องช่วยอะไรบ้าง" — แสดงตลอดทุกขั้นตอนการบริจาค
function NeedsPanel({ sos, a, type, items, amount }) {
  const fc = useFC();
  const [more, setMore] = useState(false);
  if (sos) {
    const types = [...new Set(sos.needs.map(n => NEED_TO_DONATE[n]).filter(Boolean))];
    return (
      <div className="card needs-panel" style={{ border: '2px solid var(--red-soft)' }}>
        <p className="np-title"><Icon name="Target" size={16} />คุณกำลังช่วย</p>
        <div className="row" style={{ gap: 10, marginTop: 6 }}>
          <HazardIcon type={sos.hazard} size={40} iconSize={20} />
          <div style={{ minWidth: 0 }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>คำร้อง SOS #{sos.id}</b><p className="muted" style={{ fontSize: 13.5 }}>{publicArea(sos.area)} · {sos.people} คน</p></div>
        </div>
        <p className="np-title" style={{ marginTop: 12 }}>สิ่งที่ผู้ประสบภัยต้องการ</p>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          {sos.needs.map(n => { const N = FC_DATA.NEEDS[n] || FC_DATA.NEEDS.other; const on = type && NEED_TO_DONATE[n] === type; return <span key={n} className="chip" style={{ background: on ? N.color : N.color + '1F', color: on ? '#fff' : N.color }}><Icon name={N.icon} size={14} />{N.label}</span>; })}
        </div>
        {sos.flags.length > 0 && <p style={{ fontSize: 13.5, marginTop: 8, color: 'var(--ink-2)' }}>กลุ่มเปราะบาง: {sos.flags.join(', ')}</p>}
        <p style={{ fontSize: 13.5, marginTop: 8, color: 'var(--ink-2)' }}>ของที่ช่วยได้: {types.map(t => DONATE_TYPES.find(d => d.id === t).label).join(', ')}</p>
        {items && Object.values(items).some(n => n) && <p style={{ fontSize: 14, marginTop: 8, color: 'var(--green)', fontWeight: 600 }}>คุณกำลังให้: {Object.entries(items).filter(([, n]) => n).map(([k, n]) => `${k} ${n}`).join(', ')}</p>}
      </div>
    );
  }
  if (!a) return (
    <div className="card needs-panel" style={{ background: 'var(--sky-soft)', boxShadow: 'none' }}>
      <p className="np-title"><Icon name="Target" size={16} />ต้องช่วยอะไรบ้าง</p>
      <p style={{ fontSize: 15, marginTop: 6 }}>เลือกพื้นที่ก่อน แล้วจะเห็นรายการสิ่งของที่ขาดและจำนวนที่ยังต้องการตลอดทุกขั้นตอน</p>
    </div>
  );
  const list = areaItems(fc, a).sort((x, y) => (type && type !== 'money' ? (y.type === type) - (x.type === type) : 0) || y.gap - x.gap);
  const shown = more ? list : list.slice(0, 4);
  const top = list.filter(x => x.gap > 0).sort((x, y) => y.gap - x.gap)[0];
  return (
    <div className="card needs-panel">
      <p className="np-title"><Icon name="Target" size={16} />คุณกำลังช่วย</p>
      <div className="row" style={{ gap: 10, marginTop: 6 }}>
        <HazardIcon type={a.hazard} size={40} iconSize={20} />
        <div style={{ minWidth: 0, flex: 1 }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>{a.area} จ.{a.prov}</b><p className="muted" style={{ fontSize: 13.5 }}>{FC_DATA.HAZARDS[a.hazard].short} · ผู้ประสบภัย {a.people.toLocaleString()} คน</p></div>
        <span className={'chip ' + LEVEL[a.level][1]}>{LEVEL[a.level][0]}</span>
      </div>
      <p className="np-title" style={{ marginTop: 12 }}>สิ่งที่พื้นที่นี้ยังขาด</p>
      <div className="stack" style={{ gap: 10, marginTop: 8 }}>
        {shown.map(it => <NeedBar key={it.k} it={it} adding={(items || {})[it.k] || 0} dim={type && type !== 'money' && it.type !== type} />)}
      </div>
      {list.length > 4 && <button style={{ marginTop: 8, color: '#2B86B5', fontWeight: 600, fontSize: 14 }} onClick={() => setMore(!more)}>{more ? 'ย่อ' : `ดูทั้งหมด (${list.length})`}</button>}
      {type === 'money' && amount > 0 && top && <p style={{ fontSize: 14, marginTop: 10, color: 'var(--green)', fontWeight: 600 }}>เงิน {amount.toLocaleString()} บาท จะใช้ซื้อ{top.k.replace(/ \(.+\)/, '')} ≈ {Math.floor(amount / (PRICE[top.k] || 150)).toLocaleString()} หน่วย (ขาดมากที่สุด)</p>}
    </div>
  );
}

// ---------- วิธีส่งของ: 1) จัดส่ง (ส่งเอง / ส่งให้อาสาในพื้นที่)  2) ส่งให้ศูนย์พักพิง/ศูนย์หลบภัย ----------
function destInfo(dest, pts, targetLabel) {
  if (dest.mode === 'deliver' && dest.sub === 'self') return { kind: 'ส่งเองถึงผู้ประสบภัย', name: targetLabel, address: targetLabel, icon: 'Car' };
  const list = dest.mode === 'shelter' ? pts.shelters : dest.mode === 'deliver' && dest.sub === 'volunteer' ? pts.volunteers : [];
  const p = list.find(x => x.id === dest.id);
  if (!p) return null;
  return { kind: dest.mode === 'shelter' ? 'ส่งให้ศูนย์พักพิง' : 'ส่งให้อาสาในพื้นที่', name: p.name, address: p.address, phone: p.phone, icon: dest.mode === 'shelter' ? 'House' : 'Users' };
}

function DropPointCard({ p, kind, on, onPick, type }) {
  const fc = useFC();
  const copy = (e) => { e.stopPropagation(); const t = p.name + '\n' + p.address + '\nโทร ' + p.phone; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => fc.toast('คัดลอกที่อยู่แล้ว'), () => fc.toast(p.address)); };
  const full = kind === 'shelter' && p.cap && p.now / p.cap > 0.9;
  return (
    <div className="card drop-card" role="radio" aria-checked={on} tabIndex={0} data-point={p.id}
      onClick={() => onPick(p.id)} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onPick(p.id))}
      style={{ cursor: 'pointer', border: '2.5px solid ' + (on ? 'var(--orange)' : 'var(--line)'), boxShadow: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: kind === 'shelter' ? 'var(--green-soft)' : 'var(--sky-soft)', color: kind === 'shelter' ? 'var(--green)' : '#2B86B5', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={kind === 'shelter' ? 'House' : 'Users'} size={20} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>{p.name}</b>
          {p.contact && <p className="muted" style={{ fontSize: 13.5 }}>ผู้ประสานงาน: {p.contact}</p>}
        </div>
        {on ? <Icon name="CircleCheck" size={24} color="var(--orange)" /> : p.dist ? <span className="muted" style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{p.dist} กม.</span> : null}
      </div>
      <p className="row" style={{ fontSize: 14.5, gap: 6, alignItems: 'flex-start', lineHeight: 1.45 }}><Icon name="MapPin" size={16} color="var(--red)" style={{ marginTop: 2 }} /><span>{p.address}</span></p>
      <p className="row muted" style={{ fontSize: 13.5, gap: 6 }}><Icon name="Clock" size={15} />{p.hours}</p>
      {kind === 'shelter' && p.cap > 0 && <div>
        <div className="row" style={{ justifyContent: 'space-between', fontSize: 13.5, marginBottom: 3 }}><span className="muted">พักอยู่ {p.now.toLocaleString()} / {p.cap.toLocaleString()} คน</span>{full && <b style={{ color: 'var(--red-dk)' }}>ใกล้เต็ม</b>}</div>
        <div className="progress" style={{ height: 6 }}><i style={{ width: Math.round(p.now / p.cap * 100) + '%', background: full ? 'var(--red)' : 'var(--sky)' }} /></div>
      </div>}
      {kind === 'shelter' && <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}><span className="muted" style={{ fontSize: 13 }}>รับของ:</span>{p.accepts.map(t => { const d = DONATE_TYPES.find(x => x.id === t); const match = t === type; return <span key={t} className="chip" style={{ height: 24, fontSize: 12, background: match ? 'var(--green)' : '#EEF2F5', color: match ? '#fff' : 'var(--ink-2)' }}>{match && <Icon name="Check" size={12} stroke={3} />}{d.label}</span>; })}</div>}
      {kind === 'shelter' && !p.accepts.includes(type) && <p style={{ fontSize: 13, color: 'var(--orange-dk)' }}>ศูนย์นี้ยังไม่ได้แจ้งว่ารับของประเภทนี้ โปรดโทรสอบถามก่อนส่ง</p>}
      {on && <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={copy}><Icon name="Copy" size={16} />คัดลอกที่อยู่</button>
        <a className="btn btn-outline btn-sm" style={{ flex: 1 }} href={'tel:' + p.phone.replace(/-/g, '')} onClick={e => e.stopPropagation()}><Icon name="Phone" size={16} />{p.phone}</a>
      </div>}
    </div>
  );
}

function DeliveryPicker({ dest, setDest, pts, targetLabel, type }) {
  const Mode = ({ id, icon, title, desc }) => {
    const on = dest.mode === id;
    return (
      <button className="card deliv-mode" aria-pressed={on} onClick={() => setDest({ mode: id, sub: id === 'deliver' ? dest.sub : null, id: null })}
        style={{ textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center', border: '2.5px solid ' + (on ? 'var(--orange)' : 'transparent') }}>
        <span style={{ width: 46, height: 46, borderRadius: 14, background: on ? 'var(--orange)' : 'var(--orange-soft)', color: on ? '#fff' : 'var(--orange-dk)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={icon} size={24} /></span>
        <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontFamily: 'var(--f-head)', fontSize: 17 }}>{title}</b><span style={{ fontSize: 13.5, color: 'var(--ink-3)' }}>{desc}</span></span>
        {on && <Icon name="CircleCheck" size={24} color="var(--orange)" />}
      </button>
    );
  };
  return (
    <div>
      <label className="field-l">ส่งของอย่างไร</label>
      <Mode id="deliver" icon="Truck" title="1. จัดส่ง" desc="ส่งเองถึงผู้ประสบภัย หรือส่งให้อาสาในพื้นที่" />

      {dest.mode === 'deliver' && (
        <div className="fade-in deliv-sub">
          <div className="seg" role="tablist">
            <button role="tab" aria-selected={dest.sub === 'self'} className={dest.sub === 'self' ? 'on' : ''} onClick={() => setDest({ mode: 'deliver', sub: 'self', id: null })}>ส่งเอง</button>
            <button role="tab" aria-selected={dest.sub === 'volunteer'} className={dest.sub === 'volunteer' ? 'on' : ''} onClick={() => setDest({ mode: 'deliver', sub: 'volunteer', id: null })}>ส่งให้อาสาในพื้นที่</button>
          </div>
          {!dest.sub && <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>เลือกว่าจะนำของไปส่งเอง หรือส่งให้อาสาในพื้นที่เป็นผู้กระจายของ</p>}
          {dest.sub === 'self' && (
            <div className="card" style={{ marginTop: 12, boxShadow: 'none', background: 'var(--sky-soft)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <p className="row" style={{ gap: 8, fontSize: 15 }}><Icon name="Car" size={20} color="var(--navy)" /><b>นำของไปส่งถึงผู้ประสบภัยด้วยตัวเอง</b></p>
              <p style={{ fontSize: 14.5 }}>ปลายทาง: <b>{targetLabel}</b></p>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                <li>เช็กเส้นทางที่ปิดในหน้าข่าวสารก่อนออกเดินทาง</li>
                <li>ไม่เข้าพื้นที่ที่เจ้าหน้าที่ประกาศห้าม · แนะนำให้นัดจุดส่งมอบกับอาสาในพื้นที่</li>
                {pts.volunteers[0] && <li>ติดต่ออาสาในพื้นที่: {pts.volunteers[0].name} <a href={'tel:' + pts.volunteers[0].phone.replace(/-/g, '')} style={{ color: '#2B86B5', fontWeight: 600 }}>{pts.volunteers[0].phone}</a></li>}
              </ul>
            </div>
          )}
          {dest.sub === 'volunteer' && (
            <div className="stack" style={{ marginTop: 12 }}>
              <p className="muted" style={{ fontSize: 14 }}>เลือกอาสาในพื้นที่ที่จะส่งของให้ ({pts.volunteers.length} จุด)</p>
              {pts.volunteers.map(p => <DropPointCard key={p.id} p={p} kind="volunteer" type={type} on={dest.id === p.id} onPick={id => setDest({ ...dest, id })} />)}
            </div>
          )}
        </div>
      )}

      <div style={{ height: 12 }} />
      <Mode id="shelter" icon="House" title="2. ส่งให้ศูนย์พักพิง / ศูนย์หลบภัย" desc={pts.shelters.length + ' แห่งในพื้นที่'} />

      {dest.mode === 'shelter' && (
        <div className="stack fade-in deliv-sub">
          <p className="muted" style={{ fontSize: 14 }}>เลือกศูนย์พักพิง / ศูนย์หลบภัยในพื้นที่ ({pts.shelters.length} แห่ง)</p>
          {pts.shelters.map(p => <DropPointCard key={p.id} p={p} kind="shelter" type={type} on={dest.id === p.id} onPick={id => setDest({ ...dest, id })} />)}
        </div>
      )}
    </div>
  );
}

function DonateFlow() {
  const fc = useFC();
  // บริจาคให้คำร้อง SOS โดยตรง (มาจากปุ่ม "ช่วยคำร้องนี้")
  const sos = fc.params.req ? fc.liveSOS.find(r => r.id === fc.params.req) || fc.findRequest(fc.params.req) : null;
  const presetArea = fc.params.area || null;
  const start = sos || presetArea ? (fc.params.type ? 2 : 1) : 0;
  const [type, setType] = useState(fc.params.type || null);
  const [area, setArea] = useState(presetArea);
  const [pickProv, setPickProv] = useState(fc.params.prov || (presetArea && areaById(presetArea).prov) || null);
  const [amount, setAmount] = useState(500);
  const [items, setItems] = useState({});
  const [step, setStep] = useState(start);
  const [slip, setSlip] = useState(false);
  const [dest, setDest] = useState({ mode: null, sub: null, id: null });
  const a = area ? areaById(area) : null;
  // จุดรับของ: ใช้ของพื้นที่ที่เลือก หรือพื้นที่ในจังหวัดเดียวกับคำร้อง SOS
  const ptsArea = a ? a.id : sos ? (FC_DATA.areaNeeds.find(x => x.prov === provOfSOS(sos)) || FC_DATA.areaNeeds.find(x => x.hazard === sos.hazard) || FC_DATA.areaNeeds[0]).id : null;
  const pts = (ptsArea && FC_DATA.dropPoints[ptsArea]) || { volunteers: [], shelters: [] };
  const targetLabel = sos ? 'คำร้อง SOS #' + sos.id + ' · ' + publicArea(sos.area) : a ? a.area + ' จ.' + a.prov : '';
  const D = destInfo(dest, pts, targetLabel);
  const aItems = a ? areaItems(fc, a) : [];
  const qty = (k, d) => setItems(s => ({ ...s, [k]: Math.max(0, (s[k] || 0) + d) }));
  const setQty = (k, n) => setItems(s => ({ ...s, [k]: Math.max(0, n) }));
  const needed = aItems.filter(it => it.type === type && it.gap > 0);
  const itemList = [...needed.map(it => it.k), ...(ITEM_LIST[type] || []).filter(k => !needed.some(it => it.k === k))];
  const given = Object.entries(items).filter(([, n]) => n);
  const totalItems = given.reduce((s, [, n]) => s + n, 0);
  const canNext = [!!(a || sos), !!type, type === 'money' ? amount > 0 : totalItems > 0, slip && (type === 'money' || !!D)][step];
  const provs = provinceSummary(fc);
  const sosTypes = sos ? sos.needs.map(n => NEED_TO_DONATE[n]) : [];

  const finish = () => {
    const title = type === 'money' ? `บริจาคเงิน ${amount.toLocaleString()} บาท` : given.map(([k, n]) => `${k.replace(/ \(.+\)/, '')} ${n}`).join(', ');
    const delivery = type === 'money' ? null : D;
    if (sos) fc.addDonation({ type, hazard: sos.hazard, title, area: publicArea(sos.area), reqId: sos.id, dest: delivery });
    else fc.addDonation({ type, hazard: a.hazard, title, area: a.area + ' จ.' + a.prov, areaId: a.id, given: type === 'money' ? null : Object.fromEntries(given), dest: delivery });
  };

  const titles = ['เลือกพื้นที่ที่จะช่วย', 'บริจาคแบบไหน?', type === 'money' ? 'จำนวนเงิน' : 'เลือกสิ่งของและจำนวน', type === 'money' ? 'โอนเงินและแนบสลิป' : 'ส่งของและแนบหลักฐาน'];
  const panel = <NeedsPanel sos={sos} a={a} type={type} items={type === 'money' ? null : items} amount={type === 'money' ? amount : 0} />;
  return (
    <div className="screen mid" style={{ background: '#fff' }}>
      <div className="apphead">
        <button className="iconbtn" onClick={() => step > start ? setStep(step - 1) : fc.back()} aria-label="ย้อนกลับ"><Icon name="ChevronLeft" size={26} color="var(--navy)" /></button>
        <div className="ttl">
          <div className="sub" style={{ fontWeight: 600, color: 'var(--orange-dk)' }}>ขั้นตอน {step + 1} จาก 4 · {titles[step]}</div>
          <div className="steps" style={{ marginTop: 6 }}>{[0, 1, 2, 3].map(i => <i key={i} style={{ background: i <= step ? 'var(--orange)' : undefined }} />)}</div>
        </div>
      </div>
      <div className="scroll pad" key={step}>
        <div className="donate-layout">
          <aside className="donate-side">{panel}</aside>
          <div className="fade-in donate-main">
            <h1 style={{ fontSize: 26, color: 'var(--navy)', margin: '4px 0 14px' }}>{titles[step]}</h1>

            {step === 0 && (
              <>
                <div className="filters flush" style={{ paddingBottom: 10, flexWrap: 'wrap' }}>
                  <button className={'fchip' + (!pickProv ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setPickProv(null)}>ทุกจังหวัด</button>
                  {provs.filter(p => p.areas.length).map(p => <button key={p.prov} className={'fchip' + (pickProv === p.prov ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setPickProv(p.prov)}>{p.prov} <span style={{ opacity: .7 }}>· ขาด {p.gap.toLocaleString()}</span></button>)}
                </div>
                <div className="stack">
                  {FC_DATA.areaNeeds.filter(x => !pickProv || x.prov === pickProv).sort((x, y) => RANK[y.level] - RANK[x.level]).map(x => {
                    const its = areaItems(fc, x).filter(i => i.gap > 0).sort((i, j) => j.gap - i.gap);
                    const on = area === x.id;
                    return (
                      <button key={x.id} className="card area-pick" aria-pressed={on} onClick={() => setArea(x.id)} style={{ textAlign: 'left', border: '2.5px solid ' + (on ? 'var(--orange)' : 'transparent'), display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="row" style={{ gap: 10 }}>
                          <HazardIcon type={x.hazard} size={38} iconSize={20} />
                          <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 16.5 }}>{x.area} จ.{x.prov}</b><p className="muted" style={{ fontSize: 13.5 }}>{FC_DATA.HAZARDS[x.hazard].short} · {x.people.toLocaleString()} คน · ต้องการ {its.length} รายการ</p></div>
                          {on ? <Icon name="CircleCheck" size={26} color="var(--orange)" /> : <span className={'chip ' + LEVEL[x.level][1]}>{LEVEL[x.level][0]}</span>}
                        </div>
                        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{its.slice(0, 3).map(i => <span key={i.k} className="chip chip-gray" style={{ fontWeight: 500 }}>{i.k.replace(/ \(.+\)/, '')} <b style={{ color: 'var(--red-dk)' }}>ขาด {i.gap.toLocaleString()}</b></span>)}</div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 1 && (
              <div className="grid-auto sm">
                {[...DONATE_TYPES].sort((x, y) => {
                  const n = (t) => t.id === 'money' ? 0.5 : sos ? (sosTypes.includes(t.id) ? 1 : 0) : aItems.filter(i => i.type === t.id && i.gap > 0).length;
                  return n(y) - n(x);
                }).map(d => {
                  const want = sos ? (sosTypes.includes(d.id) ? ['ผู้ประสบภัยขอ'] : []) : aItems.filter(i => i.type === d.id && i.gap > 0).map(i => i.k.replace(/ \(.+\)/, '') + ' ' + i.gap.toLocaleString());
                  return (
                    <button key={d.id} className="card" onClick={() => setType(d.id)} aria-pressed={type === d.id} style={{ display: 'flex', gap: 14, alignItems: 'center', border: '2.5px solid ' + (type === d.id ? 'var(--orange)' : 'transparent'), textAlign: 'left', opacity: d.id !== 'money' && !want.length ? .6 : 1 }}>
                      <span style={{ width: 50, height: 50, borderRadius: 15, background: d.color + '1F', color: d.color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={d.icon} size={26} /></span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 18 }}>บริจาค{d.label}</span>
                        <span style={{ display: 'block', fontSize: 13.5, lineHeight: 1.4, color: want.length ? 'var(--red-dk)' : 'var(--ink-3)' }}>
                          {d.id === 'money' ? 'ศูนย์ฯ จัดซื้อของที่ขาดมากที่สุดให้' : want.length ? 'ต้องการ: ' + want.join(', ') : 'พื้นที่นี้ยังไม่ขาด'}
                        </span>
                      </span>
                      {type === d.id && <Icon name="CircleCheck" size={26} color="var(--orange)" />}
                    </button>
                  );
                })}
              </div>
            )}

            {step === 2 && (type === 'money' ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  {[100, 300, 500, 1000, 2000, 5000].map(v => (
                    <button key={v} onClick={() => setAmount(v)} aria-pressed={amount === v} style={{ height: 62, borderRadius: 16, border: '2.5px solid ' + (amount === v ? 'var(--orange)' : 'var(--line)'), background: amount === v ? 'var(--orange-soft)' : '#fff', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 20 }}>{v.toLocaleString()}</button>
                  ))}
                </div>
                <label className="field-l" style={{ marginTop: 18 }} htmlFor="amt">หรือระบุเอง (บาท)</label>
                <input id="amt" className="input" inputMode="numeric" value={amount || ''} onChange={e => setAmount(+e.target.value.replace(/\D/g, '') || 0)} />
              </>
            ) : (
              <div className="card" style={{ padding: '2px 16px', boxShadow: 'none', border: '1.5px solid var(--line)' }}>
                {itemList.map(k => {
                  const it = aItems.find(i => i.k === k && i.gap > 0);
                  const n = items[k] || 0;
                  return (
                    <div key={k} className="list-i" style={{ flexWrap: 'wrap' }}>
                      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                        <div style={{ fontSize: 17, fontWeight: 600 }}>{k}</div>
                        {it ? <div style={{ marginTop: 6 }}><NeedBar it={it} adding={n} noName /></div>
                          : sos ? <span className="muted" style={{ fontSize: 13.5 }}>แนะนำ {sos.people} ชิ้น สำหรับ {sos.people} คน</span>
                          : <span className="muted" style={{ fontSize: 13.5 }}>ไม่อยู่ในรายการที่พื้นที่นี้ขาด</span>}
                        {it && n < it.gap && <button style={{ fontSize: 13.5, color: '#2B86B5', fontWeight: 600, marginTop: 4 }} onClick={() => setQty(k, it.gap)}>ใส่ให้ครบที่ขาด ({it.gap.toLocaleString()})</button>}
                      </div>
                      <div className="row" style={{ gap: 6 }}>
                        <button className="iconbtn" style={{ width: 40, height: 40, background: 'var(--sky-soft)', boxShadow: 'none' }} onClick={() => qty(k, -1)} aria-label="ลด"><Icon name="Minus" size={20} color="var(--navy)" /></button>
                        <input className="qty-in" inputMode="numeric" value={n} onChange={e => setQty(k, +e.target.value.replace(/\D/g, '') || 0)} aria-label={'จำนวน ' + k} />
                        <button className="iconbtn" style={{ width: 40, height: 40, background: 'var(--sky-soft)', boxShadow: 'none' }} onClick={() => qty(k, 1)} aria-label="เพิ่ม"><Icon name="Plus" size={20} color="var(--navy)" /></button>
                        <button className="iconbtn" style={{ width: 44, height: 40, background: 'var(--sky-soft)', boxShadow: 'none', fontFamily: 'var(--f-head)', fontWeight: 700, fontSize: 13, color: 'var(--navy)' }} onClick={() => qty(k, 10)} aria-label="เพิ่ม 10">+10</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            {step === 3 && (
              <>
                <div className="card" style={{ background: 'var(--green-soft)', boxShadow: 'none', marginBottom: 14 }}>
                  <p className="np-title" style={{ color: '#167A51' }}><Icon name="HeartHandshake" size={16} />สรุปสิ่งที่คุณช่วย</p>
                  <p style={{ fontSize: 15, marginTop: 6 }}>ให้: <b>{sos ? 'คำร้อง SOS #' + sos.id : a.area + ' จ.' + a.prov}</b></p>
                  {type === 'money' ? <p style={{ fontSize: 15 }}>เงิน <b>{amount.toLocaleString()} บาท</b> เพื่อจัดซื้อของที่ขาดมากที่สุด</p>
                    : <ul style={{ margin: '6px 0 0', paddingLeft: 20, fontSize: 15, lineHeight: 1.7 }}>{given.map(([k, n]) => { const it = aItems.find(i => i.k === k); return <li key={k}><b>{k} × {n.toLocaleString()}</b>{it && it.gap > 0 && <span className="muted"> — ขาด {it.gap.toLocaleString()} → {Math.max(0, it.gap - n) ? Math.max(0, it.gap - n).toLocaleString() : 'ครบ'}</span>}</li>; })}</ul>}
                  {type !== 'money' && <p className="row" style={{ fontSize: 15, marginTop: 8, gap: 6, alignItems: 'flex-start' }}><Icon name={D ? D.icon : 'Truck'} size={17} style={{ marginTop: 3 }} /><span>วิธีส่ง: {D ? <><b>{D.kind}</b>{D.name !== D.address && <> · {D.name}</>}<br /><span className="muted" style={{ fontSize: 14 }}>{D.address}</span></> : <span style={{ color: 'var(--orange-dk)' }}>ยังไม่ได้เลือก (เลือกด้านล่าง)</span>}</span></p>}
                </div>
                {type === 'money' ? (
                  <div className="card" style={{ boxShadow: 'none', border: '1.5px solid var(--line)', textAlign: 'center' }}>
                    <p className="muted" style={{ fontSize: 15 }}>สแกนเพื่อโอน · พร้อมเพย์</p>
                    <div style={{ width: 170, height: 170, margin: '12px auto', borderRadius: 14, background: 'repeating-conic-gradient(var(--navy) 0 25%, #fff 0 50%) 0 0 / 17px 17px', border: '10px solid #fff', outline: '1.5px solid var(--line)', position: 'relative' }}>
                      <span style={{ position: 'absolute', inset: '50%', width: 44, height: 44, transform: 'translate(-50%,-50%)', background: '#fff', borderRadius: 10, display: 'grid', placeItems: 'center' }}><Logo size={34} /></span>
                    </div>
                    <b style={{ fontFamily: 'var(--f-head)', fontSize: 28, color: 'var(--navy)' }}>฿{amount.toLocaleString()}</b>
                    <p style={{ fontSize: 15, marginTop: 4 }}>มูลนิธิ resQlink · {sos ? publicArea(sos.area) : a.area + ' จ.' + a.prov}</p>
                    <button className="btn btn-outline btn-sm" style={{ margin: '12px auto 0' }} onClick={() => fc.toast('คัดลอกเลขบัญชี 123-4-56789-0 แล้ว')}><Icon name="Copy" size={18} /> คัดลอกเลขบัญชี</button>
                  </div>
                ) : (
                  <DeliveryPicker dest={dest} setDest={setDest} pts={pts} targetLabel={targetLabel} type={type} />
                )}
                <label className="field-l" style={{ marginTop: 18 }}>{type === 'money' ? 'แนบสลิปโอนเงิน' : 'แนบรูปของ / ใบรับของ'}</label>
                {slip ? (
                  <div className="row" style={{ gap: 10 }}>
                    <PhotoPlaceholder label={type === 'money' ? 'สลิป.jpg' : 'ของบริจาค.jpg'} style={{ width: 96 }} />
                    <div style={{ flex: 1 }}><span className="chip chip-green"><Icon name="Check" size={14} stroke={3} />แนบแล้ว</span><br /><button style={{ color: '#2B86B5', fontWeight: 600, marginTop: 8 }} onClick={() => setSlip(false)}>เปลี่ยนรูป</button></div>
                  </div>
                ) : (
                  <button className="photo-slot" style={{ width: '100%' }} onClick={() => setSlip(true)}><Icon name="Upload" size={24} /> อัปโหลดรูป</button>
                )}
              </>
            )}
          </div>
        </div>
        <div style={{ height: 20 }} />
      </div>
      <div className="bar-bottom">
        <button className="btn btn-primary" disabled={!canNext} onClick={() => step < 3 ? setStep(step + 1) : finish()}>
          {step < 3 ? <>ถัดไป <Icon name="ArrowRight" size={22} /></> : <><Icon name="Check" size={22} /> ยืนยันการบริจาค</>}
        </button>
      </div>
    </div>
  );
}

function DonateTrackScreen() {
  const fc = useFC();
  const [open, setOpen] = useState(fc.donations[0] && fc.donations[0].id);
  return (
    <div className="screen mid">
      <AppHeader title="ติดตามการบริจาค" right={<BellButton />} />
      <div className="scroll pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 20 }}>
        {fc.donations.map(d => {
          const t = DONATE_TYPES.find(x => x.id === d.type) || DONATE_TYPES[0];
          const isOpen = open === d.id;
          return (
            <div key={d.id} className="card">
              <button style={{ width: '100%', textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center' }} onClick={() => setOpen(isOpen ? null : d.id)} aria-expanded={isOpen}>
                <span style={{ width: 46, height: 46, borderRadius: 14, background: t.color + '1F', color: t.color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={t.icon} size={24} /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontFamily: 'var(--f-head)', fontSize: 16, display: 'block' }}>{d.title}</b>
                  <span className="muted" style={{ fontSize: 14 }}>#{d.id} · {d.area} · {d.date}</span>
                </span>
                <Icon name={isOpen ? 'ChevronUp' : 'ChevronDown'} size={22} color="var(--ink-3)" />
              </button>
              <div className="row" style={{ marginTop: 12, gap: 6, flexWrap: 'wrap' }}>{d.hazard && <HazardChip type={d.hazard} />}{d.reqId && <span className="chip chip-red"><Icon name="Siren" size={14} />ให้คำร้อง #{d.reqId}</span>}<span className={'chip ' + (d.status === 3 ? 'chip-green' : 'chip-sky')}><span className="d" />{DTRACK_STEPS[d.status].label}</span></div>
              {d.dest && <p className="row" style={{ fontSize: 14, marginTop: 10, gap: 6, alignItems: 'flex-start', color: 'var(--ink-2)' }}><Icon name={d.dest.icon || 'Truck'} size={16} style={{ marginTop: 2 }} /><span><b>{d.dest.kind}</b>{d.dest.name !== d.dest.address && <> · {d.dest.name}</>}<br /><span className="muted" style={{ fontSize: 13.5 }}>{d.dest.address}</span></span></p>}
              {isOpen && (
                <div className="fade-in" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
                  <Timeline steps={DTRACK_STEPS} cur={d.status === 3 ? 4 : d.status} />
                  {d.status === 3 && (
                    <div style={{ marginTop: 14 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}><PhotoPlaceholder label="รูปส่งมอบ" style={{ aspectRatio: '4/3' }} /><PhotoPlaceholder label="รูปส่งมอบ" style={{ aspectRatio: '4/3' }} /></div>
                      {d.result && <p style={{ fontSize: 15, marginTop: 10 }}><b>ผลลัพธ์:</b> {d.result}</p>}
                    </div>
                  )}
                  {d.status < 3 && <button className="btn btn-soft btn-sm" style={{ width: '100%', marginTop: 14 }} onClick={() => fc.advanceDonation(d.id)}><Icon name="FastForward" size={20} /> จำลอง: สถานะถัดไป</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReportScreen() {
  const fc = useFC();
  const bars = [['อาหาร/น้ำ', 38, '#FF9F43'], ['เงิน', 26, '#22A06B'], ['หน้ากาก/ป้องกัน', 14, '#6C757D'], ['ยา', 10, '#E74C3C'], ['เสื้อผ้า/ผ้าห่ม', 8, '#48A9D6'], ['อุปกรณ์', 4, '#123B5D']];
  const byHz = [['flood', 3120], ['haze', 1850], ['landslide', 640], ['fire', 520], ['drought', 410], ['cold', 300]];
  const max = Math.max(...byHz.map(x => x[1]));
  return (
    <div className="screen">
      <AppHeader title="รายงานผลการช่วยเหลือ" sub="ข้อมูลรวมทุกภัยพิบัติ · 30 วันล่าสุด" right={<BellButton />} />
      <div className="scroll pad">
        <div className="stat-grid">
          {[['6,840', 'ครัวเรือนได้รับความช่วยเหลือ', 'var(--navy)'], ['฿3.9 ล้าน', 'ยอดบริจาครวม', 'var(--green)'], ['28,400', 'ชิ้นของที่ส่งมอบแล้ว', 'var(--orange-dk)'], ['91%', 'ส่งถึงภายใน 48 ชม.', '#2B86B5']].map(([n, l, c], i) => (
            <div key={i} className="card" style={{ padding: 14 }}>
              <div style={{ fontFamily: 'var(--f-head)', fontWeight: 700, fontSize: 26, color: c }}>{n}</div>
              <div className="muted" style={{ fontSize: 14, lineHeight: 1.35 }}>{l}</div>
            </div>
          ))}
        </div>
        <div className="two-col">
          <div>
            <div className="sec-h"><h3>ครัวเรือนที่ช่วยเหลือ ตามประเภทภัย</h3></div>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {byHz.map(([k, n]) => {
                const h = FC_DATA.HAZARDS[k];
                return (
                  <div key={k}>
                    <div className="row" style={{ justifyContent: 'space-between', fontSize: 15, marginBottom: 5 }}><span className="row" style={{ gap: 6 }}><Icon name={h.icon} size={16} color={h.color} />{h.label}</span><b>{n.toLocaleString()}</b></div>
                    <div className="progress"><i style={{ width: (n / max * 100) + '%', background: h.color }} /></div>
                  </div>
                );
              })}
            </div>
            <div className="sec-h"><h3>ประเภทการบริจาค</h3></div>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {bars.map(([l, p, c]) => (
                <div key={l}>
                  <div className="row" style={{ justifyContent: 'space-between', fontSize: 15, marginBottom: 5 }}><span>{l}</span><b>{p}%</b></div>
                  <div className="progress"><i style={{ width: p + '%', background: c }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="sec-h"><h3>เรื่องราวจากผู้รับ</h3></div>
            <div className="stack">
              <div className="card">
                <PhotoPlaceholder label="รูปการส่งมอบ ต.บางหลวง" style={{ aspectRatio: '16/9' }} />
                <p style={{ fontSize: 16, marginTop: 12, lineHeight: 1.55 }}>“ได้น้ำดื่มและข้าวสารมาทันเวลา ขอบคุณทุกคนที่ไม่ลืมพวกเรา”</p>
                <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>คุณสมศรี · น้ำท่วม อ.บางบาล</p>
              </div>
              <div className="card">
                <p style={{ fontSize: 16, lineHeight: 1.55 }}>“หน้ากาก N95 ที่ได้รับช่วยให้เด็ก ๆ ในโรงเรียนหายใจได้สะดวกขึ้นในช่วงฝุ่นหนัก”</p>
                <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>ครูวิภา · PM2.5 อ.แม่ริม</p>
              </div>
            </div>
            <button className="btn btn-outline" style={{ marginTop: 14 }} onClick={() => window.print()}><Icon name="Printer" size={20} /> พิมพ์ / บันทึกเป็น PDF</button>
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

Object.assign(window, { DonorHome, DonationCenter, DonateFlow, DonateTrackScreen, ReportScreen });
