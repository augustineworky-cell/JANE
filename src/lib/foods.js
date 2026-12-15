/* Jane · diet brain. Runs in the app (no AI, no network), so the same food always gives the same numbers.
   Numbers are honest estimates per 100 g (or 100 ml for liquids). Edit a food or add your own at the bottom of FOODS. */

export const TARGET = { kcal: 2400, protein: 110, carbs: 330, fat: 70, water: 3000 }; // water in ml

export const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'];
export const MEAL_NAME = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Evening snack', dinner: 'Dinner' };
export const MEAL_TIME = { breakfast: 'morning', lunch: 'afternoon', snack: 'evening', dinner: 'night' };

/* k = kcal, p = protein g, c = carbs g, f = fat g (all per 100 g/ml).  piece = grams in one piece, katori/cup/tbsp/tsp/scoop = grams per measure. */
const FOODS = [
  { id: 'banana', label: 'Banana', keys: ['banana', 'bananas', 'banans', 'banan', 'kela', 'kele'], k: 89, p: 1.1, c: 22.8, f: 0.3, piece: 118 },
  { id: 'milk', label: 'Full cream milk', keys: ['full cream milk', 'milk', 'doodh', 'dudh'], k: 86, p: 3.2, c: 4.8, f: 6, liquid: true, cup: 240, katori: 150 },
  { id: 'pb', label: 'Peanut butter', keys: ['peanut butter', 'penut butter', 'penaut butter', 'peanutbutter', 'pb'], k: 588, p: 25, c: 20, f: 50, tbsp: 16, tsp: 5 },
  { id: 'oats', label: 'Oats (raw)', keys: ['oats', 'oat', 'rolled oats'], k: 389, p: 16.9, c: 66.3, f: 6.9, cup: 80, katori: 40 },
  { id: 'paneer', label: 'Paneer', keys: ['paneer', 'panner', 'panir'], k: 309, p: 18.5, c: 2.5, f: 25, piece: 25 }, // Mother Dairy pack label, per 100 g
  { id: 'egg', label: 'Egg', keys: ['egg', 'eggs', 'anda', 'ande', 'boiled egg'], k: 143, p: 12.6, c: 0.7, f: 9.5, piece: 50 },
  { id: 'rice', label: 'White rice (cooked)', keys: ['white rice', 'cooked rice', 'rice', 'chawal'], k: 130, p: 2.7, c: 28.2, f: 0.3, katori: 150, cup: 160 },
  { id: 'veg', label: 'Capsicum + beans sabzi', keys: ['capsicum and green beans', 'capsicum green beans', 'capscumi', 'capsicum', 'green beans', 'beans', 'veg mix', 'veggies', 'veg', 'sabzi', 'sabji', 'vegetables'], k: 55, p: 1.7, c: 5.5, f: 3, katori: 100 },
  { id: 'chickensoya', label: 'Chicken + soya mix (cooked)', keys: ['chicken and soya mix', 'chicken soya mix', 'chicken soya', 'chicken and soya', 'soya chicken'], k: 140, p: 24, c: 5.5, f: 2.5, katori: 120 },
  { id: 'chicken', label: 'Chicken (cooked)', keys: ['chicken keema', 'chicken kheema', 'keema', 'kheema', 'chicken breast', 'chicken'], k: 165, p: 31, c: 0, f: 3.6, katori: 120 },
  { id: 'soya', label: 'Soya chunks (soaked)', keys: ['soya chunks', 'soy chunks', 'soya', 'soy', 'nutrela'], k: 115, p: 17, c: 11, f: 0.2, katori: 100 },
  { id: 'soyadry', label: 'Soya chunks (dry)', keys: ['dry soya', 'dry soya chunks', 'raw soya'], k: 345, p: 52, c: 33, f: 0.5, katori: 40 },
  { id: 'whey', label: 'Whey protein', keys: ['whey protein', 'whey', 'protein powder', 'protein shake'], k: 400, p: 80, c: 10, f: 5, scoop: 30 },
  { id: 'roti', label: 'Roti', keys: ['roti', 'chapati', 'chapatti', 'phulka'], k: 300, p: 9, c: 50, f: 7, piece: 40 },
  { id: 'dal', label: 'Dal (cooked)', keys: ['dal', 'daal', 'lentils'], k: 105, p: 6.5, c: 17, f: 1.6, katori: 150 },
  { id: 'curd', label: 'Curd', keys: ['curd', 'dahi', 'yogurt', 'yoghurt'], k: 60, p: 3.5, c: 4.7, f: 3.3, katori: 150 },
  { id: 'chana', label: 'Chana (boiled)', keys: ['chana', 'chickpeas', 'chole', 'kala chana'], k: 164, p: 8.9, c: 27, f: 2.6, katori: 150 },
  { id: 'almond', label: 'Almonds', keys: ['almonds', 'almond', 'badam'], k: 579, p: 21, c: 22, f: 50, piece: 1.2 },
  { id: 'apple', label: 'Apple', keys: ['apple', 'seb'], k: 52, p: 0.3, c: 14, f: 0.2, piece: 180 },
  { id: 'bread', label: 'Bread (brown)', keys: ['brown bread', 'bread'], k: 250, p: 10, c: 43, f: 3.5, piece: 30 },
  { id: 'oil', label: 'Cooking oil', keys: ['cooking oil', 'oil', 'ghee'], k: 880, p: 0, c: 0, f: 100, tbsp: 14, tsp: 4.5 },
  { id: 'sugar', label: 'Sugar', keys: ['sugar', 'cheeni'], k: 400, p: 0, c: 100, f: 0, tsp: 4, tbsp: 12 },
  { id: 'khichdi', label: 'Khichdi', keys: ['khichdi', 'khichri'], k: 120, p: 4.5, c: 20, f: 2.5, katori: 200 },
  { id: 'poha', label: 'Poha', keys: ['poha'], k: 130, p: 2.5, c: 25, f: 2.5, katori: 150 },
];

