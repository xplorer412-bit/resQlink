// Feed ข่าว: ติดตามข่าวสารและเตือนภัยทุกประเภท

const LEVELS = {
  red: { label: 'วิกฤต', color: 'var(--red)', chip: 'chip-red' },
  orange: { label: 'เตือนภัย', color: 'var(--orange-dk)', chip: 'chip-orange' },
  yellow: { label: 'เฝ้าระวัง', color: 'var(--orange)', chip: 'chip-orange' },
  info: { label: 'ข่าวสาร', color: 'var(--line-2)', chip: 'chip-gray' },
};
const KINDS = {
  alert: { label: 'เตือนภัย', icon: 'TriangleAlert' },
  update: { label: 'อัปเดตสถานการณ์', icon: 'RefreshCw' },
  shelter: { label: 'ศูนย์พักพิง / บริการ', icon: 'House' },
  road: { label: 'การจราจร / เส้นทาง', icon: 'Construction' },
  official: { label: 'ประกาศทางการ', icon: 'Landmark' },
  community: { label: 'ชุมชน / อาสา', icon: 'Users' },
};
const FEED_TABS = [['all', 'ทั้งหมด', 'Newspaper'], ['follow', 'กำลังติดตาม', 'Star'], ['urgent', 'เตือนภัยด่วน', 'Siren'], ['saved', 'บันทึกไว้', 'Bookmark']];

function FeedCard({ n, onOpen }) {
  const fc = useFC();
  const lv = LEVELS[n.level];
  const k = KINDS[n.kind];
  const saved = fc.savedFeed.includes(n.id);
  const following = fc.followAreas.includes(n.area);
  return (
    <article className="card fcard fade-in" style={{ borderLeftColor: lv.color }}>
      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <span className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          <HazardChip type={n.hazard} />
          <span className={'chip ' + lv.chip}><Icon name={k.icon} size={14} />{n.level === 'red' ? 'วิกฤต' : k.label}</span>
        </span>
        <span className="muted" style={{ fontSize: 14 }}>{timeAgo(n.at)}</span>
      </div>
      <button style={{ textAlign: 'left', display: 'block', width: '100%', marginTop: 10 }} onClick={onOpen}>
        <h3 style={{ fontSize: 18, lineHeight: 1.35 }}>{n.title}</h3>
        <p className="clamp" style={{ fontSize: 15.5, color: 'var(--ink-2)', marginTop: 6, lineHeight: 1.55 }}>{n.body}</p>
      </button>
      {n.stats && <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 10 }}>{n.stats.map(([a, b]) => <span key={a} className="chip chip-gray">{a} <b style={{ color: 'var(--ink)' }}>{b}</b></span>)}</div>}
      <p style={{ fontSize: 14, marginTop: 10, color: 'var(--ink-3)' }} className="row">
        <Icon name="MapPin" size={14} /> {n.area} · {n.src}
        {n.verified ? <span className="verified"><Icon name="BadgeCheck" size={15} />ยืนยันแล้ว</span> : <span>· ข้อมูลจากชุมชน</span>}
      </p>
      <div className="acts">
        <button className={saved ? 'on' : ''} onClick={() => { fc.toggleSaved(n.id); fc.toast(saved ? 'นำออกจากรายการที่บันทึก' : 'บันทึกข่าวแล้ว'); }} aria-pressed={saved}><Icon name={saved ? 'BookmarkCheck' : 'Bookmark'} size={18} />{saved ? 'บันทึกแล้ว' : 'บันทึก'}</button>
        <button onClick={() => fc.share(n.title, n.body)}><Icon name="Share2" size={18} />แชร์</button>
        <button className={following ? 'on' : ''} onClick={() => { fc.toggleFollowArea(n.area); fc.toast(following ? 'เลิกติดตาม ' + n.area : 'ติดตาม ' + n.area + ' แล้ว'); }} aria-pressed={following}><Icon name={following ? 'BellRing' : 'BellPlus'} size={18} /><span className="hide-xs">{following ? 'ติดตามอยู่' : 'ติดตามพื้นที่'}</span></button>
      </div>
    </article>
  );
}

