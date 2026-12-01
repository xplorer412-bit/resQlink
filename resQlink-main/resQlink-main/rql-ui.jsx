// Shared UI primitives for resQlink
const { useState, useEffect, useRef, useContext, createContext, useMemo, useCallback } = React;

const RQLContext = createContext(null);
const useFC = () => useContext(RQLContext);

function useMedia(q) {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const f = () => setM(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [q]);
  return m;
}

function timeAgo(at) {
  const m = Math.max(0, Math.round((Date.now() - at) / 60000));
  if (m < 1) return 'เมื่อสักครู่';
  if (m < 60) return m + ' นาทีที่แล้ว';
  if (m < 1440) return Math.floor(m / 60) + ' ชม.ที่แล้ว';
  return Math.floor(m / 1440) + ' วันที่แล้ว';
}

function Icon({ name, size = 24, color = 'currentColor', stroke = 1.75, style }) {
  const lib = window.lucide && window.lucide.icons;
  let node = lib && (lib[name] || lib.Circle);
  if (!node) return <span style={{ width: size, height: size, display: 'inline-block', flex: 'none', ...style }} />;
  let children = node;
  if (node[0] === 'svg') children = node[2] || [];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} aria-hidden="true"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', display: 'block', ...style }}>
      {children.map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

function AppHeader({ title, sub, back, right, onBack }) {
  const fc = useFC();
  return (
    <div className="apphead">
      {back && (
        <button className="iconbtn" onClick={onBack || fc.back} aria-label="ย้อนกลับ">
          <Icon name="ChevronLeft" size={26} color="var(--navy)" />
        </button>
      )}
      <div className="ttl">
        <h2>{title}</h2>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

function BellButton() {
  const fc = useFC();
  const unread = (RQL_DATA.notifs[fc.role] || []).some(n => n.unread) && !fc.readNotifs;
  return (
    <button className="iconbtn bell-btn" onClick={() => fc.go('notif')} aria-label="แจ้งเตือน">
      <Icon name="Bell" size={22} color="var(--navy)" />
      {unread && <span className="dot" />}
    </button>
  );
}

// ---------- Navigation (bottom bar บนมือถือ · rail บนแท็บเล็ต · sidebar บนคอม) ----------
const NAVS = {
  victim: [
    { id: 'home', label: 'หน้าหลัก', icon: 'House' },
    { id: 'track', label: 'ติดตาม', icon: 'ClipboardList' },
    { id: 'sos', label: 'แจ้งเหตุ', sos: true },
    { id: 'feed', label: 'ข่าวสาร', icon: 'Newspaper' },
    { id: 'profile', label: 'ฉัน', icon: 'User' },
    { id: 'guides', label: 'คู่มือรับมือภัย', icon: 'BookOpen', extra: true },
    { id: 'notif', label: 'แจ้งเตือน', icon: 'Bell', extra: true },
  ],
  volunteer: [
    { id: 'home', label: 'หน้าหลัก', icon: 'House' },
    { id: 'map', label: 'แผนที่', icon: 'Map' },
    { id: 'tasks', label: 'คำร้อง', icon: 'ClipboardList' },
    { id: 'feed', label: 'ข่าวสาร', icon: 'Newspaper' },
    { id: 'profile', label: 'ฉัน', icon: 'User' },
    { id: 'history', label: 'ประวัติภารกิจ', icon: 'History', extra: true },
    { id: 'guides', label: 'คู่มือรับมือภัย', icon: 'BookOpen', extra: true },
    { id: 'notif', label: 'แจ้งเตือน', icon: 'Bell', extra: true },
  ],
  donor: [
    { id: 'home', label: 'หน้าหลัก', icon: 'House' },
    { id: 'center', label: 'บริจาค', icon: 'HeartHandshake' },
    { id: 'dtrack', label: 'ติดตาม', icon: 'Truck' },
    { id: 'feed', label: 'ข่าวสาร', icon: 'Newspaper' },
    { id: 'profile', label: 'ฉัน', icon: 'User' },
    { id: 'report', label: 'รายงานสรุป', icon: 'ChartColumn', extra: true },
    { id: 'guides', label: 'คู่มือรับมือภัย', icon: 'BookOpen', extra: true },
    { id: 'notif', label: 'แจ้งเตือน', icon: 'Bell', extra: true },
  ],
};
const NAV_PARENT = { 'feed-item': 'feed', guide: 'guides', task: 'tasks', mission: 'home', donate: 'center' };

function AppNav() {
  const fc = useFC();
  const items = NAVS[fc.role] || [];
  const cur = NAV_PARENT[fc.screen] || fc.screen;
  const roleName = { victim: 'ผู้ประสบภัย', volunteer: 'อาสาสมัคร', donor: 'ผู้บริจาค' }[fc.role];
  // แถบบอกเมนูที่เลือก (ขอบซ้ายของแผง) เลื่อนตามรายการที่ active
  const listRef = useRef();
  const [rail, setRail] = useState(null);
  React.useLayoutEffect(() => {
    const place = () => {
      const el = listRef.current && listRef.current.querySelector('.an-i.on');
      setRail(el && el.offsetParent ? { y: el.offsetTop + (el.offsetHeight - 32) / 2 } : null);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [cur, fc.role]);
  return (
    <nav className="appnav" aria-label="เมนูหลัก">
      <div className="an-brand">
        <Logo size={38} />
        <span className="an-name"><span>res<span style={{ color: 'var(--orange-dk)' }}>Q</span>link</span><small>{roleName}</small></span>
      </div>
      {fc.role === 'victim' && (
        <button className="an-sos" onClick={() => fc.go('sos')}>
          <span className="an-sos-c">SOS</span><span className="an-sos-l">ขอความช่วยเหลือ</span>
        </button>
      )}
      <p className="an-label" aria-hidden="true">เมนู</p>
      <div className="an-items" ref={listRef}>
        <span className="an-rail" aria-hidden="true" style={rail ? { transform: `translateY(${rail.y}px)`, opacity: 1 } : { opacity: 0 }} />
        {items.map(it => it.sos ? (
          <button key={it.id} className="an-i sosnav" onClick={() => fc.go('sos')}>
            <span className="sosc">SOS</span>
            <span className="l">{it.label}</span>
          </button>
        ) : (
          <button key={it.id} className={'an-i' + (cur === it.id ? ' on' : '') + (it.extra ? ' extra' : '')} onClick={() => fc.tab(it.id)} aria-current={cur === it.id ? 'page' : undefined}>
            <span className="ni">
              <Icon name={it.icon} size={22} stroke={cur === it.id ? 2 : 1.75} />
              {it.id === 'feed' && fc.newFeed > 0 && <span className="badge">{fc.newFeed}</span>}
              {it.id === 'tasks' && fc.newSOS > 0 && <span className="badge">{fc.newSOS}</span>}
              {it.id === 'center' && fc.liveSOS.length > 0 && <span className="badge">{fc.liveSOS.length}</span>}
            </span>
            <span className="l">{it.label}</span>
          </button>
        ))}
      </div>
      <div className="an-foot">
        <span className="an-foot-ic" aria-hidden="true"><Icon name="Phone" size={14} stroke={2} /></span>
        <p>สายด่วนฉุกเฉิน</p>
        <small>กดเบอร์เพื่อโทรได้ทันที</small>
        <div className="an-hot">
          {[['1784', 'ปภ.'], ['1669', 'การแพทย์'], ['199', 'ดับเพลิง'], ['191', 'ตำรวจ']].map(([n, l]) => (
            <a key={n} href={'tel:' + n}><b className="tel">{n}</b><span>{l}</span></a>
          ))}
        </div>
      </div>
    </nav>
  );
}
// สถานะการเชื่อมต่อฐานข้อมูลกลาง
function SyncBadge() {
  const fc = useFC();
  const m = {
    on: ['var(--green)', 'ออนไลน์ · เห็นคำร้องจากทุกเครื่อง'],
    connecting: ['var(--orange)', 'กำลังเชื่อมต่อ...'],
    error: ['var(--red)', 'เชื่อมต่อไม่ได้ · แสดงเฉพาะเครื่องนี้'],
    off: ['var(--ink-3)', 'โหมดเครื่องเดียว (ยังไม่ตั้งค่า Firebase)'],
  }[fc.sync];
  return <span className="row" style={{ gap: 6 }} data-sync={fc.sync}><span style={{ width: 8, height: 8, borderRadius: '50%', background: m[0], flex: 'none' }} />{m[1]}</span>;
}
// เดิมแต่ละหน้าเรียก <BottomNav/> เอง — ตอนนี้ App วาง nav ให้ จึงคืนค่าว่าง
function BottomNav() { return null; }

function NeedIcon({ type, size = 46, iconSize = 24 }) {
  const n = RQL_DATA.NEEDS[type] || RQL_DATA.NEEDS.other;
  return (
    <span style={{ width: size, height: size, borderRadius: Math.max(8, Math.round(size * 0.25 / 4) * 4), background: 'var(--raise)', color: 'var(--ink-2)', display: 'grid', placeItems: 'center', flex: 'none' }}>
      <Icon name={n.icon} size={iconSize} />
    </span>
  );
}

function HazardIcon({ type, size = 46, iconSize = 24, solid }) {
  const h = RQL_DATA.HAZARDS[type] || RQL_DATA.HAZARDS.other;
  return (
    <span style={{ width: size, height: size, borderRadius: Math.max(8, Math.round(size * 0.25 / 4) * 4), background: solid ? 'var(--navy)' : 'var(--raise)', color: solid ? '#fff' : 'var(--ink-2)', display: 'grid', placeItems: 'center', flex: 'none' }}>
      <Icon name={h.icon} size={iconSize} />
    </span>
  );
}

function HazardChip({ type, full }) {
  const h = RQL_DATA.HAZARDS[type] || RQL_DATA.HAZARDS.other;
  return <span className="chip chip-gray"><Icon name={h.icon} size={14} />{full ? h.label : h.short}</span>;
}

// แถวฟิลเตอร์ภัย: value = 'all' หรือ key ภัย
function HazardFilter({ value, onChange, options, style, shadow }) {
  const keys = options || RQL_DATA.HAZARD_KEYS.filter(k => k !== 'other');
  return (
    <div className="filters" style={style} role="tablist" aria-label="กรองตามประเภทภัย">
      <button className={'fchip' + (value === 'all' ? ' on' : '')} style={shadow ? { boxShadow: 'var(--shadow)' } : undefined} onClick={() => onChange('all')}>ทุกภัย</button>
      {keys.map(k => {
        const h = RQL_DATA.HAZARDS[k];
        const on = value === k;
        return (
          <button key={k} className={'fchip' + (on ? ' on' : '')} onClick={() => onChange(k)}
            style={shadow ? { boxShadow: 'var(--shadow)' } : undefined}>
            <Icon name={h.icon} size={16} color={on ? '#fff' : 'var(--ink-3)'} />{h.short}
          </button>
        );
      })}
    </div>
  );
}

// พื้นที่ภัยบนแผนที่: วงประแบบแผนที่กระดาษ ทึบขึ้นเมื่อด่วนมาก
function MapZones({ items, scale = 1 }) {
  return items.map(r => (
    <div key={'z' + r.id} className={'zone' + (r.urgency === 'high' ? ' hot' : '')} style={{ left: r.x + '%', top: r.y + '%', width: 96 * scale, height: 80 * scale }} />
  ));
}

function HotlineButton({ hazard, className = 'btn btn-outline btn-sm', style, alt }) {
  const h = RQL_DATA.HAZARDS[hazard] || RQL_DATA.HAZARDS.other;
  const [n, l] = alt ? h.alt : h.hotline;
  return <a className={className} style={style} href={'tel:' + n}><Icon name="Phone" size={20} /> โทร <span className="tel">{n}</span> <span className="hide-xs" style={{ fontWeight: 400 }}>{l}</span></a>;
}

const URGENCY = {
  high: { label: 'ด่วนมาก', cls: 'chip-red', color: 'var(--red)' },
  med: { label: 'ด่วน', cls: 'chip-orange', color: 'var(--orange)' },
  low: { label: 'ปกติ', cls: 'chip-gray', color: 'var(--ink-3)' },
};

function UrgencyChip({ u }) {
  const m = URGENCY[u];
  return <span className={'chip ' + m.cls}><span className="d" />{m.label}</span>;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function Sheet({ onClose, children, label }) {
  const ref = useRef();
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    // ย้ายโฟกัสเข้าแผ่น · วน Tab อยู่ในแผ่น · คืนโฟกัสเดิมเมื่อปิด
    const prev = document.activeElement;
    const box = ref.current;
    const items = () => [...box.querySelectorAll(FOCUSABLE)].filter(e => e.getClientRects().length);
    (items()[0] || box).focus({ preventScroll: true });
    const k = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== 'Tab') return;
      const list = items(); if (!list.length) { e.preventDefault(); return; }
      const first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', k);
    return () => {
      window.removeEventListener('keydown', k);
      if (prev && prev.isConnected && prev.focus) prev.focus({ preventScroll: true });
    };
  }, []);
  return (
    <>
      <div className="sheet-back" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref}>
        <div className="grab" />
        {children}
      </div>
    </>
  );
}

function Timeline({ steps, cur }) {
  const now = steps[Math.min(cur, steps.length - 1)];
  return (
    <div className="tl">
      <p className="sr-only" aria-live="polite">{now ? 'สถานะล่าสุด: ' + now.label : ''}</p>
      {steps.map((s, i) => {
        const st = i < cur ? 'done' : i === cur ? 'cur' : 'todo';
        return (
          <div key={i} className={'tl-i ' + st}>
            <div className="tl-c">
              {st === 'done' ? <Icon name="Check" size={20} stroke={3} /> : <Icon name={s.icon} size={18} stroke={2.4} />}
            </div>
            <div style={{ flex: 1 }}>
              <h4>{s.label}</h4>
              {(st !== 'todo' && s.desc) && <p className="muted" style={{ fontSize: 15, marginTop: 2 }}>{s.desc}</p>}
            </div>
            {s.time && st !== 'todo' && <span className="muted" style={{ fontSize: 14, marginTop: 8 }}>{s.time}</span>}
          </div>
        );
      })}
    </div>
  );
}

function PhotoPlaceholder({ label = 'รูปภาพ', style }) {
  return <div className="photo-ph" style={style}><span>{label}</span></div>;
}

// resQlink logo (Q-Pin): ตัว Q อยู่ในหมุดแผนที่
function Logo({ size = 44, light }) {
  const pin = light ? 'var(--navy)' : '#fff';
  const ring = light ? '#fff' : 'var(--navy)';
  return (
    <span style={{ width: size, height: size, borderRadius: size * 0.3, background: light ? '#fff' : 'var(--navy)', display: 'grid', placeItems: 'center', flex: 'none' }}>
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 200 200" aria-hidden="true" style={{ display: 'block' }}>
        <path d="M100 14 C58 14 28 46 28 88 C28 138 100 188 100 188 C100 188 172 138 172 88 C172 46 142 14 100 14 Z" fill={pin} />
        <circle cx="100" cy="86" r="34" fill="none" stroke={ring} strokeWidth="14" />
        <line x1="114" y1="100" x2="140" y2="126" stroke="var(--orange)" strokeWidth="16" strokeLinecap="round" />
      </svg>
    </span>
  );
}

Object.assign(window, { RQLContext, useFC, useMedia, timeAgo, Icon, AppHeader, BellButton, BottomNav, SyncBadge, AppNav, NAVS, NAV_PARENT, NeedIcon, HazardIcon, HazardChip, HazardFilter, MapZones, HotlineButton, URGENCY, UrgencyChip, Sheet, Timeline, PhotoPlaceholder, Logo });
