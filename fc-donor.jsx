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

function DonorHome() {
  const fc = useFC();
  const latest = fc.donations[0];
  return (
    <div className="screen">
      <AppHeader title="สวัสดี คุณธนา" sub="ขอบคุณที่ร่วมช่วยเหลือผู้ประสบภัยทุกพื้นที่" right={<BellButton />} />
      <div className="scroll pad">
        <div className="two-col wide-r">
          <div className="sticky-col">
            <div className="card" style={{ background: 'var(--navy)', color: '#fff' }}>
              <p style={{ fontSize: 15, opacity: .85 }}>คุณช่วยเหลือไปแล้ว</p>
              <div className="row" style={{ alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                <b style={{ fontFamily: 'var(--f-head)', fontSize: 40 }}>18</b><span style={{ fontSize: 18 }}>ครอบครัว</span>
              </div>
              <p style={{ fontSize: 14, opacity: .75 }}>จากการบริจาค {fc.donations.length + 4} ครั้ง ใน 3 ภัยพิบัติ</p>
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => fc.tab('center')}><Icon name="HeartHandshake" size={22} /> บริจาคตอนนี้</button>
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
            <LiveSOSSection limit={3} />
            <div className="sec-h"><h3>พื้นที่ที่ต้องการด่วน</h3><button onClick={() => fc.tab('center')}>ดูทั้งหมด</button></div>
            <div className="stack">
              {FC_DATA.areaNeeds.filter(a => a.level === 'high').map(a => <AreaCard key={a.id} a={a} />)}
            </div>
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
  const items = full ? a.items : a.items.slice(0, 2);
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
        <div className="row" style={{ gap: 12, alignItems: 'flex-start', minWidth: 0, flex: '1 1 180px' }}>
          <HazardIcon type={a.hazard} size={42} iconSize={22} />
          <div><h4 style={{ fontSize: 18 }}>{a.area}</h4><p className="muted" style={{ fontSize: 14 }}>{FC_DATA.HAZARDS[a.hazard].short} · จ.{a.prov} · {a.people.toLocaleString()} คน</p></div>
        </div>
        <span className={'chip ' + LEVEL[a.level][1]}>{LEVEL[a.level][0]}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        {items.map(it => {
          const p = Math.round(it.got / it.need * 100);
          return (
            <div key={it.k}>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 15, marginBottom: 5 }}>
                <span>{it.k}</span><span className="muted" style={{ whiteSpace: 'nowrap' }}>ขาดอีก <b style={{ color: p < 40 ? 'var(--red-dk)' : 'var(--ink)' }}>{(it.need - it.got).toLocaleString()}</b></span>
              </div>
              <div className="progress"><i style={{ width: p + '%', background: p < 40 ? 'var(--red)' : p < 75 ? 'var(--orange)' : 'var(--green)' }} /></div>
            </div>
          );
        })}
      </div>
      <button className="btn btn-soft btn-sm" style={{ width: '100%', marginTop: 14 }} onClick={() => fc.go('donate', { area: a.id })}>ช่วยพื้นที่นี้</button>
    </div>
  );
}

