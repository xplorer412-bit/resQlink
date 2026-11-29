// Common screens: Splash, Onboarding, Login, Role, Notification, Profile

function SplashScreen() {
  const fc = useFC();
  useEffect(() => { const t = setTimeout(() => fc.reset('onboard'), 1800); return () => clearTimeout(t); }, []);
  return (
    <div className="screen splash" style={{ background: 'var(--navy)', color: '#fff', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={() => fc.reset('onboard')}>
      <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <Logo size={96} light />
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 38, fontWeight: 700 }}>res<span style={{ color: 'var(--orange)' }}>Q</span>link</h1>
          <p style={{ fontSize: 18, opacity: .8, marginTop: 4 }}>ช่วยกัน ไม่ทิ้งใครไว้ข้างหลัง</p>
        </div>
        <div className="row" style={{ gap: 10, marginTop: 10, opacity: .7 }}>
          {['flood', 'fire', 'quake', 'storm', 'haze', 'landslide'].map(h => <Icon key={h} name={FC_DATA.HAZARDS[h].icon} size={22} />)}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 60, display: 'flex', gap: 8 }}>
        {[0, 1, 2].map(i => <span key={i} style={{ width: 8, height: 8, borderRadius: 4, background: '#fff', opacity: .3 + i * .25 }} />)}
      </div>
    </div>
  );
}

const ONBOARD = [
  { icon: 'Siren', color: 'var(--red)', bg: 'var(--red-soft)', title: 'ภัยอะไรก็กดปุ่มเดียว ขอความช่วยเหลือได้ทันที', body: 'น้ำท่วม ไฟไหม้ แผ่นดินไหว พายุ ฝุ่น PM2.5 และอื่น ๆ ระบบส่งตำแหน่งให้อาสาสมัครที่อยู่ใกล้ที่สุด' },
  { icon: 'Newspaper', color: 'var(--sky)', bg: 'var(--sky-soft)', title: 'ติดตามข่าวและเตือนภัยแบบสด', body: 'เลือกติดตามเฉพาะภัยและพื้นที่ที่สนใจ พร้อมคู่มือรับมือภัยมีภาพประกอบ อ่านง่ายแม้ตอนตกใจ' },
  { icon: 'HeartHandshake', color: 'var(--orange)', bg: 'var(--orange-soft)', title: 'อาสาและผู้บริจาค ช่วยได้ตรงจุด', body: 'เห็นจุดที่ต้องการความช่วยเหลือบนแผนที่ รู้ว่าของบริจาคไปถึงใคร และช่วยได้กี่ครอบครัว' },
];

function OnboardScreen() {
  const fc = useFC();
  const [i, setI] = useState(0);
  const s = ONBOARD[i];
  const last = i === ONBOARD.length - 1;
  return (
    <div className="screen auth" style={{ background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 16px 4px' }}>
        <button className="btn-sm" style={{ color: 'var(--ink-3)', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 16, height: 44, padding: '0 8px' }} onClick={() => fc.reset('login')}>ข้าม</button>
      </div>
      <div key={i} className="fade-in scroll" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px', textAlign: 'center' }}>
        <div style={{ width: 'min(220px, 50vw)', aspectRatio: '1', borderRadius: '50%', background: s.bg, display: 'grid', placeItems: 'center', marginBottom: 36, flex: 'none' }}>
          <div style={{ width: '55%', aspectRatio: '1', borderRadius: 36, background: '#fff', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow)' }}>
            <Icon name={s.icon} size={64} color={s.color} stroke={1.8} />
          </div>
        </div>
        <h1 style={{ fontSize: 27, lineHeight: 1.35, color: 'var(--navy)', textWrap: 'balance' }}>{s.title}</h1>
        <p style={{ fontSize: 18, color: 'var(--ink-2)', marginTop: 12, lineHeight: 1.55, textWrap: 'pretty' }}>{s.body}</p>
      </div>
      <div style={{ padding: '16px 24px max(32px, env(safe-area-inset-bottom))' }}>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 26 }}>
          {ONBOARD.map((_, k) => <span key={k} style={{ width: k === i ? 28 : 10, height: 10, borderRadius: 5, background: k === i ? 'var(--navy)' : 'var(--line)', transition: 'width .25s' }} />)}
        </div>
        <button className="btn btn-primary" onClick={() => last ? fc.reset('login') : setI(i + 1)}>
          {last ? 'เริ่มใช้งาน' : 'ถัดไป'} <Icon name="ArrowRight" size={22} />
        </button>
      </div>
    </div>
  );
}

function fmtPhone(d) {
  const a = d.slice(0, 3), b = d.slice(3, 6), c = d.slice(6, 10);
  return [a, b, c].filter(Boolean).join('-');
}

function Keypad({ onKey }) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  return (
    <div className="keypad">
      {keys.map((k, i) => k === '' ? <span key={i} /> : (
        <button key={i} onClick={() => onKey(k)} aria-label={k === 'del' ? 'ลบ' : k}>
          {k === 'del' ? <Icon name="Delete" size={26} /> : k}
        </button>
      ))}
    </div>
  );
}

