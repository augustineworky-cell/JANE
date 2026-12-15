import { useEffect, useState } from 'react';
import MealPrompt from '../components/MealPrompt.jsx';
import { FoodThumbs } from '../components/FoodThumb.jsx';
import { Num, haptic } from '../lib/motion.js';
import { today, dayLabel, monthLabel } from '../lib/dates.js';
import { kcalOf, proteinOf, waterOf, saveDiet, saveWater, deleteRow } from '../lib/data.js';
import { TARGET, PLAN, MEALS, MEAL_NAME, MEAL_TIME, planPrompt } from '../lib/foods.js';
import '../diet.css';

const fmt = (n) => Math.round(n).toLocaleString('en-IN');
const sum = (d, k) => (d?.diet || []).reduce((s, m) => s + (Number(m[k]) || 0), 0);

export default function Body({ month, setMonth, days, onPick, onChanged, notify }) {
  const t = today(), x = days[t];
  useEffect(() => { if (month !== t.slice(0, 7)) setMonth(t.slice(0, 7)); }, [month]); // eslint-disable-line react-hooks/exhaustive-deps

  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const eaten = kcalOf(x), prot = proteinOf(x), carb = sum(x, 'carbs_g'), fat = sum(x, 'fat_g'), water = waterOf(x);
  const left = TARGET.kcal - eaten;
  const loggedOf = (m) => (x?.diet || []).filter((r) => r.meal === m);
  const kcalIn = (rows) => rows.reduce((s, r) => s + (Number(r.approx_calories) || 0), 0);

  async function run(fn) { if (busy) return; setBusy(true); try { await fn(); haptic(10); onChanged(); } catch (e) { notify?.(e.message); } finally { setBusy(false); } }
  const ate = (p) => run(() => saveDiet(p.meal, p.items, t).then(() => notify?.(`${MEAL_NAME[p.meal]} saved`)));
  const sip = (ml) => run(() => saveWater(t, ml));
  const undoSip = () => { const last = (x?.water || []).slice(-1)[0]; if (last) run(() => deleteRow('water_logs', last.id)); };
  const change = (p) => { setDraft(planPrompt(p)); document.getElementById('prompt-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };

  /* month view */
  const dietDays = Object.keys(days).sort().filter((d) => days[d].diet.length);
  const avg = (f) => (dietDays.length ? dietDays.reduce((s, d) => s + f(days[d]), 0) / dietDays.length : 0);
  const onTarget = dietDays.filter((d) => Math.abs(kcalOf(days[d]) - TARGET.kcal) <= TARGET.kcal * 0.1).length;
  const maxK = Math.max(TARGET.kcal * 1.2, ...dietDays.map((d) => kcalOf(days[d])));
  const band = (k) => (Math.abs(k - TARGET.kcal) <= TARGET.kcal * 0.1 ? 'ok' : k < TARGET.kcal ? 'lo' : 'hi');

  const cups = Math.ceil(TARGET.water / 250);
  const macros = [['Protein', prot, TARGET.protein], ['Carbs', carb, TARGET.carbs], ['Fat', fat, TARGET.fat]];

  return (
    <>
      <section className="hero dt-hero">
        <div className="lbl">{dayLabel(t)} · target {fmt(TARGET.kcal)} kcal</div>
        <div className="big serif"><Num v={fmt(Math.abs(left))} /><span className="dt-unit">{left >= 0 ? 'kcal left' : 'kcal over'}</span></div>
        <div className="dt-day" role="img" aria-label="Meals logged today">
          {PLAN.map((p) => { const k = kcalIn(loggedOf(p.meal)); return (
            <div key={p.meal} className="dt-seg" style={{ flex: p.kcal }}><i style={{ width: Math.min(100, (k / p.kcal) * 100) + '%' }} /><span>{MEAL_NAME[p.meal].split(' ').pop()}</span></div>
          ); })}
        </div>
        <span className="chip">{fmt(eaten)} eaten · {Math.round(prot)}g protein</span>
      </section>

      <MealPrompt date={t} text={draft} setText={setDraft} notify={notify} onSaved={onChanged} />

      <section className="dt-card">
        <div className="dt-h"><h2>Macros today</h2><span className="muted small">{fmt(eaten)} / {fmt(TARGET.kcal)} kcal</span></div>
        {macros.map(([n, v, g]) => (
          <div key={n} className="dt-m"><span>{n}</span><div className="dt-bar"><i className={v > g * 1.1 ? 'hi' : ''} style={{ width: Math.min(100, (v / g) * 100) + '%' }} /></div><b>{Math.round(v)}<small> / {g} g</small></b></div>
        ))}
      </section>

      <section className="dt-card">
        <div className="dt-h"><h2>Water</h2><b className="dt-w">{(water / 1000).toFixed(2).replace(/\.?0+$/, '')}<small> / {TARGET.water / 1000} L</small></b></div>
        <div className="dt-cups" role="img" aria-label={`${water} of ${TARGET.water} ml`}>{Array.from({ length: cups }, (_, i) => <i key={i} className={water >= (i + 1) * 250 ? 'on' : water > i * 250 ? 'half' : ''} />)}</div>
        <div className="row gap6 wrap">
          <button className="pill on" onClick={() => sip(250)} disabled={busy}>+ Glass 250 ml</button>
          <button className="pill" onClick={() => sip(500)} disabled={busy}>+ Bottle 500 ml</button>
          {water > 0 && <button className="link muted small" onClick={undoSip}>Undo last</button>}
        </div>
      </section>

      <div className="dt-sec"><h2>Today's plan</h2><span className="muted small">{fmt(PLAN.reduce((s, p) => s + p.kcal, 0))} kcal · {Math.round(PLAN.reduce((s, p) => s + p.p, 0))}g protein</span></div>
      {PLAN.map((p) => { const rows = loggedOf(p.meal), done = rows.length > 0; return (
        <section key={p.meal} className={`dt-card dt-meal ${done ? 'done' : ''}`}>
          <div className="dt-h">
            <div><h3>{MEAL_NAME[p.meal]}</h3><span className="muted tiny">{MEAL_TIME[p.meal]}</span></div>
            {done ? <button className="dt-tick" onClick={() => onPick(t)} aria-label={`${MEAL_NAME[p.meal]} logged, tap to review`}>✓ {fmt(kcalIn(rows))} kcal · {Math.round(sum({ diet: rows }, 'protein_g'))}g P</button>
              : <span className="dt-plan-n"><b>{fmt(p.kcal)}</b> kcal · {Math.round(p.p)}g P</span>}
          </div>
          <FoodThumbs names={done ? rows.map((r) => r.food_item) : p.items.map((i) => i.name)} />
          <p className="dt-foods">{done ? rows.map((r) => r.food_item).join(' · ') : p.items.map((i) => `${i.name} ${i.qty}`).join(' · ')}</p>
          {!done && <div className="row gap6"><button className="pill on" onClick={() => ate(p)} disabled={busy}>I ate this</button><button className="pill" onClick={() => change(p)}>Change it</button></div>}
        </section>
      ); })}

      <div className="dt-sec"><h2>{monthLabel(month)}</h2></div>
      <div className="dt-stats">
        <div><span className="muted small">Avg kcal</span><b><Num v={fmt(avg(kcalOf))} /></b></div>
        <div><span className="muted small">Avg protein</span><b><Num v={`${Math.round(avg(proteinOf))}g`} /></b></div>
        <div><span className="muted small">On target</span><b><Num v={`${onTarget}/${dietDays.length}`} /></b></div>
      </div>
      <section className="dt-card">
        {dietDays.length ? <>
          <div className="kbars dt-kbars">{dietDays.map((d, i) => { const k = kcalOf(days[d]); return (
            <button key={d} className={`kb ${band(k)}`} onClick={() => onPick(d)} title={`${dayLabel(d)} · ${fmt(k)} kcal`}><i style={{ height: (k / maxK * 100) + '%', '--i': i }} /><span>{Number(d.slice(8))}</span></button>
          ); })}</div>
          <p className="muted tiny dt-legend"><b className="ok" /> within 10% of {fmt(TARGET.kcal)} <b className="lo" /> under <b className="hi" /> over</p>
        </> : <p className="empty">No meals logged this month. Log your first one above.</p>}
      </section>
    </>
  );
}
