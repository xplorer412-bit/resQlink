// Victim screens: Home, SOS Request, Tracking

const TRACK_STEPS = [
  { icon: 'Send', label: 'ส่งคำร้องแล้ว', desc: 'ระบบได้รับตำแหน่งของคุณ', time: '10:42' },
  { icon: 'Clock', label: 'รอรับเรื่อง', desc: 'กำลังหาอาสาสมัครใกล้คุณ', time: '10:43' },
  { icon: 'Navigation', label: 'กำลังดำเนินการ', desc: 'คุณธนา กำลังเดินทางมา', time: '10:51' },
  { icon: 'HeartHandshake', label: 'ช่วยเหลือสำเร็จ', desc: 'ขอให้ปลอดภัยครับ', time: '11:20' },
];
const STATUS_LABEL = ['ส่งแล้ว', 'รอรับเรื่อง', 'กำลังดำเนินการ', 'ช่วยเหลือสำเร็จ'];
const STATUS_CHIP = ['chip-gray', 'chip-orange', 'chip-sky', 'chip-green'];

// แบนเนอร์เตือนภัยที่กำลังเกิด (วนอัตโนมัติ)
function AlertCarousel() {
  const fc = useFC();
  const list = RQL_DATA.ACTIVE_HAZARDS;
  const [i, setI] = useState(0);
  // หยุดหมุนเมื่อผู้ใช้ชี้/โฟกัสอยู่ เลือกเอง หรือตั้งค่าลดการเคลื่อนไหว (WCAG 2.2.2)
  const [hold, setHold] = useState(false);
  const [picked, setPicked] = useState(false);
  const reduce = useMedia('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    if (hold || picked || reduce) return;
    const t = setInterval(() => setI(x => (x + 1) % list.length), 6000);
    return () => clearInterval(t);
  }, [hold, picked, reduce]);
  const a = list[i]; const h = RQL_DATA.HAZARDS[a.hazard];
  const holdOn = () => setHold(true), holdOff = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); };
  return (
    <div role="region" aria-roledescription="carousel" aria-label="เตือนภัยในพื้นที่"
      onMouseEnter={holdOn} onMouseLeave={() => setHold(false)} onFocus={holdOn} onBlur={holdOff}>
      <button className="alert-banner" onClick={() => fc.go('guide', { h: a.hazard, phase: 'during' })}>
        <span style={{ width: 44, height: 44, borderRadius: 8, background: 'var(--on-dark-1)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={h.icon} size={24} /></span>
        <span key={i} className="fade-in" style={{ flex: 1, fontSize: 15, lineHeight: 1.35 }} aria-live={hold || picked ? 'polite' : 'off'}><b>{a.title}</b><br />{a.body}</span>
        <span className="row tablet-up" style={{ gap: 4, fontFamily: 'var(--f-head)', fontWeight: 500, fontSize: 14, whiteSpace: 'nowrap' }}>วิธีรับมือ<Icon name="ChevronRight" size={20} /></span>
        <span className="mobile-only"><Icon name="ChevronRight" size={22} /></span>
      </button>
      <div className="alert-dots">{list.map((x, k) => (
        <button key={k} className={k === i ? 'on' : ''} aria-current={k === i ? 'true' : undefined}
          aria-label={'เตือนภัยที่ ' + (k + 1) + ' จาก ' + list.length + ': ' + x.title}
          onClick={() => { setI(k); setPicked(true); }}><i /></button>
      ))}</div>
    </div>
  );
}

function SOSHero() {
  const fc = useFC();
  return (
    <div className="card" style={{ marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '32px 16px 20px' }}>
      <button className="sos-btn" onClick={() => fc.go('sos')} aria-label="ขอความช่วยเหลือฉุกเฉิน">
        <span className="sos-disc">
          <span style={{ fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 48, lineHeight: 1, letterSpacing: '.02em' }}>SOS</span>
          <span style={{ fontFamily: 'var(--f-head)', fontWeight: 500, fontSize: 16, marginTop: 8, opacity: .92 }}>ขอความช่วยเหลือ</span>
        </span>
      </button>
      <p style={{ fontSize: 16, color: 'var(--ink-2)', marginTop: 20, textAlign: 'center' }}>ใช้ได้กับทุกภัย · กดปุ่มเพื่อแจ้งเหตุ ใช้เวลาไม่ถึง 1 นาที</p>
      <div className="sos-quick">
        <a className="btn btn-outline btn-sm" href="tel:1784"><Icon name="Phone" size={18} /> <span className="tel">1784</span></a>
        <a className="btn btn-outline btn-sm" href="tel:1669"><Icon name="Ambulance" size={18} /> <span className="tel">1669</span></a>
        <button className="btn btn-outline btn-sm" onClick={() => fc.toast('ศูนย์พักพิงใกล้สุด: รร.บางบาลวิทยา 2.1 กม.')}><Icon name="House" size={18} /> ที่พักพิง</button>
      </div>
    </div>
  );
}

function MyRequestCard() {
  const fc = useFC();
  const req = fc.myRequest;
  if (!req) return (
    <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', color: 'var(--ink-2)' }}>
      <Icon name="ClipboardCheck" size={28} color="var(--ink-3)" />
      <p style={{ fontSize: 16 }}>ยังไม่มีคำร้อง ถ้าต้องการความช่วยเหลือ กดปุ่ม SOS ได้เลย</p>
    </div>
  );
  return (
    <button className="card" style={{ width: '100%', textAlign: 'left' }} onClick={() => fc.tab('track')}>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <span className="row" style={{ gap: 8 }}><HazardChip type={req.hazard} /><span className="muted" style={{ fontSize: 14 }}>#{req.id}</span></span>
        <span className={'chip ' + STATUS_CHIP[req.status]}><span className="d" />{STATUS_LABEL[req.status]}</span>
      </div>
      <div className="row" style={{ marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
        {req.needs.map(n => <span key={n} className="row" style={{ gap: 6, fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 16 }}><NeedIcon type={n} size={34} iconSize={18} />{RQL_DATA.NEEDS[n].short}</span>)}
      </div>
      <div className="steps" style={{ marginTop: 14 }}>
        {[0, 1, 2, 3].map(i => <i key={i} style={{ background: i <= req.status ? (req.status === 3 ? 'var(--green)' : 'var(--orange)') : undefined }} />)}
      </div>
      <p style={{ marginTop: 10, fontSize: 15, color: 'var(--ink-2)' }}>{TRACK_STEPS[req.status].desc}</p>
    </button>
  );
}

function VictimHome() {
  const fc = useFC();
  return (
    <div className="screen">
      <AppHeader title="ต.บางหลวง อ.บางบาล" sub={<span className="row" style={{ gap: 4 }}><Icon name="MapPin" size={14} /> จ.พระนครศรีอยุธยา · ตำแหน่งของคุณ</span>} right={<BellButton />} />
      <div className="scroll pad">
        <div className="two-col wide-r">
          <div className="sticky-col">
            <AlertCarousel />
            <SOSHero />
          </div>
          <div>
            <div className="sec-h"><h3>คำร้องของฉัน</h3>{fc.myRequest && <button onClick={() => fc.tab('track')}>ดูทั้งหมด</button>}</div>
            <MyRequestCard />
            <div className="sec-h"><h3>คู่มือรับมือภัย</h3><button onClick={() => fc.tab('guides')}>ดูทุกภัย</button></div>
            <GuideQuickRow />
            <div className="sec-h"><h3>ข่าวที่คุณติดตาม</h3><button onClick={() => fc.tab('feed')}>ดูฟีดข่าว</button></div>
            <FeedMini limit={3} />
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

function SOSScreen() {
  const fc = useFC();
  const [step, setStep] = useState(0);
  const [hazard, setHazard] = useState(null);
  const [needs, setNeeds] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [people, setPeople] = useState(1);
  const [flags, setFlags] = useState([]);
  const [photo, setPhoto] = useState(false);
  const [sending, setSending] = useState(null);
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);
  const H = hazard && RQL_DATA.HAZARDS[hazard];

  const send = (quick) => {
    const h = quick ? (hazard || 'other') : hazard;
    setSending(h);
    setTimeout(() => fc.submitRequest({ hazard: h, needs: quick ? ['rescue'] : needs, people, flags, photo }), 1600);
  };

  if (sending) {
    const g = RQL_GUIDES[sending] || RQL_GUIDES.other;
    const tip = g.phases.during[0];
    return (
      <div className="screen" style={{ background: 'var(--red)', color: '#fff', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 30 }}>
        <div className="sos-wrap" style={{ width: 140, height: 140 }}>
          <span className="sos-ring live" style={{ background: '#fff' }} /><span className="sos-ring live r2" style={{ background: '#fff' }} />
          <span style={{ position: 'relative', width: 110, height: 110, borderRadius: '50%', background: '#fff', color: 'var(--red)', display: 'grid', placeItems: 'center' }}><Icon name="Send" size={46} /></span>
        </div>
        <h1 style={{ fontSize: 26, marginTop: 30 }}>กำลังส่งคำร้อง...</h1>
        <p style={{ fontSize: 17, opacity: .9, marginTop: 8 }}>อยู่ในที่ปลอดภัย และเปิดโทรศัพท์ไว้</p>
        <div style={{ marginTop: 24, background: 'var(--on-dark-1)', borderRadius: 18, padding: 14, maxWidth: 460, width: '100%', textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ width: 120, flex: 'none' }}><GuideArt step={tip} hazard={sending} /></div>
          <div><b style={{ fontFamily: 'var(--f-head)', fontSize: 17 }}>ระหว่างรอ: {tip[0]}</b><p style={{ fontSize: 14, opacity: .92, marginTop: 4, lineHeight: 1.45 }}>{tip[1]}</p></div>
        </div>
      </div>
    );
  }

  const titles = ['เกิดเหตุอะไร?', 'ต้องการความช่วยเหลืออะไร?', 'มีกี่คน?', 'ตรวจสอบแล้วส่ง'];
  const needKeys = H && !showAll ? H.needs : Object.keys(RQL_DATA.NEEDS);
  const canNext = step === 0 ? !!hazard : step === 1 ? needs.length > 0 : true;
  return (
    <div className="screen narrow" style={{ background: '#fff' }}>
      <div className="apphead">
        <button className="iconbtn" onClick={() => step ? setStep(step - 1) : fc.back()} aria-label="ย้อนกลับ"><Icon name={step ? 'ChevronLeft' : 'X'} size={26} color="var(--navy)" /></button>
        <div className="ttl">
          <div className="sub" style={{ fontWeight: 600, color: 'var(--red)' }}>ขั้นตอน {step + 1} จาก 4 {H && step > 0 && <>· {H.label}</>}</div>
          <div className="steps" style={{ marginTop: 6 }}>{[0, 1, 2, 3].map(i => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
        </div>
      </div>
      <div className="scroll pad" key={step}>
        <div className="fade-in">
          <h1 style={{ fontSize: 26, color: 'var(--navy)', margin: '6px 0 4px' }}>{titles[step]}</h1>

          {step === 0 && (
            <>
              <p style={{ fontSize: 16, color: 'var(--ink-2)', marginBottom: 16 }}>เลือกภัยที่เกิดขึ้น เพื่อส่งทีมที่เหมาะสม</p>
              <div className="tiles">
                {RQL_DATA.HAZARD_KEYS.map(k => {
                  const h = RQL_DATA.HAZARDS[k];
                  return (
                    <button key={k} className={'tile' + (hazard === k ? ' on' : '')} onClick={() => { setHazard(k); setNeeds([]); setShowAll(false); }} aria-pressed={hazard === k}>
                      <span className="ti" style={{ background: h.color + '1F', color: h.color }}><Icon name={h.icon} size={26} /></span>
                      <span className="tl">{h.label}</span>
                      {hazard === k && <span className="ck"><Icon name="Check" size={16} stroke={3.2} /></span>}
                    </button>
                  );
                })}
              </div>
              <button onClick={() => send(true)} style={{ width: '100%', marginTop: 16, padding: 14, borderRadius: 12, background: 'var(--red-soft)', color: 'var(--red-dk)', display: 'flex', gap: 10, alignItems: 'center', textAlign: 'left' }}>
                <Icon name="Zap" size={24} />
                <span style={{ flex: 1 }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 16 }}>ไม่มีเวลา? ส่งตำแหน่งทันที</b><br /><span style={{ fontSize: 14 }}>ข้ามขั้นตอน ส่ง SOS พร้อม GPS เลย</span></span>
                <Icon name="ChevronRight" size={22} />
              </button>
            </>
          )}

          {step === 1 && (
            <>
              <p style={{ fontSize: 16, color: 'var(--ink-2)', marginBottom: 16 }}>เลือกได้มากกว่า 1 ข้อ · แสดงรายการที่พบบ่อยใน{H.short}</p>
              <div className="tiles">
                {needKeys.map(k => {
                  const n = RQL_DATA.NEEDS[k];
                  return (
                    <button key={k} className={'tile' + (needs.includes(k) ? ' on' : '')} onClick={() => toggle(needs, setNeeds, k)} aria-pressed={needs.includes(k)}>
                      <span className="ti" style={{ background: n.color + '1F', color: n.color }}><Icon name={n.icon} size={26} /></span>
                      <span className="tl">{n.label}</span>
                      {needs.includes(k) && <span className="ck"><Icon name="Check" size={16} stroke={3.2} /></span>}
                    </button>
                  );
                })}
              </div>
              {!showAll && <button className="btn btn-soft btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={() => setShowAll(true)}><Icon name="Plus" size={18} /> ดูความช่วยเหลือทั้งหมด</button>}
            </>
          )}

          {step === 2 && (
            <>
              <p style={{ fontSize: 16, color: 'var(--ink-2)', marginBottom: 18 }}>รวมตัวคุณเองด้วย</p>
              <div className="card counter" style={{ boxShadow: 'none', background: 'var(--bg)' }}>
                <button onClick={() => setPeople(Math.max(1, people - 1))} aria-label="ลด"><Icon name="Minus" size={30} stroke={2.6} /></button>
                <div style={{ textAlign: 'center' }}><div className="n">{people}</div><div className="muted" style={{ fontSize: 16, marginTop: -4 }}>คน</div></div>
                <button onClick={() => setPeople(people + 1)} aria-label="เพิ่ม"><Icon name="Plus" size={30} stroke={2.6} /></button>
              </div>
              <label className="field-l" style={{ marginTop: 22 }}>มีกลุ่มเปราะบางหรือผู้บาดเจ็บไหม? (ถ้ามี)</label>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                {['ผู้สูงอายุ', 'เด็กเล็ก', 'ผู้บาดเจ็บ', 'ผู้ป่วยติดเตียง', 'หญิงตั้งครรภ์', 'ผู้พิการ', 'ติดค้างในอาคาร', 'สัตว์เลี้ยง'].map(f => (
                  <button key={f} className={'fchip' + (flags.includes(f) ? ' on' : '')} onClick={() => toggle(flags, setFlags, f)}>
                    {flags.includes(f) && <Icon name="Check" size={16} stroke={3} />}{f}
                  </button>
                ))}
              </div>
              <label className="field-l" style={{ marginTop: 22 }}>รูปสถานการณ์ (ไม่บังคับ)</label>
              {photo ? (
                <div style={{ display: 'flex', gap: 10 }}>
                  <PhotoPlaceholder label="รูปถ่าย.jpg" style={{ width: 96 }} />
                  <button className="photo-slot" style={{ width: 96, minHeight: 96 }} onClick={() => setPhoto(false)} aria-label="ลบรูป"><Icon name="Trash2" size={22} /></button>
                </div>
              ) : (
                <button className="photo-slot" style={{ width: '100%' }} onClick={() => setPhoto(true)}><Icon name="Camera" size={26} /> ถ่ายรูป / เลือกรูป</button>
              )}
            </>
          )}

          {step === 3 && (
            <>
              <div className="map" style={{ height: 168, borderRadius: 12, marginTop: 12 }}>
                <MapZones items={[{ id: 'me', hazard, x: 50, y: 50 }]} scale={1.6} />
                <div className="me-dot" style={{ left: '50%', top: '52%' }} />
                <span className="chip chip-navy" style={{ position: 'absolute', left: 10, bottom: 10 }}><Icon name="LocateFixed" size={14} /> GPS แม่นยำ 8 ม.</span>
              </div>
              <div className="card" style={{ marginTop: 12, boxShadow: 'none', background: 'var(--bg)', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="row"><HazardIcon type={hazard} size={34} iconSize={20} /><span style={{ fontSize: 16, fontWeight: 600 }}>{H.label}</span></div>
                <div className="row"><Icon name="MapPin" size={22} color="var(--ink-3)" /><span style={{ fontSize: 16, flex: 1 }}><b>12/3 ม.4 ต.บางหลวง</b><br /><span className="muted">อ.บางบาล จ.พระนครศรีอยุธยา</span></span></div>
                <div className="row" style={{ alignItems: 'flex-start' }}><Icon name="LifeBuoy" size={22} color="var(--ink-3)" />
                  <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{needs.map(n => <span key={n} className="chip chip-gray">{RQL_DATA.NEEDS[n].short}</span>)}</span>
                </div>
                <div className="row"><Icon name="Users" size={22} color="var(--ink-3)" /><span style={{ fontSize: 16 }}><b>{people} คน</b>{flags.length > 0 && <span className="muted"> · {flags.join(', ')}</span>}</span></div>
                {photo && <div className="row"><Icon name="Image" size={22} color="var(--ink-3)" /><span style={{ fontSize: 16 }}>แนบรูป 1 รูป</span></div>}
              </div>
              <p className="muted" style={{ fontSize: 14, marginTop: 12, textAlign: 'center' }}>เบอร์ติดต่อ 081-234-5678 จะถูกส่งให้อาสาสมัคร · สายด่วน{H.short} <a className="tel" href={'tel:' + H.hotline[0]} style={{ color: 'var(--red-dk)' }}>{H.hotline[0]}</a></p>
            </>
          )}
        </div>
        <div style={{ height: 20 }} />
      </div>
      <div className="bar-bottom">
        {step < 3 ? (
          <button className="btn btn-red" disabled={!canNext} onClick={() => setStep(step + 1)}>
            ถัดไป <Icon name="ArrowRight" size={22} />
          </button>
        ) : (
          <button className="btn btn-red" style={{ minHeight: 64, fontSize: 20 }} onClick={() => send(false)}>
            <Icon name="Siren" size={26} /> ส่งขอความช่วยเหลือ
          </button>
        )}
      </div>
    </div>
  );
}

function TrackScreen() {
  const fc = useFC();
  const req = fc.myRequest;
  if (!req) return (
    <div className="screen">
      <AppHeader title="ติดตามคำร้อง" right={<BellButton />} />
      <div className="scroll pad" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 14 }}>
        <Icon name="ClipboardList" size={56} color="var(--ink-3)" stroke={1.5} />
        <p style={{ fontSize: 18, color: 'var(--ink-2)' }}>ยังไม่มีคำร้อง</p>
        <button className="btn btn-red" style={{ width: 'auto' }} onClick={() => fc.go('sos')}><Icon name="Siren" size={22} /> ขอความช่วยเหลือ</button>
      </div>
    </div>
  );
  const done = req.status === 3;
  const g = RQL_GUIDES[req.hazard] || RQL_GUIDES.other;
  return (
    <div className="screen">
      <AppHeader title="ติดตามคำร้อง" sub={'#' + req.id + ' · ส่งเมื่อ ' + new Date(req.at || Date.now()).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'} right={<BellButton />} />
      <div className="scroll pad">
        <div className="two-col">
          <div>
            <div className="card" style={{ background: done ? 'var(--green)' : 'var(--navy)', color: '#fff', display: 'flex', gap: 14, alignItems: 'center' }}>
              <span style={{ width: 54, height: 54, borderRadius: 16, background: 'var(--on-dark-1)', display: 'grid', placeItems: 'center', flex: 'none' }}>
                <Icon name={TRACK_STEPS[req.status].icon} size={28} />
              </span>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, opacity: .8 }}>สถานะตอนนี้</p>
                <h2 style={{ fontSize: 23 }}>{STATUS_LABEL[req.status]}</h2>
              </div>
              {req.status === 2 && <div style={{ textAlign: 'right' }}><p style={{ fontSize: 13, opacity: .8 }}>ถึงในอีก</p><b style={{ fontFamily: 'var(--f-head)', fontSize: 22 }}>~12 นาที</b></div>}
            </div>

            {req.status >= 2 && (
              <div className="card fade-in" style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ width: 50, height: 50, borderRadius: '50%', background: 'var(--sky-soft)', color: 'var(--navy)', display: 'grid', placeItems: 'center', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 20, flex: 'none' }}>ธ</span>
                <div style={{ flex: 1 }}>
                  <b style={{ fontFamily: 'var(--f-head)', fontSize: 17 }}>คุณธนา ใจกล้า</b>
                  <p className="muted" style={{ fontSize: 14 }}>อาสากู้ภัย · {req.hazard === 'flood' ? 'เรือท้องแบน' : 'รถกู้ภัย'}</p>
                </div>
                <button className="iconbtn" style={{ background: 'var(--green)', boxShadow: 'none' }} onClick={() => fc.toast('กำลังโทรหาอาสาสมัคร...')} aria-label="โทร"><Icon name="Phone" size={22} color="#fff" /></button>
              </div>
            )}

            <div className="card" style={{ marginTop: 12 }}>
              <Timeline steps={TRACK_STEPS.map((s, i) => i < 2 ? { ...s, time: new Date((req.at || Date.now()) + i * 60000).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) } : { ...s, time: undefined })} cur={done ? 4 : req.status} />
            </div>

            <div className="card" style={{ marginTop: 12 }}>
              <h4 style={{ fontSize: 16, marginBottom: 10 }}>รายละเอียดคำร้อง</h4>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}><HazardChip type={req.hazard} full />{req.needs.map(n => <span key={n} className="chip chip-gray">{RQL_DATA.NEEDS[n].short}</span>)}<span className="chip chip-gray">{req.people} คน</span>{req.flags.map(f => <span key={f} className="chip chip-gray">{f}</span>)}</div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
              {!done ? (
                req.remote ? <div className="card" style={{ boxShadow: 'none', background: 'var(--sky-soft)', display: 'flex', gap: 10, alignItems: 'center' }}><span className="live"><i />ออนไลน์</span><span style={{ fontSize: 15 }}>อาสาสมัครทุกเครื่องเห็นคำร้องนี้ สถานะจะอัปเดตอัตโนมัติ</span></div> : <button className="btn btn-soft btn-sm" style={{ width: '100%' }} onClick={fc.advanceRequest}><Icon name="FastForward" size={20} /> จำลอง: สถานะถัดไป</button>
              ) : (
                <button className="btn btn-green" onClick={fc.confirmHelped}><Icon name="ThumbsUp" size={22} /> ยืนยันว่าได้รับความช่วยเหลือแล้ว</button>
              )}
              {!done && <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => { fc.cancelRequest(); }}>ยกเลิกคำร้อง (ปลอดภัยแล้ว)</button>}
            </div>
          </div>
          <div>
            <div className="sec-h"><h3>ระหว่างรอความช่วยเหลือ</h3><button onClick={() => fc.go('guide', { h: req.hazard, phase: 'during' })}>คู่มือเต็ม</button></div>
            <div className="stack">
              {g.phases.during.slice(0, 2).map((s, i) => <GuideStepCard key={i} step={s} n={i + 1} hazard={req.hazard} compact />)}
            </div>
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

Object.assign(window, { VictimHome, SOSScreen, TrackScreen, STATUS_LABEL });