function LoginScreen() {
  const fc = useFC();
  const small = useMedia('(max-width: 767px)');
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('0812345678');
  const [otp, setOtp] = useState('');
  const otpRef = useRef();
  const setOtpVal = (n) => { setOtp(n); if (n.length === 6) setTimeout(() => fc.reset('role'), 350); };
  const key = (k) => {
    if (step === 'phone') setPhone(p => k === 'del' ? p.slice(0, -1) : (p.length < 10 ? p + k : p));
    else setOtpVal(k === 'del' ? otp.slice(0, -1) : (otp.length < 6 ? otp + k : otp));
  };
  useEffect(() => { if (step === 'otp' && !small && otpRef.current) otpRef.current.focus(); }, [step]);
  return (
    <div className="screen auth" style={{ background: 'var(--bg)' }}>
      <div className="scroll" style={{ padding: '16px 20px 0' }}>
        {step === 'otp' && <button className="iconbtn" onClick={() => { setStep('phone'); setOtp(''); }} aria-label="ย้อนกลับ"><Icon name="ChevronLeft" size={26} color="var(--navy)" /></button>}
        {step === 'phone' && <Logo size={56} />}
        <h1 style={{ fontSize: 28, marginTop: 20, color: 'var(--navy)' }}>{step === 'phone' ? 'เข้าสู่ระบบ' : 'กรอกรหัส OTP'}</h1>
        <p style={{ fontSize: 17, color: 'var(--ink-2)', marginTop: 6 }}>
          {step === 'phone' ? 'ใช้เบอร์โทรศัพท์ ไม่ต้องจำรหัสผ่าน' : <>ส่งรหัส 6 หลักไปที่ <b>{fmtPhone(phone)}</b></>}
        </p>
        <div style={{ marginTop: 26 }}>
          {step === 'phone' ? (
            <>
              <label className="field-l" htmlFor="phone">เบอร์โทรศัพท์</label>
              <div className="input" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontWeight: 600, color: 'var(--ink-2)', flex: 'none' }}>🇹🇭 +66</span>
                <span style={{ width: 1.5, height: 26, background: 'var(--line)', flex: 'none' }} />
                <input id="phone" inputMode="numeric" autoComplete="tel" readOnly={small} placeholder="08x-xxx-xxxx"
                  value={fmtPhone(phone)} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  onKeyDown={e => e.key === 'Enter' && phone.length >= 10 && setStep('otp')}
                  style={{ border: 0, outline: 0, background: 'transparent', fontFamily: 'var(--f-head)', fontWeight: 500, letterSpacing: '.04em', fontSize: 20, flex: 1, minWidth: 0 }} />
              </div>
            </>
          ) : (
            <>
              <div className="otp" onClick={() => otpRef.current && otpRef.current.focus()} style={{ position: 'relative' }}>
                {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className={i === otp.length ? 'on' : ''}>{otp[i] || ''}</div>)}
                {!small && <input ref={otpRef} className="otp-input" inputMode="numeric" autoComplete="one-time-code" aria-label="รหัส OTP" value={otp} onChange={e => setOtpVal(e.target.value.replace(/\D/g, '').slice(0, 6))} />}
              </div>
              <p style={{ marginTop: 14, fontSize: 15 }} className="muted">ทดลอง: กรอกตัวเลขใดก็ได้ 6 ตัว · <button style={{ color: '#2B86B5', fontWeight: 600 }} onClick={() => setOtp('')}>ส่งรหัสใหม่</button></p>
            </>
          )}
        </div>
      </div>
      <div style={{ padding: '12px 16px max(24px, env(safe-area-inset-bottom))', background: small ? '#E7EDF2' : 'transparent' }}>
        {step === 'phone' && (
          <button className="btn btn-primary" style={{ marginBottom: small ? 12 : 0 }} disabled={phone.length < 10} onClick={() => setStep('otp')}>
            รับรหัส OTP
          </button>
        )}
        {small && <Keypad onKey={key} />}
      </div>
    </div>
  );
}

