import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../supabase.js';
import Calendar from '../components/Calendar.jsx';
import { Num } from '../lib/motion.js';
import { monthLabel, monthStart, today, rs, addDays, shiftMonth, parse, istDay } from '../lib/dates.js';
import { spentOf, mealsOf, kcalOf, routineDone } from '../lib/data.js';

/** Days in a row with a workout, counting back from today (or yesterday if today is not logged yet). */
function streak(days, test) {
  let d = today(), n = 0;
  if (!test(days[d])) d = addDays(d, -1);
  while (test(days[d]) && n < 400) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------- month totals (expenses / income, per category) ---------- */
const blank = () => ({ exp: 0, inc: 0, cat: {} });
const kindOf = (e) => (e.entry_type === 'income' ? 'inc' : !e.entry_type || e.entry_type === 'expense' ? 'exp' : null); // transfers are ignored
function addRow(map, e) {
  const k = kindOf(e); if (!k) return;
  const m = (map[istDay(e.spent_at).slice(0, 7)] ||= blank());
  const a = Number(e.amount) || 0, c = String(e.category_id ?? 'x');
  m[k] += a;
  (m.cat[c] ||= { exp: 0, inc: 0 })[k] += a;
}

/** The six months before `month`, one query, cached for 3 minutes (only used for the chart and the "vs last month" numbers). */
const histCache = new Map();
async function fetchHist(month) {
  const from = monthStart(shiftMonth(month, -6)), to = monthStart(month), out = {};
  for (let page = 0; page < 8; page++) {
    const { data, error } = await supabase.from('expenses').select('amount,spent_at,category_id,entry_type')
      .gte('spent_at', from + 'T00:00:00+05:30').lt('spent_at', to + 'T00:00:00+05:30')
      .order('spent_at').order('id').range(page * 1000, page * 1000 + 999);
    if (error) throw new Error(error.message);
    for (const e of data) addRow(out, e);
    if (data.length < 1000) break;
  }
  return out;
}

/* ---------- small helpers ---------- */
const split = (n) => {
  const [i, c] = Math.abs(Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.');
  return [`₹${i}`, `.${c}`];
};
const pctOf = (cur, prev) => (prev > 0 ? ((cur - prev) / prev) * 100 : null);
const pctTxt = (p) => `${Math.abs(p).toFixed(2)}%`;
const arrow = (p) => (p >= 0 ? '↗' : '↘');
const short = (k) => parse(monthStart(k)).toLocaleDateString('en-US', { month: 'short' });

const ICONS = [
  [/groc|super|market|veg|fruit|kirana/i, <><circle cx="9" cy="19" r="1.4" /><circle cx="17" cy="19" r="1.4" /><path d="M3 4h2.5l2 10.5h10l1.8-7.5H6.6" /></>],
  [/cloth|shoe|fashion|wear|shop/i, <path d="M8 4 3.5 7l2 3 2-1v10h9V9l2 1 2-3L16 4a4 4 0 0 1-8 0Z" />],
  [/cafe|coffee|restaurant|food|eat|dining|snack|tea|swiggy|zomato/i, <><path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" /><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3" /></>],
  [/sport|gym|fit|health|medic/i, <path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />],
  [/trans|fuel|petrol|cab|uber|ola|travel|metro|bus|auto/i, <path d="M5 16v-5l1.7-4.3a2 2 0 0 1 1.9-1.2h6.8a2 2 0 0 1 1.9 1.2L19 11v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13.5h.01M16.5 13.5h.01" />],
  [/bill|rent|recharge|electric|wifi|utilit|emi|loan|fee/i, <path d="M6 3h12v18l-3-2-3 2-3-2-3 2ZM9 8h6M9 12h6" />],
  [/salary|income|transfer|save|invest|cash/i, <><circle cx="12" cy="12" r="8" /><path d="M9.5 8.5h5M9.5 11h5M9.5 8.5c3.5 0 3.5 4.5 0 4.5L14 16.5" /></>],
];
const TAG = <path d="M3.5 12.2V5A1.5 1.5 0 0 1 5 3.5h7.2l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0ZM8 8h.01" />;
const Svg = ({ children, s = 20 }) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
const iconFor = (name) => (ICONS.find(([re]) => re.test(name)) || [null, TAG])[1];

/* chart geometry (viewBox units) */
const W = 360, H = 170, X0 = 22, X1 = 338, YT = 80, YB = 146;
function smooth(p) {
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export default function Home({ month, days, refs, selected, onPick, budget, shift, dir }) {
  const t = today(), x = days[t];
  const monthSpent = Object.values(days).reduce((s, d) => s + spentOf(d), 0);
  const gymStreak = streak(days, (d) => (d?.gym || []).length > 0);
  const stats = [
    ['Spent today', rs(spentOf(x)), `${rs(monthSpent)} this month`],
    ['Gym', (x?.gym || []).length ? 'Done' : '—', (x?.gym || []).length ? `${x.gym.length} exercise${x.gym.length > 1 ? 's' : ''}${gymStreak > 1 ? ` · ${gymStreak}-day streak` : ''}` : gymStreak ? `${gymStreak}-day streak` : 'not yet today'],
    ['Meals', `${mealsOf(x)}/4`, kcalOf(x) ? `${Math.round(kcalOf(x))} kcal` : 'nothing logged'],
    ['Routine', refs.routine.length ? `${routineDone(x)}/${refs.routine.length}` : '—', refs.routine.length ? `${Math.round(routineDone(x) / refs.routine.length * 100)}% done` : 'no plan'],
  ];

  const [mode, setMode] = useState('exp');          // 'exp' | 'inc'
  const [calOpen, setCalOpen] = useState(false);
  const [allCats, setAllCats] = useState(false);
  const [act, setAct] = useState(5);                // which month the tooltip is on

  const [hist, setHist] = useState(() => histCache.get(month)?.data || {});
  useEffect(() => {
    const c = histCache.get(month);
    if (c && Date.now() - c.t < 180000) { setHist((h) => ({ ...h, ...c.data })); return; }
    let off = false;
    fetchHist(month).then((data) => { histCache.set(month, { t: Date.now(), data }); if (!off) setHist((h) => ({ ...h, ...data })); }).catch(() => { /* chart just shows what it has */ });
    return () => { off = true; };
  }, [month]);
  useEffect(() => { setAct(5); }, [month, mode]);

  // this month comes live from `days` (so it updates the moment you log something)
  const cur = useMemo(() => {
    const map = {};
    for (const d of Object.values(days)) for (const e of d.expenses || []) addRow(map, e);
    return map[month] || blank();
  }, [days, month]);

  const keys = Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5));
  const prevOfFirst = shiftMonth(month, -6);
  const aggOf = (k) => (k === month ? cur : hist[k] || blank());
  const vals = keys.map((k) => aggOf(k)[mode]);
  const deltaAt = (i) => pctOf(vals[i], i > 0 ? vals[i - 1] : aggOf(prevOfFirst)[mode]);

  const total = vals[5];
  const trend = deltaAt(5);
  const isNow = month === t.slice(0, 7);
  const goodWhenUp = mode === 'inc';

  /* chart */
  const xs = vals.map((_, i) => X0 + (i * (X1 - X0)) / 5);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const ys = vals.map((v) => (hi === lo ? (YT + YB) / 2 : YB - ((v - lo) / (hi - lo)) * (YB - YT)));
  const pts = [[0, ys[0]], ...xs.map((px, i) => [px, ys[i]]), [W, ys[5]]];
  const line = smooth(pts);
  const tipDelta = deltaAt(act);
  const [tInt, tCents] = split(vals[act]);
  const [aInt, aCents] = split(total);

  /* categories */
  const prevCats = aggOf(keys[4]).cat;
  const names = Object.fromEntries(refs.cats.map((c) => [String(c.id), c.name]));
  const catRows = Object.entries(cur.cat)
    .map(([id, v]) => ({ id, name: names[id] || 'Other', amt: v[mode], prev: prevCats[id]?.[mode] || 0 }))
    .filter((r) => r.amt > 0)
    .sort((a, b) => b.amt - a.amt);
  const shown = allCats ? catRows : catRows.slice(0, 4);

  return (
    <>
      <section className="dh">
        <div className="seg" role="tablist" aria-label="Show">
          <button role="tab" aria-selected={mode === 'inc'} className={mode === 'inc' ? 'on' : ''} onClick={() => setMode('inc')}><Svg s={18}><path d="M12 5v10m0 0-4-4m4 4 4-4M5 19h14" /></Svg>Income</button>
          <button role="tab" aria-selected={mode === 'exp'} className={mode === 'exp' ? 'on' : ''} onClick={() => setMode('exp')}><Svg s={18}><path d="M12 15V5m0 0-4 4m4-4 4 4M5 19h14" /></Svg>Expenses</button>
        </div>

        <div className="trend-row">
          {trend !== null
            ? <span className="trend">{arrow(trend)} {pctTxt(trend)} {isNow ? 'this month' : `in ${short(month)}`}</span>
            : <span className="trend">{monthLabel(month)}</span>}
        </div>

        <div className="amt-row">
          <div className="amt" key={mode} aria-label={`${mode === 'exp' ? 'Expenses' : 'Income'} in ${monthLabel(month)}`}><Num v={aInt} /><span className="c">{aCents}</span></div>
          <button className={`cal-btn ${calOpen ? 'on' : ''}`} onClick={() => setCalOpen((o) => !o)} aria-pressed={calOpen} aria-label="Calendar">
            <Svg s={22}><rect x="3.5" y="5" width="17" height="15" rx="3.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Svg>
          </button>
        </div>

        <div className="spark">
          <div className="spark-in" style={{ '--x': `${(xs[act] / W) * 100}%`, '--y': `${(ys[act] / H) * 100}%` }}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Last six months">
            <defs>
              <linearGradient id="spA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".34" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              <radialGradient id="spG"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
            </defs>
            <g key={`${mode}-${month}`}>
              <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#spA)" className="sp-area" />
              <path d={line} pathLength="1" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="sp-line" />
            </g>
            {xs.map((px, i) => i !== act && <circle key={i} cx={px} cy={ys[i]} r="2.4" fill="#fff" opacity=".6" />)}
            <g className="sp-node" style={{ transform: `translate(${xs[act]}px, ${ys[act]}px)` }}>
              <circle r="17" fill="url(#spG)" /><circle r="5.5" fill="#fff" stroke="rgba(61,9,4,.35)" strokeWidth="1.5" />
            </g>
            {xs.map((px, i) => <rect key={i} x={px - (X1 - X0) / 10} y="0" width={(X1 - X0) / 5} height={H} fill="transparent" onPointerEnter={() => setAct(i)} onClick={() => setAct(i)} />)}
          </svg>
          <div className="tip-ar" />
          <div className="tip">
            <div className="tip-top">
              <span className="tip-amt">{tInt}<i>{tCents}</i></span>
              {tipDelta !== null && <span className="tip-pill">{arrow(tipDelta)} {pctTxt(tipDelta)}</span>}
            </div>
            <div className="tip-sub">for {monthLabel(keys[act])}</div>
          </div>
          </div>
          <div className="mlabels">
            {keys.map((k, i) => <button key={k} className={i === act ? 'on' : ''} style={{ left: `${(xs[i] / W) * 100}%` }} onClick={() => setAct(i)}>{short(k)}</button>)}
          </div>
        </div>
      </section>

      <div className="home-low">
        {calOpen && (
          <section className="cal-panel swap">
            <div className="row month-h">
              <button className="pill" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
              <b key={month} className="month-name">{monthLabel(month)}</b>
              <button className="pill" onClick={() => shift(1)} disabled={month >= t.slice(0, 7)} aria-label="Next month">›</button>
              <span className="muted" style={{ marginLeft: 'auto' }}>tap a day</span>
            </div>
            <Calendar month={month} days={days} selected={selected} onPick={onPick} budget={budget} dir={dir} />
            <div className="legend"><span className="g">● on track</span><span className="y">● over budget / missed</span><span className="l">● today</span><span className="n">● nothing logged</span></div>
          </section>
        )}

        <div className="sec-h">
          <h2>Categories</h2>
          {catRows.length > 4 && <button className="view-all" onClick={() => setAllCats((a) => !a)}>{allCats ? 'Show less' : 'View All'}</button>}
        </div>
        {shown.length ? (
          <div className="cats">
            {shown.map((r, i) => {
              const [ci, cc] = split(r.amt), p = pctOf(r.amt, r.prev);
              const good = p !== null && (p >= 0) === goodWhenUp;
              return (
                <div key={r.id} className="cat" style={{ '--i': i }}>
                  <div className="cat-top"><span className="cat-name">{r.name}</span><span className="cat-ic"><Svg>{iconFor(r.name)}</Svg></span></div>
                  <div className="cat-amt">{ci}<i>{cc}</i></div>
                  <div className={`cat-d ${p === null ? '' : good ? 'good' : 'bad'}`}>
                    {p === null ? <span className="muted">new this month</span> : <><b>{arrow(p)} {pctTxt(p)}</b> from last month</>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : <p className="cats-empty">{mode === 'exp' ? 'No expenses logged' : 'No income logged'} in {monthLabel(month)}.</p>}

        <div className="sec-h"><h2>Today</h2></div>
        <div className="stats">
          {stats.map(([l, v, s]) => <div key={l} className="st"><div className="muted">{l}</div><div className="n serif"><Num v={v} /></div><div className="muted tiny">{s}</div></div>)}
        </div>
      </div>
    </>
  );
}