function SituationCard({ hazard, compact }) {
  const fc = useFC();
  const s = RQL_DATA.SITUATION[hazard]; const h = RQL_DATA.HAZARDS[hazard];
  if (!s) return null;
  return (
    <button className="card" onClick={() => fc.go('guide', { h: hazard })} style={{ textAlign: 'left', minWidth: compact ? 232 : undefined, flex: compact ? 'none' : undefined }}>
      <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
        <span className="row muted" style={{ gap: 8, fontSize: 14 }}><Icon name={h.icon} size={16} />{h.short} · {s.place}</span>
        <span className={'chip ' + (s.level === 'วิกฤต' ? 'chip-red' : 'chip-gray')} style={{ height: 24 }}>{s.level}</span>
      </div>
      <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>{s.label}</p>
      <div className="row" style={{ alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <b className="fig" style={{ fontSize: compact ? 28 : 36, color: 'var(--ink)' }}>{s.value}</b>
        <span style={{ fontSize: 14, color: 'var(--ink-2)' }}>{s.delta}</span>
      </div>
    </button>
  );
}

function FeedScreen() {
  const fc = useFC();
  const [tab, setTab] = useState('all');
  const [hz, setHz] = useState('all');
  const [kind, setKind] = useState('all');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(10);
  const [snap, setSnap] = useState(() => new Set(fc.feed.map(n => n.id)));
  const scrollRef = useRef(); const sentinel = useRef();
  useEffect(() => { fc.markFeedSeen(); }, []);

  const pending = fc.feed.filter(n => !snap.has(n.id));
  const showNew = () => { setSnap(new Set(fc.feed.map(n => n.id))); fc.markFeedSeen(); if (scrollRef.current) scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' }); };

  const list = fc.feed.filter(n => snap.has(n.id))
    .filter(n => tab === 'all' || (tab === 'follow' && (fc.followHazards.includes(n.hazard) || fc.followAreas.includes(n.area))) || (tab === 'urgent' && (n.level === 'red' || n.level === 'orange')) || (tab === 'saved' && fc.savedFeed.includes(n.id)))
    .filter(n => (hz === 'all' || n.hazard === hz) && (kind === 'all' || n.kind === kind) && (!q || (n.title + n.body + n.area + n.src).includes(q)));
  const shown = list.slice(0, limit);

  useEffect(() => {
    const el = sentinel.current; if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) setLimit(l => l + 10); }, { root: scrollRef.current, rootMargin: '200px' });
    io.observe(el); return () => io.disconnect();
  }, [list.length > limit]);

  const urgent = fc.feed.filter(n => n.level === 'red').slice(0, 3);
  const sitKeys = hz !== 'all' ? [hz] : (fc.followHazards.length ? fc.followHazards : ['flood']);
  const counts = (pred) => fc.feed.filter(pred).length;

  const TabsSide = () => (
    <>
      {FEED_TABS.map(([k, l, ic]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setLimit(10); }}><Icon name={ic} size={18} />{l}</button>)}
      <h4 style={{ fontSize: 13, color: 'var(--ink-3)', margin: '16px 10px 6px', fontWeight: 600 }}>ประเภทข่าว</h4>
      <button className={kind === 'all' ? 'on' : ''} onClick={() => setKind('all')}><Icon name="List" size={18} />ทุกประเภท</button>
      {Object.entries(KINDS).map(([k, v]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}><Icon name={v.icon} size={18} />{v.label}<span className="muted" style={{ marginLeft: 'auto', fontSize: 13 }}>{counts(n => n.kind === k)}</span></button>)}
    </>
  );

  return (
    <div className="screen" style={{ '--maxw': '1320px' }}>
      <AppHeader title={<span className="row" style={{ gap: 10 }}>ข่าวสารและเตือนภัย <span className="live"><i />สด</span></span>} sub={'อัปเดตจากหน่วยงานและชุมชน · ' + fc.feed.length + ' รายการ'}
        right={<><button className="iconbtn" onClick={() => { showNew(); fc.toast(pending.length ? 'โหลดข่าวใหม่ ' + pending.length + ' รายการ' : 'ข่าวเป็นปัจจุบันแล้ว'); }} aria-label="รีเฟรช"><Icon name="RefreshCw" size={20} color="var(--navy)" /></button><BellButton /></>} />
      <div className="scroll pad" ref={scrollRef}>
        <div className="feed-layout">
          <aside className="feed-left"><TabsSide /></aside>

          <div>
            <p className="sr-only" aria-live="polite">{pending.length > 0 ? 'มีข่าวใหม่ ' + pending.length + ' รายการ' : ''}</p>
            {pending.length > 0 && <button className="newpill" onClick={showNew}><Icon name="ArrowUp" size={18} /> มีข่าวใหม่ {pending.length} รายการ</button>}
            <div className="filters flush" style={{ padding: '0 0 10px', gap: 10 }}>
              {sitKeys.map(k => <SituationCard key={k} hazard={k} compact={sitKeys.length > 1} />)}
            </div>
            <div className="seg feed-top-filters" style={{ marginBottom: 10 }}>
              {FEED_TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setLimit(10); }} style={{ fontSize: 14 }}>{l}</button>)}
            </div>
            <div className="search" style={{ marginBottom: 10 }}><Icon name="Search" size={20} color="var(--ink-3)" /><input placeholder="ค้นหาข่าว พื้นที่ หรือหน่วยงาน" value={q} onChange={e => setQ(e.target.value)} aria-label="ค้นหาข่าว" />{q && <button onClick={() => setQ('')} aria-label="ล้าง"><Icon name="X" size={20} color="var(--ink-3)" /></button>}</div>
            <HazardFilter value={hz} onChange={(v) => { setHz(v); setLimit(10); }} style={{ padding: '0 0 8px' }} />
            <div className="filters feed-top-filters" style={{ padding: '0 0 12px' }}>
              <button className={'fchip' + (kind === 'all' ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setKind('all')}>ทุกประเภท</button>
              {Object.entries(KINDS).map(([k, v]) => <button key={k} className={'fchip' + (kind === k ? ' on' : '')} style={{ height: 36, fontSize: 14 }} onClick={() => setKind(k)}><Icon name={v.icon} size={15} />{v.label}</button>)}
            </div>

            {tab === 'follow' && <p className="muted" style={{ fontSize: 14, marginBottom: 10 }}>ติดตาม: {fc.followHazards.map(k => RQL_DATA.HAZARDS[k].short).join(', ') || '—'}{fc.followAreas.length > 0 && ' · พื้นที่: ' + fc.followAreas.join(', ')} · <button style={{ color: 'var(--link)', fontWeight: 600 }} onClick={() => fc.tab('profile')}>ตั้งค่า</button></p>}
            <div className="stack">
              {shown.length === 0 && <div className="card muted" style={{ textAlign: 'center', padding: 30 }}>{tab === 'saved' ? 'ยังไม่มีข่าวที่บันทึกไว้' : 'ไม่พบข่าวที่ตรงกับตัวกรอง'}</div>}
              {shown.map(n => <FeedCard key={n.id} n={n} onOpen={() => fc.go('feed-item', { id: n.id })} />)}
            </div>
            {list.length > limit && <div ref={sentinel}><button className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: 12 }} onClick={() => setLimit(limit + 10)}>โหลดเพิ่ม ({list.length - limit})</button></div>}
            {list.length > 0 && list.length <= limit && <p className="muted" style={{ textAlign: 'center', fontSize: 14, margin: '16px 0' }}>แสดงครบ {list.length} รายการแล้ว</p>}
          </div>

          <aside className="feed-right">
            <div className="card">
              <h3 style={{ fontSize: 17, display: 'flex', gap: 8, alignItems: 'center' }}><Icon name="Siren" size={20} color="var(--red)" />เตือนภัยด่วน</h3>
              {urgent.map(n => (
                <button key={n.id} className="list-i" style={{ alignItems: 'flex-start' }} onClick={() => fc.go('feed-item', { id: n.id })}>
                  <HazardIcon type={n.hazard} size={36} iconSize={18} />
                  <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 14, lineHeight: 1.35, display: 'block' }}>{n.title}</b><span className="muted" style={{ fontSize: 13 }}>{timeAgo(n.at)}</span></span>
                </button>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontSize: 17, marginBottom: 10 }}>ภัยที่ติดตาม</h3>
              <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>
                {RQL_DATA.HAZARD_KEYS.filter(k => k !== 'other').map(k => {
                  const h = RQL_DATA.HAZARDS[k]; const on = fc.followHazards.includes(k);
                  return <button key={k} className="chip" aria-pressed={on} onClick={() => fc.toggleFollowHazard(k)} style={{ background: on ? 'var(--navy)' : 'var(--raise)', color: on ? '#fff' : 'var(--ink-2)', height: 32, cursor: 'pointer' }}><Icon name={on ? 'Check' : h.icon} size={14} />{h.short}</button>;
                })}
              </div>
            </div>
            <div className="card">
              <h3 style={{ fontSize: 17, marginBottom: 6 }}>สายด่วน</h3>
              {[['1784', 'ปภ. (ทุกภัย)'], ['1669', 'การแพทย์ฉุกเฉิน'], ['199', 'ดับเพลิง / สารเคมี'], ['1182', 'กรมอุตุนิยมวิทยา'], ['1422', 'กรมควบคุมโรค'], ['1650', 'กรมควบคุมมลพิษ']].map(([n, l]) => (
                <a key={n} href={'tel:' + n} className="list-i" style={{ padding: '10px 0' }}><b className="tel" style={{ fontSize: 18, color: 'var(--red-dk)', width: 56 }}>{n}</b><span style={{ flex: 1, fontSize: 15 }}>{l}</span><Icon name="Phone" size={18} color="var(--ink-3)" /></a>
              ))}
            </div>
            <button className="card" style={{ textAlign: 'left', display: 'flex', gap: 12, alignItems: 'center' }} onClick={() => fc.go('guides')}>
              <HazardIcon type="other" size={44} /><span style={{ flex: 1 }}><b style={{ fontFamily: 'var(--f-head)' }}>คู่มือรับมือภัยพิบัติ</b><br /><span className="muted" style={{ fontSize: 14 }}>12 ภัย · มีภาพประกอบทุกขั้นตอน</span></span><Icon name="ChevronRight" size={20} />
            </button>
          </aside>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