/* water has no macros, it is tracked separately */
const WATER_RE = /\b(water|paani|pani)\b/i;

const UNIT = {
  kg: 'kg', kgs: 'kg', g: 'g', gm: 'g', gms: 'g', gram: 'g', grams: 'g', ml: 'ml', l: 'l', ltr: 'l', ltrs: 'l', litre: 'l', litres: 'l', liter: 'l', liters: 'l',
  tbsp: 'tbsp', tsp: 'tsp', cup: 'cup', cups: 'cup', katori: 'katori', katoris: 'katori', bowl: 'katori', bowls: 'katori',
  scoop: 'scoop', scoops: 'scoop', pc: 'pc', pcs: 'pc', piece: 'pc', pieces: 'pc', slice: 'pc', slices: 'pc', no: 'pc', nos: 'pc', glass: 'glass', glasses: 'glass',
};

const KEYS = FOODS.flatMap((f) => f.keys.map((k) => [k, f])).sort((a, b) => b[0].length - a[0].length);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const findFood = (name) => (KEYS.find(([k]) => new RegExp(`\\b${esc(k)}s?\\b`).test(name)) || [])[1] || null;
const r1 = (n) => Math.round(n * 10) / 10;

/** Grams (or ml) for a number + unit of one food. null = we cannot tell how much that is. */
function baseAmount(food, n, unit) {
  switch (unit) {
    case 'g': case 'ml': return n;
    case 'kg': case 'l': return n * 1000;
    case 'tbsp': return n * (food.tbsp ?? 15);
    case 'tsp': return n * (food.tsp ?? 5);
    case 'cup': return n * (food.cup ?? 240);
    case 'katori': return n * (food.katori ?? 150);
    case 'scoop': return n * (food.scoop ?? 30);
    case 'glass': return n * 250;
    default:
      if (food.piece) return n * food.piece;                // a count: "3 banana", "2 roti"
      return n >= 20 ? n : null;                            // "250 rice" with no unit: read it as grams
  }
}

const STOP = /\b(of|medium|medium size|medium sized|size|sized|large|small|big|cooked|raw|fresh|whole|boiled|the|a|an|my|some|approx|about|around|left over|leftover|total)\b/gi;

function parseOne(raw) {
  let s = ' ' + raw.toLowerCase().replace(/\bx\s*(\d)/g, '$1').replace(/(\d)\s*x\b/g, '$1') + ' ';
  const m = s.match(/(\d+(?:\.\d+)?|\.\d+)\s*(kgs?|grams?|gms?|gm|g|ml|ltrs?|litres?|liters?|l|tbsp|tsp|cups?|katoris?|bowls?|scoops?|pcs?|pieces?|slices?|nos?|glass(?:es)?)?(?![a-z])/);
  let n = 1, unit = 'pc';
  if (m) { n = parseFloat(m[1]); unit = UNIT[m[2]] || 'pc'; s = s.replace(m[0], ' '); }
  const name = s.replace(STOP, ' ').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  return { raw: raw.trim(), n, unit, name, hadNumber: !!m };
}

