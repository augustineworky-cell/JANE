import { useState } from 'react';
import { parseMeals, sumItems, MEALS, MEAL_NAME } from '../lib/foods.js';
import { saveDiet, saveWater } from '../lib/data.js';
import { askAI } from '../lib/ai.js';
import { haptic } from '../lib/motion.js';
import FoodThumb from './FoodThumb.jsx';

const guessMeal = () => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 16 ? 'lunch' : h < 19 ? 'snack' : 'dinner'; };

/** Paste the prompt Claude gave you (or type your own) -> macros are worked out here -> Save. */
export default function MealPrompt({ date, text, setText, notify, onSaved }) {
  const [res, setRes] = useState(null);   // { groups: [{ meal, items }], water }
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function calc() {
    setErr(''); setBusy(true);
    try {
      const out = parseMeals(text, guessMeal());
      // anything the food list does not know goes to the AI (if it is set up); otherwise it stays flagged
      for (const g of out.groups) {
        const bad = g.items.filter((it) => it.unknown && !it.why);
        if (!bad.length) continue;
        try {
          const ai = await askAI('diet', { text: bad.map((b) => b.qty).join(', '), context: { date, meal_guess: g.meal } });
          if (ai?.items?.length) g.items = [...g.items.filter((it) => !bad.includes(it)), ...ai.items.map((it) => ({ name: it.name, qty: it.qty || '', kcal: Math.round(+it.kcal || 0), protein_g: it.protein_g ?? 0, carbs_g: it.carbs_g ?? 0, fat_g: it.fat_g ?? 0, ai: true }))];
        } catch { /* stays flagged */ }
      }
      if (!out.groups.length && !out.water) setErr('Nothing to calculate yet. Try: lunch: 3 eggs, rice 200g, veg 100g');
      else { setRes(out); haptic([10, 40, 10]); }
    } finally { setBusy(false); }
  }

  const setMeal = (gi, meal) => setRes((r) => ({ ...r, groups: r.groups.map((g, i) => (i === gi ? { ...g, meal } : g)) }));
  const drop = (gi, ii) => setRes((r) => ({ ...r, groups: r.groups.map((g, i) => (i === gi ? { ...g, items: g.items.filter((_, j) => j !== ii) } : g)) }));

  async function save() {
    setBusy(true); setErr('');
    try {
      for (const g of res.groups) { const ok = g.items.filter((it) => !it.unknown); if (ok.length) await saveDiet(g.meal, ok, date); }
      if (res.water) await saveWater(date, res.water);
      haptic([12, 60, 18]); notify?.('Saved'); setRes(null); setText(''); onSaved();
    } catch (e) { setErr(e.message); } finally { setBusy(false); }
  }

  const all = res ? res.groups.flatMap((g) => g.items.filter((it) => !it.unknown)) : [];
  const tot = sumItems(all);
  const bad = res ? res.groups.flatMap((g) => g.items.filter((it) => it.unknown)) : [];

  return (
    <section className="dt-card dt-prompt" id="prompt-box">
      <div className="dt-h"><h2>Log a meal</h2><span className="muted small">paste your prompt</span></div>
      <textarea rows={3} value={text} onChange={(e) => { setText(e.target.value); if (res) setRes(null); }} placeholder={'lunch: 3 eggs, paneer 50g, rice 200g, veg 100g\nwater 500ml'} aria-label="Meal prompt" />
      {!res && <div className="row gap6"><button className="pill on big" onClick={calc} disabled={busy || !text.trim()}>{busy ? 'Working…' : 'Calculate macros'}</button>{text && <button className="pill big" onClick={() => { setText(''); setErr(''); }}>Clear</button>}</div>}
      {err && <p className="err">{err}</p>}

      {res && (
        <div className="dt-res">
          {res.groups.map((g, gi) => (
            <div key={gi} className="dt-grp">
              <div className="row gap6 wrap">{MEALS.map((m) => <button key={m} className={`pill sm ${g.meal === m ? 'on' : ''}`} onClick={() => setMeal(gi, m)}>{MEAL_NAME[m]}</button>)}</div>
              {g.items.map((it, ii) => (
                <div key={ii} className={`dt-it ${it.unknown ? 'bad' : ''}`}>
                  <FoodThumb name={it.name} size={34} />
                  <div className="dt-it-main"><b>{it.name}</b><span className="muted tiny">{it.unknown ? (it.why || 'Not in the food list. Add the amount in grams, or set up the AI key in Settings.') : `${it.qty}${it.ai ? ' · AI estimate' : ''}`}</span></div>
                  {!it.unknown && <div className="dt-it-n"><b>{it.kcal}</b><span className="muted tiny">{Math.round(it.protein_g)}g P</span></div>}
                  <button className="x sm" onClick={() => drop(gi, ii)} aria-label={`Remove ${it.name}`}>✕</button>
                </div>
              ))}
            </div>
          ))}
          {res.water > 0 && <div className="dt-it"><div className="dt-it-main"><b>Water</b></div><div className="dt-it-n"><b>{res.water}</b><span className="muted tiny">ml</span></div></div>}
          {all.length > 0 && <div className="mac">
            <div className="la"><b>{Math.round(tot.kcal)}</b>kcal</div><div className="gr"><b>{Math.round(tot.p)}g</b>protein</div>
            <div className="ye"><b>{Math.round(tot.c)}g</b>carbs</div><div className="co"><b>{Math.round(tot.f)}g</b>fat</div>
          </div>}
          {bad.length > 0 && <p className="muted tiny">{bad.length} item{bad.length > 1 ? 's' : ''} left out because the amount is unclear.</p>}
          <p className="muted tiny">Estimates from a fixed food list, so the same meal always gives the same numbers.</p>
          <div className="row gap6"><button className="pill on big" onClick={save} disabled={busy || (!all.length && !res.water)}>Save ✓</button><button className="pill big" onClick={() => setRes(null)}>Edit prompt</button></div>
        </div>
      )}
    </section>
  );
}