function FeedDetailScreen() {
  const fc = useFC();
  const n = fc.feed.find(x => x.id === fc.params.id);
  const lv = LEVELS[n.level]; const h = RQL_DATA.HAZARDS[n.hazard];
  const g = RQL_GUIDES[n.hazard] || RQL_GUIDES.other;
  const related = fc.feed.filter(x => x.id !== n.id && (x.hazard === n.hazard || x.area === n.area)).slice(0, 4);
  const saved = fc.savedFeed.includes(n.id);
  return (
    <div className="screen">
      <AppHeader title="รายละเอียดข่าว" sub={h.label} back right={<button className="iconbtn" onClick={() => fc.share(n.title, n.body)} aria-label="แชร์"><Icon name="Share2" size={20} color="var(--navy)" /></button>} />
      <div className="scroll pad">
        <div className="two-col wide-l">
          <div>
            <article className="card fcard" style={{ borderLeftColor: lv.color }}>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}><HazardChip type={n.hazard} full /><span className={'chip ' + lv.chip}>{lv.label}</span><span className="chip chip-gray"><Icon name={KINDS[n.kind].icon} size={14} />{KINDS[n.kind].label}</span></div>
              <h1 style={{ fontSize: 'clamp(22px, 3vw, 28px)', lineHeight: 1.35, marginTop: 12, color: 'var(--navy)' }}>{n.title}</h1>
              <p className="row muted" style={{ fontSize: 14, marginTop: 8, flexWrap: 'wrap', gap: 8 }}>
                <span className="row" style={{ gap: 4 }}><Icon name="Building2" size={15} />{n.src}</span>
                {n.verified && <span className="verified"><Icon name="BadgeCheck" size={15} />ยืนยันแล้ว</span>}
                <span>· {timeAgo(n.at)}</span>
              </p>
              <p style={{ fontSize: 17, lineHeight: 1.7, marginTop: 14 }}>{n.body}</p>
              {n.stats && <div className="stat-grid" style={{ marginTop: 14 }}>{n.stats.map(([a, b]) => <div key={a} style={{ background: 'var(--bg)', borderRadius: 14, padding: 12 }}><div className="muted" style={{ fontSize: 13 }}>{a}</div><b style={{ fontFamily: 'var(--f-head)', fontSize: 22, color: 'var(--ink)' }}>{b}</b></div>)}</div>}
              <div className="map" style={{ height: 180, borderRadius: 16, marginTop: 14 }}>
                <MapZones items={[{ id: n.id, hazard: n.hazard, x: 52, y: 48 }]} scale={2} />
                <span className="pin sel" style={{ left: '52%', top: '48%' }}><span className="pb" style={{ background: 'var(--navy)' }}><Icon name={h.icon} size={22} color="#fff" /></span></span>
                <span className="chip chip-navy" style={{ position: 'absolute', left: 10, bottom: 10 }}><Icon name="MapPin" size={14} />{n.area}</span>
              </div>
              <div className="row" style={{ gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => fc.toggleSaved(n.id)}><Icon name={saved ? 'BookmarkCheck' : 'Bookmark'} size={18} />{saved ? 'บันทึกแล้ว' : 'บันทึก'}</button>
                <HotlineButton hazard={n.hazard} style={{ flex: 1 }} />
                {fc.role === 'victim' && <button className="btn btn-red btn-sm" style={{ flex: 1 }} onClick={() => fc.go('sos')}><Icon name="Siren" size={18} />ขอความช่วยเหลือ</button>}
              </div>
            </article>
          </div>
          <div>
            <div className="sec-h"><h3>ควรทำอย่างไร</h3><button onClick={() => fc.go('guide', { h: n.hazard, phase: 'during' })}>คู่มือ{h.short}</button></div>
            <div className="stack">{g.phases.during.slice(0, 2).map((s, i) => <GuideStepCard key={i} step={s} n={i + 1} hazard={n.hazard} compact />)}</div>
            {related.length > 0 && <>
              <div className="sec-h"><h3>ข่าวที่เกี่ยวข้อง</h3></div>
              <div className="card" style={{ padding: '2px 16px' }}>
                {related.map(r => (
                  <button key={r.id} className="list-i" style={{ alignItems: 'flex-start' }} onClick={() => fc.go('feed-item', { id: r.id })}>
                    <span style={{ width: 5, alignSelf: 'stretch', borderRadius: 3, background: LEVELS[r.level].color, flex: 'none' }} />
                    <span style={{ flex: 1 }}><b style={{ fontFamily: 'var(--f-head)', fontSize: 15.5, lineHeight: 1.35, display: 'block' }}>{r.title}</b><span className="muted" style={{ fontSize: 13 }}>{r.src} · {timeAgo(r.at)}</span></span>
                  </button>
                ))}
              </div>
            </>}
          </div>
        </div>
        <div style={{ height: 24 }} />
      </div>
    </div>
  );
}

// รายการข่าวย่อสำหรับหน้าหลัก
function FeedMini({ limit = 3 }) {
  const fc = useFC();
  let list = fc.feed.filter(n => fc.followHazards.includes(n.hazard));
  if (!list.length) list = fc.feed;
  return (
    <div className="card" style={{ padding: '2px 16px' }}>
      {list.slice(0, limit).map(n => (
        <button key={n.id} className="list-i" style={{ alignItems: 'flex-start' }} onClick={() => fc.go('feed-item', { id: n.id })}>
          <HazardIcon type={n.hazard} size={40} iconSize={20} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontFamily: 'var(--f-head)', fontSize: 15.5, lineHeight: 1.35, display: 'block' }}>{n.title}</b>
            <span className="muted" style={{ fontSize: 13 }}>{n.src} · {timeAgo(n.at)}</span>
          </span>
          {n.level === 'red' && <span className="chip chip-red" style={{ height: 24, fontSize: 12 }}>ด่วน</span>}
        </button>
      ))}
    </div>
  );
}

Object.assign(window, { FeedScreen, FeedDetailScreen, FeedCard, FeedMini, SituationCard, LEVELS, KINDS });
