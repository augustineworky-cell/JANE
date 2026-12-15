import { foodImg } from '../lib/foods.js';

/** Small round-cornered photo for a food, or nothing if we have no picture for it. */
export default function FoodThumb({ name, size = 40 }) {
  const src = foodImg(name);
  if (!src) return null;
  return <img src={src} alt="" width={size} height={size} loading="lazy" style={{ width: size, height: size, borderRadius: 10, objectFit: 'cover', flex: 'none' }} />;
}

/** A row of the different food photos found in a list of food names (no repeats). */
export function FoodThumbs({ names, size = 40 }) {
  const seen = new Set();
  const list = names.filter((n) => { const s = foodImg(n); if (!s || seen.has(s)) return false; seen.add(s); return true; });
  if (!list.length) return null;
  return <div className="row gap6" style={{ margin: '4px 0 6px' }}>{list.map((n) => <FoodThumb key={n} name={n} size={size} />)}</div>;
}
