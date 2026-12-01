// คู่มือรับมือภัยพิบัติ — ภาพประกอบ SVG + คำอธิบายทีละขั้น

const PHASES = [['before', 'ก่อนเกิดเหตุ', 'CalendarClock'], ['during', 'ระหว่างเกิดเหตุ', 'Siren'], ['after', 'หลังเกิดเหตุ', 'HeartHandshake']];
const INK = '#123B5D';
const SKIN = '#F2C7A0';

// ---------- ฉากพื้นหลัง ----------
function sceneParts(scene) {
  const G = 168;
  const grass = <rect x="0" y={G} width="320" height={200 - G} fill="#B9D7A8" />;
  const floor = <rect x="0" y={G} width="320" height={200 - G} fill="#D9C2A2" />;
  const road = <g><rect x="0" y={G} width="320" height={200 - G} fill="#9AA5AE" /><path d={`M0 ${G + 16} H320`} stroke="#fff" strokeWidth="3" strokeDasharray="18 14" /></g>;
  const city = (c) => <g fill={c}><rect x="6" y="78" width="44" height="90" /><rect x="56" y="54" width="36" height="114" /><rect x="226" y="66" width="40" height="102" /><rect x="272" y="40" width="44" height="128" /></g>;
  switch (scene) {
    case 'home': return { sky: '#F3EBDD', back: <g>{floor}<rect x="26" y="34" width="72" height="60" rx="4" fill="#fff" /><rect x="31" y="39" width="62" height="50" fill="#BFE3F2" /><path d="M62 39 V89 M31 64 H93" stroke="#fff" strokeWidth="3" /><rect x="128" y="44" width="40" height="30" rx="3" fill="#E7D3B5" stroke="#C9AE85" strokeWidth="3" /><rect x="0" y={G - 6} width="320" height="6" fill="#C9AE85" /></g> };
    case 'street': return { sky: '#DCEFF8', back: <g>{city('#C7D3DD')}{road}</g> };
    case 'flood': return {
      sky: '#CFE0EA', back: <g><g fill="#E7D3B5"><rect x="190" y="88" width="62" height="80" /><rect x="258" y="100" width="54" height="68" /></g><path d="M184 90 L221 62 L258 90 Z M252 102 L285 78 L318 102 Z" fill="#B5543C" /><rect x="0" y="150" width="150" height="50" fill="#8DB87A" /><path d="M0 150 Q75 138 150 150" fill="#8DB87A" /></g>,
      front: <g><path d="M140 146 Q170 140 200 146 T260 146 T320 146 V200 H140 Z" fill="#4FA3D6" opacity=".88" /><path d="M150 160 q12 -6 24 0 t24 0 M220 172 q12 -6 24 0 t24 0" stroke="#fff" strokeWidth="2.5" fill="none" opacity=".7" /></g>, fy: 150,
    };
    case 'forest': return { sky: '#FBE2CC', back: <g><g fill="#2F6B3B">{[20, 60, 210, 250, 290].map((x, i) => <path key={i} d={`M${x} ${G} l-22 0 l22 -70 l22 70 Z`} />)}</g><g fill="#FF7A1A" opacity=".85"><path d="M238 168 q-10 -24 4 -40 q2 16 12 10 q-2 -18 10 -28 q4 22 12 30 q8 -6 6 -18 q16 18 4 46 Z" /></g><g fill="#9A9A9A" opacity=".55"><circle cx="250" cy="70" r="22" /><circle cx="276" cy="54" r="18" /><circle cx="224" cy="56" r="14" /></g>{grass}</g> };
    case 'hill': return { sky: '#DCEFF8', back: <g><path d="M120 200 L240 36 L320 84 V200 Z" fill="#B08B5A" /><path d="M200 92 q20 30 4 76" stroke="#7A5A33" strokeWidth="5" fill="none" strokeDasharray="6 6" /><g fill="#8C6A3E"><circle cx="196" cy="150" r="10" /><circle cx="216" cy="160" r="7" /><circle cx="180" cy="162" r="6" /></g><rect x="0" y={G} width="320" height="32" fill="#9CC48A" /></g> };
    case 'coast': return { sky: '#D7F0F5', back: <g><path d="M0 200 V110 Q60 96 110 150 L150 200 Z" fill="#8DB87A" /><rect x="110" y={G} width="210" height="32" fill="#F1DDA9" /><path d="M170 200 V128 Q230 70 300 96 Q260 104 268 128 Q300 120 320 132 V200 Z" fill="#2E97B8" /><path d="M300 96 q-20 6 -20 22" stroke="#fff" strokeWidth="4" fill="none" /></g>, fy: 158, fx: 70 };
    case 'building': return { sky: '#E3E9EF', back: <g><rect x="176" y="18" width="116" height="150" fill="#C9D2DA" />{[0, 1, 2, 3].map(r => [0, 1, 2].map(c => <rect key={r + '' + c} x={190 + c * 34} y={30 + r * 32} width="22" height="20" fill="#9FB4C6" />))}<path d="M230 18 l-10 30 l14 18 l-12 30 l10 24" stroke="#5B6770" strokeWidth="3" fill="none" />{road}</g> };
    case 'haze': return { sky: '#C9C4B6', back: <g><circle cx="262" cy="46" r="18" fill="#F1D9A0" opacity=".7" />{city('#A8A293')}{road}</g>, front: <rect x="0" y="0" width="320" height="200" fill="#D8D2C2" opacity=".28" /> };
    case 'dry': return { sky: '#FBE6B0', back: <g><circle cx="268" cy="42" r="26" fill="#F7B32B" /><rect x="0" y={G - 10} width="320" height="42" fill="#D9B27C" /><path d="M20 180 l14 -8 l10 10 l16 -6 M160 176 l12 8 l14 -10 l10 8 M240 184 l16 -8 l8 10" stroke="#A9814E" strokeWidth="2.5" fill="none" /></g>, fy: 160 };
    case 'shelter': return { sky: '#E6F4FB', back: <g><path d="M190 168 L240 92 L290 168 Z" fill="#FF9F43" /><path d="M240 92 L232 168 L248 168 Z" fill="#E8811F" /><path d="M296 168 V100" stroke={INK} strokeWidth="3" /><path d="M296 100 l22 8 l-22 8 Z" fill="#48A9D6" />{grass}</g> };
    case 'storm': return { sky: '#6B7B8C', back: <g><g fill="#4B5866"><circle cx="70" cy="34" r="26" /><circle cx="104" cy="28" r="22" /><circle cx="220" cy="30" r="28" /><circle cx="256" cy="38" r="22" /></g><path d="M236 52 l-12 30 h14 l-10 28" stroke="#FFD43B" strokeWidth="5" fill="none" strokeLinejoin="round" /><g stroke="#C9D6E2" strokeWidth="2" opacity=".8">{Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${12 + i * 20} ${60 + (i % 3) * 14} l-8 18`} />)}</g><path d="M290 168 q-4 -40 -24 -66" stroke="#6D4C2F" strokeWidth="6" fill="none" /><circle cx="262" cy="96" r="18" fill="#3E7D45" />{grass}</g> };
    case 'cold': return { sky: '#DCEBFA', back: <g><path d="M0 168 L70 74 L130 168 Z M110 168 L200 60 L300 168 Z" fill="#9CB6CF" /><path d="M58 90 L70 74 L82 90 Z M186 76 L200 60 L214 76 Z" fill="#fff" /><g fill="#fff">{Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={(i * 47) % 320} cy={(i * 29) % 150 + 8} r="2.6" />)}</g><rect x="0" y={G} width="320" height="32" fill="#EEF4FA" /></g> };
    case 'factory': return { sky: '#E8EDDA', back: <g><rect x="180" y="96" width="120" height="72" fill="#9AA5AE" /><path d="M180 96 l30 -20 v20 l30 -20 v20 l30 -20 v20" fill="#9AA5AE" /><rect x="282" y="40" width="14" height="56" fill="#7D8790" /><g fill="#C5D86D" opacity=".8"><circle cx="276" cy="30" r="18" /><circle cx="250" cy="22" r="14" /><circle cx="226" cy="30" r="12" /></g><path d="M196 140 h20 v28 h-20 Z" fill="#6F7A84" />{road}</g> };
    case 'clinic': return { sky: '#EAF5EF', back: <g>{floor}<rect x="206" y="34" width="70" height="70" rx="12" fill="#fff" /><path d="M241 46 v46 M218 69 h46" stroke="#E74C3C" strokeWidth="12" strokeLinecap="round" /></g> };
    default: return { sky: '#EAF2F8', back: grass };
  }
}

// ---------- ท่าทางตัวละคร ----------
const POSES = {
  stand: { head: [0, -64], torso: [[0, -54], [0, -26]], limbs: [[[0, -50], [-12, -32]], [[0, -50], [12, -32]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]]] },
  run: { head: [7, -62], torso: [[4, -52], [-2, -26]], limbs: [[[4, -48], [18, -40], [24, -50]], [[4, -48], [-10, -38], [-16, -28]], [[-2, -26], [12, -14], [10, 0]], [[-2, -26], [-14, -12], [-24, -16]]] },
  crouch: { head: [14, -28], torso: [[8, -24], [-12, -14]], limbs: [[[8, -24], [20, -34], [12, -40]], [[8, -24], [22, -18]], [[-12, -14], [4, -6], [-4, 0]], [[-12, -14], [-20, 0]]] },
  crawl: { head: [30, -24], torso: [[22, -20], [-10, -16]], limbs: [[[22, -20], [28, 0]], [[22, -20], [14, 0]], [[-10, -16], [0, 0]], [[-10, -16], [-26, -2]]] },
  wave: { head: [0, -64], torso: [[0, -54], [0, -26]], limbs: [[[0, -50], [-14, -60], [-18, -76]], [[0, -50], [14, -60], [18, -76]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]]] },
  phone: { head: [0, -64], torso: [[0, -54], [0, -26]], limbs: [[[0, -50], [-12, -32]], [[0, -50], [12, -56], [8, -64]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]]] },
  switch: { head: [0, -64], torso: [[0, -54], [0, -26]], limbs: [[[0, -50], [-12, -32]], [[0, -50], [18, -50], [32, -54]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]]] },
  carry: { head: [0, -64], torso: [[0, -54], [0, -26]], limbs: [[[0, -50], [14, -42], [20, -46]], [[0, -50], [10, -38], [20, -40]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]]] },
  sit: { head: [0, -48], torso: [[0, -38], [0, -14]], limbs: [[[0, -34], [12, -22]], [[0, -34], [-8, -20]], [[0, -14], [18, -14], [18, 0]], [[0, -14], [14, -12], [14, 0]]] },
};
POSES.mask = POSES.stand; POSES.bag = POSES.stand; POSES.help = { ...POSES.stand, limbs: [[[0, -50], [-12, -32]], [[0, -50], [16, -44], [26, -42]], [[0, -26], [-8, 0]], [[0, -26], [8, 0]]] };

const pts = (a, x, y) => a.map(([px, py]) => `${x + px},${y + py}`).join(' ');

function Figure({ pose, x, y, accent, s = 1 }) {
  const p = POSES[pose] || POSES.stand;
  const X = (v) => x + v * s, Y = (v) => y + v * s;
  const line = (a) => a.map(([px, py]) => `${X(px)},${Y(py)}`).join(' ');
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      {pose === 'bag' && <g><rect x={X(-17)} y={Y(-54)} width={13 * s} height={24 * s} rx={4 * s} fill="#FF9F43" /><path d={`M${X(-6)} ${Y(-54)} L${X(2)} ${Y(-48)}`} stroke="#E8811F" strokeWidth={3 * s} /></g>}
      {p.limbs.map((l, i) => <polyline key={i} points={line(l)} stroke={INK} strokeWidth={7 * s} />)}
      <polyline points={line(p.torso)} stroke={accent} strokeWidth={13 * s} />
      <circle cx={X(p.head[0])} cy={Y(p.head[1])} r={9 * s} fill={SKIN} />
      <path d={`M${X(p.head[0] - 9)} ${Y(p.head[1] - 1)} a${9 * s} ${9 * s} 0 0 1 ${18 * s} 0`} fill={INK} />
      {pose === 'mask' && <rect x={X(p.head[0] - 7)} y={Y(p.head[1] + 1)} width={14 * s} height={7 * s} rx={2 * s} fill="#fff" stroke="#48A9D6" strokeWidth={1.5 * s} />}
      {pose === 'phone' && <rect x={X(5)} y={Y(-72)} width={7 * s} height={11 * s} rx={1.5 * s} fill={INK} />}
      {pose === 'carry' && <rect x={X(14)} y={Y(-56)} width={20 * s} height={16 * s} rx={2 * s} fill="#C9A26B" stroke="#9C7A48" strokeWidth={1.5 * s} />}
    </g>
  );
}

// ---------- อุปกรณ์ประกอบ ----------
function Prop({ type, x, g }) {
  switch (type) {
    case 'table': return <g><rect x={x - 36} y={g - 46} width="72" height="8" rx="2" fill="#8D6E63" /><path d={`M${x - 30} ${g - 38} V${g} M${x + 30} ${g - 38} V${g}`} stroke="#6D4C41" strokeWidth="5" /></g>;
    case 'door': return <g><rect x={x - 20} y={g - 84} width="40" height="84" rx="2" fill="#A47148" /><rect x={x - 14} y={g - 76} width="28" height="30" rx="2" fill="#B98559" /><circle cx={x + 12} cy={g - 40} r="3" fill="#F4D03F" /></g>;
    case 'breaker': return <g><rect x={x - 12} y={g - 90} width="26" height="34" rx="3" fill="#B0BEC5" stroke="#78909C" strokeWidth="2" /><rect x={x - 4} y={g - 82} width="10" height="16" rx="2" fill="#455A64" /><path d={`M${x + 1} ${g - 52} l-5 10 h6 l-4 9`} stroke="#F4B400" strokeWidth="3" fill="none" /></g>;
    case 'sandbag': return <g fill="#C8A96A" stroke="#A88A4C" strokeWidth="1.5">{[[-22, 0], [0, 0], [22, 0], [-11, -14], [11, -14]].map(([dx, dy], i) => <ellipse key={i} cx={x + dx} cy={g - 7 + dy} rx="12" ry="7" />)}</g>;
    case 'stairs': return <path d={`M${x - 30} ${g} v-12 h14 v-12 h14 v-12 h14 v-12 h14 V${g} Z`} fill="#CFD8DC" stroke="#90A4AE" strokeWidth="2" />;
    case 'car': return <g><path d={`M${x - 34} ${g - 12} v-14 q0 -6 6 -6 h10 l10 -12 h24 l10 12 h4 q6 0 6 6 v14 Z`} fill="#E74C3C" /><rect x={x - 12} y={g - 40} width="14" height="10" fill="#BFE3F2" /><rect x={x + 6} y={g - 40} width="12" height="10" fill="#BFE3F2" /><circle cx={x - 20} cy={g - 10} r="7" fill="#37474F" /><circle cx={x + 22} cy={g - 10} r="7" fill="#37474F" /></g>;
    case 'radio': return <g><rect x={x - 16} y={g - 32} width="32" height="22" rx="4" fill="#455A64" /><circle cx={x - 6} cy={g - 21} r="6" fill="#90A4AE" /><rect x={x + 3} y={g - 27} width="9" height="4" fill="#B2FF59" /><path d={`M${x + 12} ${g - 32} l8 -16`} stroke="#455A64" strokeWidth="2.5" /><path d={`M${x - 10} ${g - 10} V${g} M${x + 10} ${g - 10} V${g}`} stroke="#8D6E63" strokeWidth="4" /></g>;
    case 'extinguisher': return <g><rect x={x - 8} y={g - 44} width="16" height="44" rx="6" fill="#E53935" /><rect x={x - 6} y={g - 52} width="12" height="8" fill="#37474F" /><path d={`M${x + 6} ${g - 50} q14 -2 14 14`} stroke="#37474F" strokeWidth="3" fill="none" /><rect x={x - 6} y={g - 30} width="12" height="10" fill="#fff" /></g>;
    case 'water': return <g><path d={`M${x - 13} ${g} v-30 q0 -8 8 -8 h10 q8 0 8 8 v30 Z`} fill="#64B5F6" stroke="#1E88E5" strokeWidth="2" /><rect x={x - 5} y={g - 44} width="10" height="7" fill="#1E88E5" /><path d={`M${x} ${g - 24} q-6 8 0 12 q6 -4 0 -12`} fill="#fff" /></g>;
    case 'kit': return <g><rect x={x - 18} y={g - 38} width="36" height="38" rx="8" fill="#FF9F43" stroke="#E8811F" strokeWidth="2" /><path d={`M${x - 8} ${g - 38} v-6 h16 v6`} stroke="#E8811F" strokeWidth="3" fill="none" /><path d={`M${x} ${g - 28} v18 M${x - 9} ${g - 19} h18`} stroke="#fff" strokeWidth="5" strokeLinecap="round" /></g>;
    case 'window': return <g><rect x={x - 28} y={g - 116} width="56" height="48" rx="3" fill="#BFE3F2" stroke="#fff" strokeWidth="5" /><path d={`M${x - 24} ${g - 112} L${x + 24} ${g - 72} M${x + 24} ${g - 112} L${x - 24} ${g - 72}`} stroke="#F4D03F" strokeWidth="4" /></g>;
    case 'arrowup': return <g><path d={`M${x - 26} ${g - 20} L${x + 14} ${g - 70}`} stroke="#22A06B" strokeWidth="10" strokeLinecap="round" /><path d={`M${x - 4} ${g - 74} L${x + 22} ${g - 80} L${x + 18} ${g - 52} Z`} fill="#22A06B" /></g>;
    case 'tree': return <g><rect x={x - 5} y={g - 40} width="10" height="40" fill="#6D4C2F" /><circle cx={x} cy={g - 54} r="24" fill="#4C9A55" /><circle cx={x - 14} cy={g - 44} r="14" fill="#5BAF63" /></g>;
    case 'bed': return <g><rect x={x - 44} y={g - 28} width="88" height="16" rx="4" fill="#90CAF9" /><rect x={x - 40} y={g - 38} width="22" height="10" rx="4" fill="#fff" /><path d={`M${x - 44} ${g - 12} V${g} M${x + 44} ${g - 12} V${g}`} stroke="#78909C" strokeWidth="4" /></g>;
    default: return null;
  }
}

function SvgIcon({ name, x, y, size = 22, color = '#fff' }) {
  const lib = window.lucide && window.lucide.icons;
  let node = lib && (lib[name] || lib.Circle);
  if (!node) return null;
  if (node[0] === 'svg') node = node[2] || [];
  const k = size / 24;
  return <g transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">{node.map(([t, a], i) => React.createElement(t, { key: i, ...a }))}</g>;
}

// step = [title, body, scene, pose, prop, icon]
function GuideArt({ step, hazard, large }) {
  const [title, , scene, pose, prop, icon] = step;
  const h = FC_DATA.HAZARDS[hazard] || FC_DATA.HAZARDS.other;
  const sc = sceneParts(scene);
  const G = sc.fy || 168;
  let fx = sc.fx || 96;
  let px = 228;
  if (prop === 'table' && pose === 'crouch') px = fx + 4;
  if (pose === 'switch') px = fx + 46;
  if (prop === 'stairs' && pose === 'run') { px = fx + 40; }
  if (prop === 'bed' && pose === 'help') { px = fx + 70; }
  const propG = prop === 'stairs' || prop === 'car' || prop === 'arrowup' ? (sc.fy ? G : 168) : G;
  return (
    <svg className="gart" viewBox="0 0 320 200" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <rect width="320" height="200" fill={sc.sky} />
      {sc.back}
      {prop !== 'table' && <Prop type={prop} x={px} g={prop === 'car' && scene === 'flood' ? 176 : propG} />}
      {pose === 'help' && prop !== 'bed' && <g>
        <Figure pose="stand" x={fx + 40} y={G} accent="#B39DDB" s={0.82} />
        <path d={`M${fx + 52} ${G - 30} L${fx + 60} ${G}`} stroke="#6D4C41" strokeWidth="3" strokeLinecap="round" />
      </g>}
      {pose === 'help' && prop === 'bed' && <g><Prop type="bed" x={px} g={G} /><circle cx={px - 29} cy={G - 44} r="8" fill={SKIN} /><rect x={px - 20} y={G - 44} width="56" height="16" rx="6" fill="#B39DDB" /></g>}
      <Figure pose={pose} x={fx} y={G} accent={h.art || h.color} />
      {prop === 'table' && <Prop type="table" x={px} g={G} />}
      {sc.front}
      <circle cx="290" cy="30" r={large ? 22 : 20} fill={h.art || h.color} stroke="#fff" strokeWidth="3" />
      <SvgIcon name={icon} x={290 - 11} y={30 - 11} size={22} />
    </svg>
  );
}

function GuideStepCard({ step, n, hazard, compact }) {
  const h = FC_DATA.HAZARDS[hazard] || FC_DATA.HAZARDS.other;
  return (
    <div className={'card gstep' + (compact ? ' compact' : '')}>
      <GuideArt step={step} hazard={hazard} />
      <div>
        <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
          <span className="num" style={{ background: 'var(--navy)' }}>{n}</span>
          <h3 style={{ paddingTop: 3 }}>{step[0]}</h3>
        </div>
        <p>{step[1]}</p>
      </div>
    </div>
  );
}

function GuideQuickRow() {
  const fc = useFC();
  return (
    <div className="filters flush" style={{ padding: '2px 0 6px', gap: 10 }}>
      {FC_DATA.ACTIVE_HAZARDS.map(a => {
        const h = FC_DATA.HAZARDS[a.hazard]; const g = FC_GUIDES[a.hazard];
        return (
          <button key={a.hazard} className="card" style={{ flex: 'none', width: 196, padding: 10, textAlign: 'left' }} onClick={() => fc.go('guide', { h: a.hazard, phase: 'during' })}>
            <GuideArt step={g.phases.during[0]} hazard={a.hazard} />
            <b style={{ display: 'block', fontFamily: 'var(--f-head)', fontSize: 16, fontWeight: 500, marginTop: 8, color: 'var(--ink)' }}>{h.short}</b>
            <span style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.35, display: 'block' }}>{g.phases.during[0][0]}</span>
          </button>
        );
      })}
    </div>
  );
}

// ภาพปกของภัย: ใช้ขั้น "ระหว่างเกิดเหตุ" ที่ฉากไม่ใช่ในบ้าน เพื่อให้แต่ละภัยดูแตกต่าง
const coverStep = (g) => [...g.phases.during, ...g.phases.before, ...g.phases.after].find(s => s[2] !== 'home') || g.phases.during[0];

function GuideCard({ k }) {
  const fc = useFC();
  const h = FC_DATA.HAZARDS[k]; const g = FC_GUIDES[k];
  const steps = Object.values(g.phases).reduce((s, a) => s + a.length, 0);
  return (
    <button className="card" style={{ textAlign: 'left', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }} onClick={() => fc.go('guide', { h: k })}>
      <GuideArt step={coverStep(g)} hazard={k} />
      <div className="row" style={{ gap: 10, alignItems: 'flex-start' }}>
        <HazardIcon type={k} size={38} iconSize={20} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: 17 }}>{h.label}</h3>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.45, marginTop: 2 }}>{g.summary}</p>
        </div>
      </div>
      <div className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}>
        <span className="muted">{steps} ขั้นตอน · มีภาพประกอบ</span>
        <span className="chip chip-red" style={{ height: 24 }}><Icon name="Phone" size={12} />{h.hotline[0]}</span>
      </div>
    </button>
  );
}

function GuideScreen() {
  const fc = useFC();
  const [q, setQ] = useState('');
  const active = FC_DATA.ACTIVE_HAZARDS.map(a => a.hazard);
  const all = FC_DATA.HAZARD_KEYS.filter(k => !q || (FC_DATA.HAZARDS[k].label + FC_GUIDES[k].summary).includes(q));
  return (
    <div className="screen">
      <AppHeader title="คู่มือรับมือภัยพิบัติ" sub="ภาพประกอบทุกขั้นตอน · ก่อน ระหว่าง และหลังเกิดเหตุ" right={<BellButton />} />
      <div className="scroll pad">
        <div className="search" style={{ marginBottom: 6 }}><Icon name="Search" size={20} color="var(--ink-3)" /><input placeholder="ค้นหาภัย เช่น แผ่นดินไหว, ฝุ่น" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาคู่มือ" /></div>
        {!q && <>
          <div className="sec-h"><h3 className="row" style={{ gap: 8 }}><span className="live"><i />กำลังเกิด</span> ภัยในพื้นที่ของคุณ</h3></div>
          <div className="grid-auto">{active.map(k => <GuideCard key={k} k={k} />)}</div>
        </>}
        <div className="sec-h"><h3>{q ? 'ผลการค้นหา' : 'ภัยพิบัติทั้งหมด'}</h3><span className="muted" style={{ fontSize: 14 }}>{all.length} ภัย</span></div>
        <div className="grid-auto">{all.filter(k => q || !active.includes(k)).map(k => <GuideCard key={k} k={k} />)}</div>
        <p className="muted" style={{ fontSize: 14, textAlign: 'center', margin: '20px 0' }}>ข้อมูลเบื้องต้นจากแนวปฏิบัติของ ปภ. กรมอุตุนิยมวิทยา และกรมควบคุมโรค · โปรดปฏิบัติตามคำสั่งเจ้าหน้าที่ในพื้นที่</p>
      </div>
    </div>
  );
}

function GuideDetailScreen() {
  const fc = useFC();
  const k = fc.params.h;
  const h = FC_DATA.HAZARDS[k]; const g = FC_GUIDES[k];
  const isActive = FC_DATA.ACTIVE_HAZARDS.some(a => a.hazard === k);
  const [phase, setPhase] = useState(fc.params.phase || (isActive ? 'during' : 'before'));
  const [focus, setFocus] = useState(false);
  const [idx, setIdx] = useState(0);
  const steps = g.phases[phase];
  const checked = fc.kitChecked[k] || [];
  const changePhase = (p) => { setPhase(p); setIdx(0); };

  return (
    <div className="screen">
      <AppHeader title={'คู่มือ' + h.label} sub={g.summary} back right={<button className="iconbtn no-print" onClick={() => fc.share('คู่มือรับมือ' + h.label, g.summary)} aria-label="แชร์"><Icon name="Share2" size={20} color="var(--navy)" /></button>} />
      <div className="scroll pad">
        <div className="card no-print" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', background: 'var(--navy)', color: '#fff', boxShadow: 'none' }}>
          <span style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(255,255,255,.12)', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name={h.icon} size={24} stroke={1.75} /></span>
          <div style={{ flex: '1 1 200px' }}>
            <b style={{ fontFamily: 'var(--f-head)', fontSize: 18 }}>เหตุฉุกเฉิน? โทรทันที</b>
            <p style={{ fontSize: 14, opacity: .8 }}>{h.hotline[1]} <span className="tel">{h.hotline[0]}</span> · {h.alt[1]} <span className="tel">{h.alt[0]}</span></p>
          </div>
          <a className="btn btn-sm" href={'tel:' + h.hotline[0]} style={{ background: '#fff', color: 'var(--navy)' }}><Icon name="Phone" size={18} /> <span className="tel">{h.hotline[0]}</span></a>
          {fc.role === 'victim' && <button className="btn btn-sm" onClick={() => fc.go('sos')} style={{ background: 'var(--red)', color: '#fff' }}><Icon name="Siren" size={18} /> SOS</button>}
        </div>

        <div className="row no-print" style={{ marginTop: 14, gap: 10, flexWrap: 'wrap' }}>
          <div className="seg" style={{ flex: '1 1 320px' }} role="tablist">
            {PHASES.map(([p, l]) => <button key={p} role="tab" aria-selected={phase === p} className={phase === p ? 'on' : ''} onClick={() => changePhase(p)}>{l}</button>)}
          </div>
          <div className="seg" style={{ flex: '0 0 auto' }}>
            <button className={!focus ? 'on' : ''} onClick={() => setFocus(false)} style={{ padding: '0 12px', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="List" size={18} /> ทั้งหมด</button>
            <button className={focus ? 'on' : ''} onClick={() => setFocus(true)} style={{ padding: '0 12px', display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="GalleryHorizontal" size={18} /> ทีละขั้น</button>
          </div>
        </div>
        <h2 className="print-only" style={{ fontSize: 20, margin: '12px 0' }}>{PHASES.find(p => p[0] === phase)[1]}</h2>

        {focus ? (
          <div className="gfocus fade-in no-print" key={phase + idx} style={{ marginTop: 16 }}>
            <GuideArt step={steps[idx]} hazard={k} large />
            <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <span className="num" style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--navy)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--f-head)', fontWeight: 500, fontSize: 18, flex: 'none' }}>{idx + 1}</span>
              <div><h2>{steps[idx][0]}</h2><p style={{ marginTop: 8 }}>{steps[idx][1]}</p></div>
            </div>
            <div className="steps nav" role="group" aria-label="เลือกขั้นตอน">{steps.map((s, i) => <button key={i} className={i <= idx ? 'done' : ''} aria-current={i === idx ? 'step' : undefined} aria-label={'ขั้นที่ ' + (i + 1) + ': ' + s[0]} onClick={() => setIdx(i)}><i /></button>)}</div>
            <div className="row" style={{ gap: 10 }}>
              <button className="btn btn-outline" style={{ flex: 1 }} disabled={idx === 0} onClick={() => setIdx(idx - 1)}><Icon name="ChevronLeft" size={22} /> ก่อนหน้า</button>
              {idx < steps.length - 1
                ? <button className="btn btn-navy" style={{ flex: 1 }} onClick={() => setIdx(idx + 1)}>ถัดไป <Icon name="ChevronRight" size={22} /></button>
                : <button className="btn btn-navy" style={{ flex: 1 }} onClick={() => { const n = PHASES.findIndex(p => p[0] === phase); if (n < 2) changePhase(PHASES[n + 1][0]); else setFocus(false); }}>{phase === 'after' ? 'เสร็จสิ้น' : 'ช่วงถัดไป'} <Icon name="ChevronsRight" size={22} /></button>}
            </div>
          </div>
        ) : (
          <div className="stack fade-in" key={phase} style={{ marginTop: 14 }}>
            {steps.map((s, i) => <GuideStepCard key={i} step={s} n={i + 1} hazard={k} />)}
          </div>
        )}

        {/* ฉบับพิมพ์: แสดงทุกช่วง */}
        <div className="print-only">
          {PHASES.filter(p => p[0] !== phase).map(([p, l]) => (
            <div key={p}><h2 style={{ fontSize: 20, margin: '16px 0 10px' }}>{l}</h2>{g.phases[p].map((s, i) => <GuideStepCard key={i} step={s} n={i + 1} hazard={k} />)}</div>
          ))}
        </div>

        <div className="two-col" style={{ marginTop: 6 }}>
          <div>
            <div className="sec-h"><h3 className="row" style={{ gap: 8 }}><Icon name="Ban" size={20} color="var(--red)" />สิ่งที่ห้ามทำ</h3></div>
            <div className="card" style={{ padding: '4px 16px' }}>
              {g.dont.map((d, i) => (
                <div key={i} className="list-i">
                  <span className="li-ic" style={{ background: 'var(--red-soft)', color: 'var(--red)', position: 'relative' }}><Icon name="X" size={22} stroke={3} /></span>
                  <span style={{ flex: 1, fontSize: 16, lineHeight: 1.45 }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="sec-h"><h3 className="row" style={{ gap: 8 }}><Icon name="Backpack" size={20} color="var(--orange-dk)" />กระเป๋ายังชีพ</h3><span className="muted" style={{ fontSize: 14 }}>เตรียมแล้ว {checked.length}/{g.kit.length}</span></div>
            <div className="card" style={{ padding: '4px 16px' }}>
              <div className="progress" style={{ margin: '12px 0 4px', height: 8 }}><i style={{ width: (checked.length / g.kit.length * 100) + '%', background: 'var(--green)' }} /></div>
              {g.kit.map((it, i) => {
                const on = checked.includes(i);
                return <button key={i} className={'kit-i' + (on ? ' on' : '')} role="checkbox" aria-checked={on} onClick={() => fc.toggleKit(k, i)}><span className="cb">{on && <Icon name="Check" size={16} stroke={3.2} />}</span><span className="t">{it}</span></button>;
              })}
            </div>
          </div>
        </div>

        <div className="row no-print" style={{ gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => window.print()}><Icon name="Printer" size={18} /> พิมพ์ / บันทึก PDF</button>
          <button className="btn btn-soft btn-sm" style={{ flex: 1 }} onClick={() => fc.go('feed')}><Icon name="Newspaper" size={18} /> ข่าว{h.short}ล่าสุด</button>
        </div>
        <p className="muted" style={{ fontSize: 14, textAlign: 'center', margin: '18px 0 24px' }}>ข้อมูลเบื้องต้น · โปรดปฏิบัติตามคำสั่งเจ้าหน้าที่ในพื้นที่</p>
      </div>
    </div>
  );
}

Object.assign(window, { GuideArt, GuideStepCard, GuideQuickRow, GuideScreen, GuideDetailScreen, PHASES });
