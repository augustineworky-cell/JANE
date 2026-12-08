import { dayLabel, istTime, rs } from '../lib/dates.js';
import { spentOf, kcalOf, proteinOf, setRoutine, deleteRow } from '../lib/data.js';
import { useSheet, haptic } from '../lib/motion.js';

export default function DaySheet({ date, day, refs, onLog, onChanged, asPanel, onClose }) {
  const sh = useSheet(onClose || (() => {}));
  const d = day || { expenses: [], gym: [], diet: [], routine: [] };
  const cat = (id) => refs.cats.find((c) => c.id === id)?.name || '';
  const acct = (id) => refs.accts.find((a) => a.id === id)?.name || '';
  const spent = spentOf(d);
  const earned = d.expenses.filter((e) => e.entry_type === 'income').reduce((s, e) => s + Number(e.amount), 0);
  const meals = ['breakfast', 'lunch', 'snack', 'dinner'];
  const routineDone = d.routine.filter((r) => r.done).length;
  const mealsLogged = meals.filter((m) => d.diet.some((x) => x.meal === m)).length;
  const hasEntries = d.expenses.length + d.gym.length + d.diet.length > 0;

  async function toggle(task) {
    haptic(8);
    const ex = d.routine.find((r) => r.item === task);
    await setRoutine(date, task, !(ex && ex.done), ex); onChanged();
  }
  async function del(table, id) { if (window.confirm('Delete this entry?')) { await deleteRow(table, id); onChanged(); } }

  const body = (
    <>
      <div className="ds-head">
        <h2>{dayLabel(date)}</h2>
        {!asPanel && <button className="x" onClick={() => sh.close()} aria-label="Close">✕</button>}
      </div>

      <div className="ds-sum">
        <div className="ds-big">{rs(spent)}</div>
        <div className="muted tiny">
          {spent > 0 || d.expenses.length ? `spent${earned ? ` · +${rs(earned)} received` : ''}` : 'nothing spent'}
        </div>
        <div className="ds-chips">
          <span className={`ds-chip ${d.gym.length ? 'on' : ''}`}>Gym {d.gym.length ? '✓' : '–'}</span>
          <span className={`ds-chip ${mealsLogged ? 'on' : ''}`}>Meals {mealsLogged}/4</span>
          {refs.routine.length > 0 && <span className={`ds-chip ${routineDone === refs.routine.length ? 'on' : ''}`}>Routine {routineDone}/{refs.routine.length}</span>}
        </div>
      </div>

      {d.expenses.length > 0 && (
        <>
          <div className="ds-label"><span>Expenses</span><span>{d.expenses.length}</span></div>
          {d.expenses.map((e) => {
            const type = e.entry_type || 'expense';
            const from = acct(e.account_id);
            const to = acct(e.to_account_id);
            const acctLabel = type === 'transfer'
              ? (from || to ? `${from || '?'} → ${to || '?'}` : e.payment_mode)
              : (from || e.payment_mode);
            const title = e.description || cat(e.category_id) || 'Entry';
            const meta = [e.description ? cat(e.category_id) : '', istTime(e.spent_at), acctLabel, type === 'income' ? 'income' : type === 'transfer' ? 'transfer' : ''].filter(Boolean).join(' · ');
            return (
              <div key={e.id} className="ds-row" onDoubleClick={() => del('expenses', e.id)}>
                <div className="ds-main"><div className="ds-t">{title}</div><div className="ds-m">{meta}</div></div>
                <div className={`ds-amt ${type === 'income' ? 'in' : type === 'transfer' ? 'xf' : ''}`}>{type === 'income' ? '+' : ''}{rs(e.amount)}</div>
              </div>
            );
          })}
        </>
      )}

      {refs.routine.length > 0 && (
        <>
          <div className="ds-label"><span>Routine</span><span>{routineDone} of {refs.routine.length}</span></div>
          <div className="ds-rt">
            {refs.routine.map((r) => {
              const done = d.routine.some((x) => x.item === r.task && x.done);
              return (
                <button key={r.id} className={`ds-tile ${done ? 'on' : ''}`} onClick={() => toggle(r.task)} aria-pressed={done}>
                  <span className="ds-ck">{done ? '✓' : ''}</span>
                  <span style={{ minWidth: 0 }}><b>{r.task.split(':')[0]}</b><i>{r.time ? r.time.slice(0, 5) : r.time_of_day}</i></span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {d.gym.length > 0 && (
        <>
          <div className="ds-label"><span>Gym</span><span>{d.gym.length} exercise{d.gym.length > 1 ? 's' : ''}</span></div>
          {d.gym.map((g) => (
            <div key={g.id} className="ds-row" onDoubleClick={() => del('workout_logs', g.id)}>
              <div className="ds-main"><div className="ds-t">{g.exercises?.name || 'Exercise'}</div></div>
              <div className="ds-m">{[g.sets_done && `${g.sets_done} ×`, g.reps_done, g.weight_kg && `· ${g.weight_kg} kg`].filter(Boolean).join(' ')}</div>
            </div>
          ))}
        </>
      )}

      {d.diet.length > 0 && (
        <>
          <div className="ds-label"><span>Diet</span><span>{Math.round(kcalOf(d))} kcal · {Math.round(proteinOf(d))} g protein</span></div>
          {meals.filter((m) => d.diet.some((x) => x.meal === m)).map((m) => (
            <div key={m}>
              <div className="ds-meal">{m}</div>
              {d.diet.filter((x) => x.meal === m).map((x) => (
                <div key={x.id} className="ds-row" onDoubleClick={() => del('diet_logs', x.id)}>
                  <div className="ds-main"><div className="ds-t">{x.food_item}</div></div>
                  <div className="ds-m">{x.approx_calories ? `${x.approx_calories} kcal` : ''}{x.protein_g ? ` · P ${Math.round(x.protein_g)}g` : ''}</div>
                </div>
              ))}
            </div>
          ))}
        </>
      )}

      <div className="ds-actions">
        <button className="pill on big" onClick={() => onLog('expense')}>+ Expense</button>
        <button className="pill big" onClick={() => onLog('gym')}>+ Gym</button>
        <button className="pill big" onClick={() => onLog('diet')}>+ Meal</button>
      </div>
      {hasEntries && <p className="ds-hint">Double-tap an entry to delete it</p>}
    </>
  );
  if (asPanel) return <aside className="panel"><div key={date} className="swap">{body}</div></aside>;
  return <div className={`sheet-back ${sh.closing ? 'out' : ''}`} onClick={() => sh.close()}><div ref={sh.ref} className="sheet" onClick={(e) => e.stopPropagation()} {...sh.handlers}><div className="grab" /><div className="swap">{body}</div></div></div>;
}