/** "lunch: 3 eggs, rice 250g, veg 80g" -> { groups: [{ meal, items: [...] }], water: ml } */
export function parseMeals(text, defaultMeal = 'snack') {
  const groups = []; let water = 0;
  const lines = String(text || '').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  let cur = null;
  for (let line of lines) {
    const pre = line.match(/^(breakfast|bf|lunch|launch|evening snack|evening|snack|dinner|[bsld])\s*[:=\-]\s*/i);
    if (pre) {
      const w = pre[1].toLowerCase();
      const meal = /^(breakfast|bf|b)$/.test(w) ? 'breakfast' : /^(lunch|launch|l)$/.test(w) ? 'lunch' : /^(dinner|d)$/.test(w) ? 'dinner' : 'snack';
      cur = groups.find((g) => g.meal === meal) || (groups.push({ meal, items: [] }), groups[groups.length - 1]);
      line = line.slice(pre[0].length);
    }
    if (!cur) { cur = { meal: defaultMeal, items: [] }; groups.push(cur); }
    const parts = line.split(/[,;+&]|\s+with\s+|\s+and\s+(?=[\d.])/i).map((p) => p.trim()).filter(Boolean);
    for (const part of parts) {
      const q = parseOne(part);
      if (!q.name && !q.hadNumber) continue;
      if (WATER_RE.test(q.name)) { const ml = baseAmount({}, q.n, q.unit === 'pc' ? 'glass' : q.unit); if (ml) water += ml; continue; }
      const food = findFood(q.name);
      if (!food) { cur.items.push({ name: q.name || q.raw, qty: q.raw, unknown: true }); continue; }
      const amt = baseAmount(food, q.n, q.unit);
      if (amt == null) { cur.items.push({ name: food.label, qty: q.raw, unknown: true, why: 'Say how many grams, e.g. "' + food.keys[0] + ' 100g"' }); continue; }
      const x = amt / 100;
      cur.items.push({
        name: food.label, id: food.id,
        qty: q.unit === 'pc' ? `${q.n} pc` : `${Math.round(amt)} ${food.liquid ? 'ml' : 'g'}`,
        kcal: Math.round(food.k * x), protein_g: r1(food.p * x), carbs_g: r1(food.c * x), fat_g: r1(food.f * x),
      });
    }
  }
  return { groups: groups.filter((g) => g.items.length), water: Math.round(water) };
}

export const sumItems = (items) => items.reduce((s, it) => ({
  kcal: s.kcal + (+it.kcal || 0), p: s.p + (+it.protein_g || 0), c: s.c + (+it.carbs_g || 0), f: s.f + (+it.fat_g || 0),
}), { kcal: 0, p: 0, c: 0, f: 0 });

/* ------------------------------------------------------------------
   Your ready plan (v1). Same foods you eat now, portions trimmed so the day lands near 2,400 kcal and 110 g protein.
   The text is also the prompt you can paste in the box on the Diet page.
------------------------------------------------------------------ */
export const PLAN = [
  { meal: 'breakfast', prompt: '2 banana, milk 250ml, oats 50g, peanut butter 8g' },
  { meal: 'lunch', prompt: '4 eggs, rice 180g, veg 70g' },
  { meal: 'snack', prompt: '2 banana, milk 250ml, oats 50g, peanut butter 8g' },
  { meal: 'dinner', prompt: 'chicken 85g, dry soya 25g, rice 200g, veg 70g' },
].map((m) => { const g = parseMeals(m.prompt, m.meal).groups[0]; return { ...m, items: g.items, ...sumItems(g.items) }; });

export const planPrompt = (p) => `${p.meal}: ${p.prompt}`;

/* Food photos (public/foods). Matches by the food's name, so any meal that has paneer, egg, veg or chicken shows its photo. */
export const foodImg = (name = '') => {
  const n = String(name).toLowerCase();
  if (n.includes('paneer')) return '/foods/paneer.jpg';
  if (/\begg/.test(n)) return '/foods/egg.jpg';
  if (/capsicum|beans|sabzi/.test(n)) return '/foods/veg.jpg';
  if (/chicken|keema|kheema/.test(n)) return '/foods/chicken-keema.jpg';
  return null;
};
