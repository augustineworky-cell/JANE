import { useEffect, useState } from 'react';
import { loadCycle } from '../lib/data.js';
import { today, addDays, cycleStartOf, istDay, dayLabel, rs, parse } from '../lib/dates.js';

const GREEN = '#0f6e3f', RED = '#b3261e';
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const signed = (n) => (Math.round(n) < 0 ? '−' : '+') + rs(Math.abs(n));
const tone = (n) => (Math.round(n) < 0 ? RED : GREEN);

/** Salary logged in the cycle ÷ days in the cycle = what you "earn" per day. Profit of a day = that minus what you spent that day. */
export function calcProfit(cyc, t = today()) {
  const total = daysBetween(cyc.start, cyc.end) + 1;
  const income = cyc.expenses.filter((e) => e.entry_type === 'income').reduce((s, e) => s + Number(e.amount), 0);
  const perDay = income / total;
  const spent = {};
  for (const e of cyc.expenses) if (!e.entry_type || e.entry_type === 'expense') { const d = istDay(e.spent_at); spent[d] = (spent[d] || 0) + Number(e.amount); }
  const n = Math.max(1, Math.min(total, daysBetween(cyc.start, t) + 1));
  let spentSoFar = 0;
  for (let i = 0; i < n; i++) spentSoFar += spent[addDays(cyc.start, i)] || 0;
  const rows = Array.from({ length: Math.min(7, n) }, (_, i) => { const d = addDays(t, -i); const s = spent[d] || 0; return { d, s, diff: perDay - s }; });
  return { total, income, perDay, n, earnedSoFar: perDay * n, spentSoFar, profitSoFar: perDay * n - spentSoFar, rows };
}

export default function DailyProfit({ refreshKey }) {
  const [cyc, setCyc] = useState(null);
  const [err, setErr] = useState('');
  const t = today(), start = cycleStartOf(t);
  useEffect(() => {
    let off = false;
    loadCycle(start).then((c) => { if (!off) { setCyc(c); setErr(''); } }).catch((e) => { if (!off) setErr(e.message); });
    return () => { off = true; };
  }, [start, refreshKey]);

  if (err) return <section className="card" style={{ marginTop: 12 }}><p className="err">{err}</p></section>;
  if (!cyc) return null;
  const r = calcProfit(cyc, t);
  if (!r.income) return (
    <section className="card" style={{ marginTop: 12 }}>
      <div className="blk-h"><span>Daily profit</span></div>
      <p className="muted small" style={{ margin: 0 }}>Log your salary as <b>Income</b> to see how much you earn per day and your profit each day.</p>
    </section>
  );
  const today0 = r.rows[0];
  return (
    <section className="card" style={{ marginTop: 12 }}>
      <div className="blk-h"><span>Daily profit</span><span className="tiny">{rs(r.income)} ÷ {r.total} days = {rs(r.perDay)} per day</span></div>

      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginTop: 6 }}>
        <div>
          <div className="muted tiny">Today · earned {rs(r.perDay)} · spent {rs(today0.s)}</div>
          <div className="serif" style={{ fontSize: 30, fontWeight: 600, color: tone(today0.diff) }}>{signed(today0.diff)}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="muted tiny">This cycle so far ({r.n} {r.n === 1 ? 'day' : 'days'})</div>
          <div style={{ fontWeight: 600, color: tone(r.profitSoFar) }}>{signed(r.profitSoFar)}</div>
          <div className="muted tiny">earned {rs(r.earnedSoFar)} · spent {rs(r.spentSoFar)}</div>
        </div>
      </div>

      <div style={{ marginTop: 10, borderTop: '1px solid var(--line)' }}>
        {r.rows.map((x) => (
          <div key={x.d} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '7px 0', borderBottom: '1px solid var(--line-2)', fontSize: 14 }}>
            <span style={{ flex: 1 }}>{dayLabel(x.d)}</span>
            <span className="muted" style={{ width: 84, textAlign: 'right' }}>spent {rs(x.s)}</span>
            <b style={{ width: 84, textAlign: 'right', color: tone(x.diff) }}>{signed(x.diff)}</b>
          </div>
        ))}
      </div>
      <p className="muted tiny" style={{ margin: '8px 0 0' }}>Profit = your daily share of salary minus what you spent that day. Money moved to savings is not counted as spending.</p>
    </section>
  );
}