function DonationCenter() {
  const fc = useFC();
  const [q, setQ] = useState('');
  const [lv, setLv] = useState('all');
  const [hz, setHz] = useState('all');
  const list = FC_DATA.areaNeeds.filter(a => (lv === 'all' || a.level === lv) && (hz === 'all' || a.hazard === hz) && (!q || (a.area + a.prov + a.items.map(i => i.k).join()).includes(q)));
  return (
    <div className="screen">
      <AppHeader title="ศูนย์รวมการบริจาค" sub={'พื้นที่ประสบภัย ' + FC_DATA.areaNeeds.length + ' แห่ง'} right={<BellButton />} />
      <div className="pad"><div className="search"><Icon name="Search" size={20} color="var(--ink-3)" /><input placeholder="ค้นหาพื้นที่ หรือสิ่งของ เช่น ผ้าห่ม, N95" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหา" /></div></div>
      <HazardFilter value={hz} onChange={setHz} options={areaHazards()} style={{ marginTop: 10 }} />
      <div className="filters" style={{ marginBottom: 10 }}>
        {[['all', 'ทุกระดับ'], ['high', 'ขาดแคลนมาก'], ['med', 'ขาดแคลน'], ['low', 'ใกล้ครบ']].map(([k, l]) => <button key={k} className={'fchip' + (lv === k ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setLv(k)}>{l}</button>)}
      </div>
      <div className="scroll pad" style={{ paddingBottom: 20 }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--orange-soft)', boxShadow: 'none', marginBottom: 12, flexWrap: 'wrap' }}>
          <Icon name="Sparkles" size={24} color="var(--orange-dk)" />
          <p style={{ flex: '1 1 200px', fontSize: 15 }}>ไม่แน่ใจ? <b>บริจาคเงิน</b> ให้ศูนย์ฯ จัดซื้อสิ่งที่ขาดแคลนที่สุดในแต่ละภัยให้</p>
          <button className="btn btn-primary btn-sm" onClick={() => fc.go('donate', { type: 'money' })}>บริจาค</button>
        </div>
        {fc.liveSOS.length > 0 && <div style={{ marginBottom: 8 }}><LiveSOSSection title="คำร้อง SOS จากผู้ประสบภัยตอนนี้" /></div>}
        <div className="sec-h"><h3>พื้นที่ประสบภัย</h3></div>
        {list.length === 0 && <div className="card muted" style={{ textAlign: 'center', padding: 30 }}>ไม่พบพื้นที่ที่ตรงกับการค้นหา</div>}
        <div className="grid-auto">
          {list.map(a => <AreaCard key={a.id} a={a} full />)}
        </div>
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

function DonateFlow() {
  const fc = useFC();
  // บริจาคให้คำร้อง SOS โดยตรง (มาจากปุ่ม "ช่วยคำร้องนี้")
  const sos = fc.params.req ? fc.liveSOS.find(r => r.id === fc.params.req) || fc.findRequest(fc.params.req) : null;
  const sosArea = sos && (FC_DATA.areaNeeds.find(x => x.hazard === sos.hazard) || {}).id;
  const [type, setType] = useState(fc.params.type || null);
  const [area, setArea] = useState(fc.params.area || sosArea || 'a1');
  const [amount, setAmount] = useState(500);
  const [items, setItems] = useState({});
  const [step, setStep] = useState(fc.params.type ? 1 : 0);
  const [slip, setSlip] = useState(false);
  const [method, setMethod] = useState('dropoff');
  const a = FC_DATA.areaNeeds.find(x => x.id === area);
  const qty = (k, d) => setItems(s => ({ ...s, [k]: Math.max(0, (s[k] || 0) + d) }));
  const itemList = ITEM_LIST[type] || [];
  const totalItems = Object.values(items).reduce((s, n) => s + n, 0);
  const canNext = step === 0 ? !!type : step === 1 ? (type === 'money' ? amount > 0 : totalItems > 0) : slip;

  const finish = () => {
    const title = type === 'money' ? `บริจาคเงิน ${amount.toLocaleString()} บาท` : Object.entries(items).filter(([, n]) => n).map(([k, n]) => `${k.replace(/ \(.+\)/, '')} ${n}`).join(', ');
    if (sos) fc.addDonation({ type, hazard: sos.hazard, title, area: publicArea(sos.area), reqId: sos.id });
    else fc.addDonation({ type, hazard: a.hazard, title, area: a.area });
  };

  const titles = ['บริจาคแบบไหน?', type === 'money' ? 'จำนวนเงิน' : 'เลือกสิ่งของ', type === 'money' ? 'โอนเงินและแนบสลิป' : 'ส่งของและแนบหลักฐาน'];
  return (
    <div className="screen narrow" style={{ background: '#fff' }}>
      <div className="apphead">
        <button className="iconbtn" onClick={() => step > (fc.params.type ? 1 : 0) ? setStep(step - 1) : fc.back()} aria-label="ย้อนกลับ"><Icon name="ChevronLeft" size={26} color="var(--navy)" /></button>
        <div className="ttl">
          <div className="sub" style={{ fontWeight: 600, color: 'var(--orange-dk)' }}>ขั้นตอน {step + 1} จาก 3</div>
          <div className="steps" style={{ marginTop: 6 }}>{[0, 1, 2].map(i => <i key={i} style={{ background: i <= step ? 'var(--orange)' : undefined }} />)}</div>
        </div>
      </div>
      <div className="scroll pad" key={step}>
        <div className="fade-in">
          {sos && (
            <div className="card" style={{ marginTop: 6, background: 'var(--red-soft)', boxShadow: 'none', display: 'flex', gap: 12, alignItems: 'center' }}>
              <HazardIcon type={sos.hazard} size={42} iconSize={22} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontFamily: 'var(--f-head)', fontSize: 15.5 }}>บริจาคให้คำร้อง SOS #{sos.id}</b>
                <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>ต้องการ {sos.needs.map(n => (FC_DATA.NEEDS[n] || FC_DATA.NEEDS.other).short).join(', ')} · {sos.people} คน · {publicArea(sos.area)}</p>
              </div>
            </div>
          )}
          <h1 style={{ fontSize: 26, color: 'var(--navy)', margin: '6px 0 16px' }}>{titles[step]}</h1>

          {step === 0 && (
            <div className="grid-auto sm">
              {DONATE_TYPES.map(d => (
                <button key={d.id} className="card" onClick={() => setType(d.id)} aria-pressed={type === d.id} style={{ display: 'flex', gap: 14, alignItems: 'center', border: '2.5px solid ' + (type === d.id ? 'var(--orange)' : 'transparent'), textAlign: 'left' }}>
                  <span style={{ width: 50, height: 50, borderRadius: 15, background: d.color + '1F', color: d.color, display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={d.icon} size={26} /></span>
                  <span style={{ flex: 1, fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 18 }}>บริจาค{d.label}</span>
                  {type === d.id && <Icon name="CircleCheck" size={26} color="var(--orange)" />}
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <>
              {!sos && <label className="field-l">ส่งให้พื้นที่</label>}
              <div className="filters" style={{ padding: 0, marginBottom: 20, flexWrap: 'wrap', display: sos ? 'none' : undefined }}>
                {FC_DATA.areaNeeds.map(x => {
                  const h = FC_DATA.HAZARDS[x.hazard];
                  return <button key={x.id} className={'fchip' + (area === x.id ? ' on' : '')} onClick={() => setArea(x.id)}><Icon name={h.icon} size={16} color={area === x.id ? '#fff' : h.color} />{x.area} {x.prov.length < 10 ? x.prov : ''}</button>;
                })}
              </div>
              {type === 'money' ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                    {[100, 300, 500, 1000, 2000, 5000].map(v => (
                      <button key={v} onClick={() => setAmount(v)} aria-pressed={amount === v} style={{ height: 62, borderRadius: 16, border: '2.5px solid ' + (amount === v ? 'var(--orange)' : 'var(--line)'), background: amount === v ? 'var(--orange-soft)' : '#fff', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 20 }}>{v.toLocaleString()}</button>
                    ))}
                  </div>
                  <label className="field-l" style={{ marginTop: 18 }} htmlFor="amt">หรือระบุเอง (บาท)</label>
                  <input id="amt" className="input" inputMode="numeric" value={amount || ''} onChange={e => setAmount(+e.target.value.replace(/\D/g, '') || 0)} />
                  <div className="card" style={{ marginTop: 16, background: 'var(--green-soft)', boxShadow: 'none', display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Icon name="Package" size={24} color="var(--green)" />
                    <p style={{ fontSize: 15 }}>{amount.toLocaleString()} บาท ≈ ถุงยังชีพ <b>{Math.max(0, Math.floor(amount / 250))} ชุด</b> สำหรับผู้ประสบภัย{FC_DATA.HAZARDS[a.hazard].short}</p>
                  </div>
                </>
              ) : (
                <div className="card" style={{ padding: '2px 16px', boxShadow: 'none', border: '1.5px solid var(--line)' }}>
                  {itemList.map(k => {
                    const need = a.items.find(i => i.k.split(' ')[0] === k.split(' ')[0]);
                    return (
                      <div key={k} className="list-i">
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 17, fontWeight: 600 }}>{k}</div>
                          {need && <span className="chip chip-red" style={{ marginTop: 4, height: 24, fontSize: 12 }}>พื้นที่นี้ต้องการ</span>}
                        </div>
                        <div className="row" style={{ gap: 6 }}>
                          <button className="iconbtn" style={{ width: 42, height: 42, background: 'var(--sky-soft)', boxShadow: 'none' }} onClick={() => qty(k, -1)} aria-label="ลด"><Icon name="Minus" size={20} color="var(--navy)" /></button>
                          <span style={{ minWidth: 34, textAlign: 'center', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 20 }}>{items[k] || 0}</span>
                          <button className="iconbtn" style={{ width: 42, height: 42, background: 'var(--sky-soft)', boxShadow: 'none' }} onClick={() => qty(k, 1)} aria-label="เพิ่ม"><Icon name="Plus" size={20} color="var(--navy)" /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <>
              {type === 'money' ? (
                <div className="card" style={{ boxShadow: 'none', border: '1.5px solid var(--line)', textAlign: 'center' }}>
                  <p className="muted" style={{ fontSize: 15 }}>สแกนเพื่อโอน · พร้อมเพย์</p>
                  <div style={{ width: 170, height: 170, margin: '12px auto', borderRadius: 14, background: 'repeating-conic-gradient(var(--navy) 0 25%, #fff 0 50%) 0 0 / 17px 17px', border: '10px solid #fff', outline: '1.5px solid var(--line)', position: 'relative' }}>
                    <span style={{ position: 'absolute', inset: '50%', width: 44, height: 44, transform: 'translate(-50%,-50%)', background: '#fff', borderRadius: 10, display: 'grid', placeItems: 'center' }}><Logo size={34} /></span>
                  </div>
                  <b style={{ fontFamily: 'var(--f-head)', fontSize: 28, color: 'var(--navy)' }}>฿{amount.toLocaleString()}</b>
                  <p style={{ fontSize: 15, marginTop: 4 }}>มูลนิธิ resQlink · {a.area} จ.{a.prov}</p>
                  <button className="btn btn-outline btn-sm" style={{ margin: '12px auto 0' }} onClick={() => fc.toast('คัดลอกเลขบัญชี 123-4-56789-0 แล้ว')}><Icon name="Copy" size={18} /> คัดลอกเลขบัญชี</button>
                </div>
              ) : (
                <>
                  <div className="seg">
                    <button className={method === 'dropoff' ? 'on' : ''} onClick={() => setMethod('dropoff')}>นำไปส่งเอง</button>
                    <button className={method === 'pickup' ? 'on' : ''} onClick={() => setMethod('pickup')}>ให้อาสามารับ</button>
                  </div>
                  <div className="card" style={{ marginTop: 12, boxShadow: 'none', border: '1.5px solid var(--line)', display: 'flex', gap: 12 }}>
                    <Icon name={method === 'dropoff' ? 'Warehouse' : 'Truck'} size={26} color="var(--navy)" />
                    <div style={{ fontSize: 16 }}>
                      {method === 'dropoff' ? <><b>ศูนย์รับบริจาค ศาลากลางจังหวัด{a.prov}</b><p className="muted" style={{ fontSize: 15 }}>เปิด 08:00–20:00 ทุกวัน</p></>
                        : <><b>อาสาจะไปรับที่บ้านคุณ</b><p className="muted" style={{ fontSize: 15 }}>ภายใน 24 ชม. (สำหรับของ 10 ชิ้นขึ้นไป)</p></>}
                    </div>
                  </div>
                </>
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
        <div style={{ height: 20 }} />
      </div>
      <div className="bar-bottom">
        <button className="btn btn-primary" disabled={!canNext} onClick={() => step < 2 ? setStep(step + 1) : finish()}>
          {step < 2 ? <>ถัดไป <Icon name="ArrowRight" size={22} /></> : <><Icon name="Check" size={22} /> ยืนยันการบริจาค</>}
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