const ROLES = [
  { id: 'victim', icon: 'Siren', title: 'ฉันต้องการความช่วยเหลือ', sub: 'ผู้ประสบภัย · แจ้งขอความช่วยเหลือ', color: 'var(--red)', bg: 'var(--red-soft)' },
  { id: 'volunteer', icon: 'Users', title: 'ฉันอยากไปช่วยเหลือ', sub: 'อาสาสมัคร · รับภารกิจช่วยเหลือ', color: '#2B86B5', bg: 'var(--sky-soft)' },
  { id: 'donor', icon: 'HeartHandshake', title: 'ฉันอยากบริจาค', sub: 'ผู้บริจาค · เงินหรือสิ่งของ', color: 'var(--orange-dk)', bg: 'var(--orange-soft)' },
];

function RoleScreen() {
  const fc = useFC();
  const [sel, setSel] = useState(null);
  return (
    <div className="screen auth">
      <div className="scroll" style={{ padding: '20px 16px 0' }}>
        <h1 style={{ fontSize: 28, color: 'var(--navy)' }}>คุณคือใคร?</h1>
        <p style={{ fontSize: 17, color: 'var(--ink-2)', marginTop: 6 }}>เลือก 1 ข้อ เปลี่ยนได้ภายหลังที่หน้า “ฉัน”</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24 }}>
          {ROLES.map(r => (
            <button key={r.id} onClick={() => setSel(r.id)} className="card" aria-pressed={sel === r.id}
              style={{ display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left', padding: 18, border: '2.5px solid ' + (sel === r.id ? r.color : 'transparent'), transition: 'border-color .15s' }}>
              <span style={{ width: 64, height: 64, borderRadius: 20, background: r.bg, color: r.color, display: 'grid', placeItems: 'center', flex: 'none' }}>
                <Icon name={r.icon} size={34} stroke={2} />
              </span>
              <span style={{ flex: 1 }}>
                <span style={{ display: 'block', fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 19, lineHeight: 1.3 }}>{r.title}</span>
                <span style={{ display: 'block', fontSize: 15, color: 'var(--ink-3)', marginTop: 3 }}>{r.sub}</span>
              </span>
              <span style={{ width: 28, height: 28, borderRadius: '50%', border: '2.5px solid ' + (sel === r.id ? r.color : 'var(--line)'), background: sel === r.id ? r.color : '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>
                {sel === r.id && <Icon name="Check" size={16} color="#fff" stroke={3.2} />}
              </span>
            </button>
          ))}
        </div>
        <div className="card" style={{ marginTop: 18, background: 'var(--red-soft)', boxShadow: 'none', display: 'flex', gap: 12, alignItems: 'center' }}>
          <Icon name="Phone" size={24} color="var(--red)" />
          <p style={{ fontSize: 15, flex: 1 }}>อันตรายถึงชีวิต? โทร <a href="tel:1784"><b>1784</b></a> (ปภ.) <a href="tel:1669"><b>1669</b></a> (การแพทย์) หรือ <a href="tel:199"><b>199</b></a> (ดับเพลิง)</p>
        </div>
      </div>
      <div style={{ padding: '14px 16px max(28px, env(safe-area-inset-bottom))' }}>
        <button className="btn btn-primary" disabled={!sel} onClick={() => fc.setRole(sel)}>ต่อไป <Icon name="ArrowRight" size={22} /></button>
      </div>
    </div>
  );
}

function NotifScreen() {
  const fc = useFC();
  const list = FC_DATA.notifs[fc.role] || [];
  useEffect(() => { fc.markRead(); }, []);
  const ic = { status: ['CircleCheck', 'var(--green)', 'var(--green-soft)'], alert: ['TriangleAlert', 'var(--red)', 'var(--red-soft)'], info: ['Info', '#2B86B5', 'var(--sky-soft)'] };
  return (
    <div className="screen mid">
      <AppHeader title="แจ้งเตือน" back />
      <div className="scroll pad">
        <div className="card" style={{ padding: '4px 16px' }}>
          {list.map((n, i) => {
            const [name, c, bg] = ic[n.t];
            return (
              <button key={i} className="list-i" onClick={() => n.t === 'alert' ? fc.go('feed') : fc.toast('เปิด: ' + n.title)} style={{ alignItems: 'flex-start' }}>
                <span className="li-ic" style={{ background: bg, color: c }}><Icon name={name} size={22} /></span>
                <span style={{ flex: 1 }}>
                  <span className="row" style={{ justifyContent: 'space-between' }}>
                    <b style={{ fontFamily: 'var(--f-head)', fontWeight: 600, fontSize: 16 }}>{n.title}</b>
                    {n.unread && <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--red)', flex: 'none' }} />}
                  </span>
                  <span style={{ display: 'block', fontSize: 15, color: 'var(--ink-2)', marginTop: 2 }}>{n.body}</span>
                  <span style={{ display: 'block', fontSize: 13, color: 'var(--ink-3)', marginTop: 4 }}>{n.time}ที่แล้ว</span>
                </span>
              </button>
            );
          })}
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

function ProfileScreen() {
  const fc = useFC();
  const role = ROLES.find(r => r.id === fc.role);
  const roleName = { victim: 'ผู้ประสบภัย', volunteer: 'อาสาสมัคร', donor: 'ผู้บริจาค' }[fc.role];
  const stats = {
    victim: [['1', 'คำร้อง'], ['4', 'สมาชิกในบ้าน'], ['2', 'ผู้ติดต่อฉุกเฉิน']],
    volunteer: [['24', 'ภารกิจ'], ['86', 'คนที่ช่วย'], ['4.9', 'คะแนน']],
    donor: [['6', 'ครั้ง'], ['3,500', 'บาท'], ['18', 'ครอบครัว']],
  }[fc.role];
  const [sw, setSw] = useState({ big: fc.largeText, loc: true, alert: true });
  const toggle = (k) => {
    const v = !sw[k]; setSw({ ...sw, [k]: v });
    if (k === 'big') fc.setLargeText(v);
  };
  const Row = ({ icon, bg, color, label, onClick }) => (
    <button className="list-i" onClick={onClick}>
      <span className="li-ic" style={{ background: bg, color }}><Icon name={icon} size={22} /></span>
      <span style={{ flex: 1, fontSize: 17, fontWeight: 500 }}>{label}</span>
      <Icon name="ChevronRight" size={22} color="var(--ink-3)" />
    </button>
  );
  return (
    <div className="screen">
      <AppHeader title="ข้อมูลของฉัน" right={<BellButton />} />
      <div className="scroll pad">
        <div className="two-col">
          <div>
            <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span style={{ width: 64, height: 64, borderRadius: '50%', background: role.bg, color: role.color, display: 'grid', placeItems: 'center', fontFamily: 'var(--f-head)', fontWeight: 700, fontSize: 24, flex: 'none' }}>ธ</span>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 20 }}>ธนา วงศ์ใหญ่</h3>
                <p className="muted" style={{ fontSize: 15 }}>081-234-5678</p>
                <span className="chip chip-sky" style={{ marginTop: 6 }}><Icon name={role.icon} size={14} />{roleName}</span>
              </div>
            </div>
            <div className="card" style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', textAlign: 'center', padding: '14px 8px' }}>
              {stats.map(([n, l], i) => (
                <div key={i} style={{ borderLeft: i ? '1px solid var(--line)' : 0 }}>
                  <div style={{ fontFamily: 'var(--f-head)', fontWeight: 700, fontSize: 24, color: 'var(--navy)' }}>{n}</div>
                  <div className="muted" style={{ fontSize: 14 }}>{l}</div>
                </div>
              ))}
            </div>

            <div className="sec-h"><h3>การใช้งาน</h3></div>
            <div className="card" style={{ padding: '2px 16px' }}>
              {[['big', 'Type', 'ตัวอักษรใหญ่'], ['loc', 'MapPin', 'แชร์ตำแหน่ง'], ['alert', 'BellRing', 'รับเตือนภัย']].map(([k, ic, l]) => (
                <button key={k} className="list-i" onClick={() => toggle(k)} role="switch" aria-checked={sw[k]}>
                  <span className="li-ic" style={{ background: 'var(--sky-soft)', color: 'var(--navy)' }}><Icon name={ic} size={22} /></span>
                  <span style={{ flex: 1, fontSize: 17, fontWeight: 500 }}>{l}</span>
                  <span className={'switch' + (sw[k] ? ' on' : '')} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="sec-h"><h3>ภัยที่ต้องการรับเตือน</h3><span className="muted" style={{ fontSize: 14 }}>{fc.followHazards.length} ภัย</span></div>
            <div className="card">
              <p className="muted" style={{ fontSize: 15, marginBottom: 12 }}>เลือกประเภทภัยที่จะแจ้งเตือนและแสดงใน “กำลังติดตาม” ของฟีดข่าว</p>
              <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
                {FC_DATA.HAZARD_KEYS.filter(k => k !== 'other').map(k => {
                  const h = FC_DATA.HAZARDS[k]; const on = fc.followHazards.includes(k);
                  return <button key={k} className="fchip" aria-pressed={on} onClick={() => fc.toggleFollowHazard(k)} style={on ? { background: h.color, borderColor: h.color, color: '#fff' } : undefined}>
                    <Icon name={on ? 'Check' : h.icon} size={16} color={on ? '#fff' : h.color} stroke={on ? 3 : 2} />{h.short}
                  </button>;
                })}
              </div>
            </div>

            <div className="sec-h"><h3>บัญชี</h3></div>
            <div className="card" style={{ padding: '2px 16px' }}>
              {fc.role === 'volunteer' && <Row icon="History" bg="var(--sky-soft)" color="var(--navy)" label="ประวัติภารกิจ" onClick={() => fc.go('history')} />}
              {fc.role === 'donor' && <Row icon="ChartColumn" bg="var(--sky-soft)" color="var(--navy)" label="รายงานสรุปผลการช่วยเหลือ" onClick={() => fc.go('report')} />}
              <Row icon="BookOpen" bg="var(--green-soft)" color="var(--green)" label="คู่มือรับมือภัยพิบัติ" onClick={() => fc.go('guides')} />
              <Row icon="Repeat" bg="var(--orange-soft)" color="var(--orange-dk)" label="เปลี่ยนประเภทผู้ใช้" onClick={() => fc.reset('role')} />
              <Row icon="Contact" bg="var(--red-soft)" color="var(--red)" label="ผู้ติดต่อฉุกเฉิน" onClick={() => fc.toast('ผู้ติดต่อฉุกเฉิน: ลูกสาว 089-xxx-1122')} />
              <button className="list-i" onClick={() => fc.reset('login')}>
                <span className="li-ic" style={{ background: '#EEF2F5', color: 'var(--ink-2)' }}><Icon name="LogOut" size={22} /></span>
                <span style={{ flex: 1, fontSize: 17, fontWeight: 500 }}>ออกจากระบบ</span>
              </button>
            </div>
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

Object.assign(window, { SplashScreen, OnboardScreen, LoginScreen, RoleScreen, NotifScreen, ProfileScreen, ROLES });
