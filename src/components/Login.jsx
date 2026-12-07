import { useState } from 'react';
import { supabase } from '../supabase.js';

/** Stand-in hero (a gripper holding a card). Used until you drop your own image at public/login-hero.png. */
function HeroArt() {
  return (
    <svg className="lg-art" viewBox="0 0 320 340" role="img" aria-label="" focusable="false">
      <defs>
        <linearGradient id="lgH" x1="0" x2="1"><stop offset="0" stopColor="#120806" /><stop offset=".42" stopColor="#6a4235" /><stop offset="1" stopColor="#1a0d0a" /></linearGradient>
        <radialGradient id="lgR" cx=".38" cy=".3" r=".8"><stop offset="0" stopColor="#7a5042" /><stop offset="1" stopColor="#1b0e0b" /></radialGradient>
        <linearGradient id="lgC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#33201c" /><stop offset="1" stopColor="#120807" /></linearGradient>
        <linearGradient id="lgChip" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb571" /><stop offset="1" stopColor="#d9672a" /></linearGradient>
        <clipPath id="lgClip"><rect x="58" y="196" width="204" height="100" rx="12" /></clipPath>
      </defs>
      <ellipse cx="160" cy="318" rx="104" ry="12" fill="#000" opacity=".28" />
      {/* piston + collar */}
      <rect x="122" y="-4" width="76" height="92" fill="url(#lgH)" />
      <rect x="122" y="22" width="76" height="4" fill="#fff" opacity=".07" /><rect x="122" y="44" width="76" height="4" fill="#fff" opacity=".07" />
      <rect x="110" y="82" width="100" height="24" rx="8" fill="url(#lgH)" />
      <circle cx="160" cy="116" r="30" fill="url(#lgR)" />
      <circle cx="160" cy="116" r="10" fill="#120806" stroke="#6a4235" strokeWidth="2" />
      {/* card (behind the arms) */}
      <rect x="58" y="196" width="204" height="100" rx="12" fill="url(#lgC)" stroke="#fff" strokeOpacity=".07" />
      <g clipPath="url(#lgClip)">
        <polygon points="190,300 216,196 234,196 208,300" fill="#8d1d12" opacity=".9" />
        <polygon points="218,300 244,196 258,196 232,300" fill="#6d140c" opacity=".9" />
      </g>
      <rect x="80" y="222" width="36" height="28" rx="6" fill="url(#lgChip)" />
      <path d="M80 236h36M92 222v28M104 222v28" stroke="#8a3b12" strokeWidth="1" opacity=".55" fill="none" />
      {/* struts */}
      <path d="M132 104 74 172M188 104 246 172" stroke="#24120e" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M132 104 74 172M188 104 246 172" stroke="#6a4235" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".6" />
      {/* arms */}
      <g id="lgArm">
        <path d="M128 130 76 178Q42 206 44 262L46 304" stroke="#22110d" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M126 126 74 174Q38 204 40 262" stroke="#6a4235" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".55" />
        <circle cx="74" cy="176" r="13" fill="url(#lgR)" stroke="#6a4235" strokeWidth="1.5" /><circle cx="74" cy="176" r="4.5" fill="#120806" />
      </g>
      <use href="#lgArm" transform="matrix(-1 0 0 1 320 0)" />
      {/* centre finger */}
      <rect x="152" y="140" width="16" height="50" rx="6" fill="#22110d" stroke="#6a4235" strokeOpacity=".5" />
      <circle cx="160" cy="196" r="10" fill="url(#lgR)" stroke="#6a4235" strokeWidth="1.5" />
      <rect x="152" y="290" width="16" height="26" rx="6" fill="#22110d" stroke="#6a4235" strokeOpacity=".5" />
    </svg>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [heroOk, setHeroOk] = useState(true);
  async function go(e) {
    e.preventDefault(); setErr(''); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false); if (error) setErr(error.message === 'Invalid login credentials' ? 'Wrong email or password' : error.message);
  }
  return (
    <main className="login">
      <form className="login-card" onSubmit={go}>
        <div className="lg-hero">
          {heroOk
            ? <img src="/login-hero.png" alt="" onError={() => setHeroOk(false)} />
            : <HeroArt />}
        </div>
        <h1 className="lg-title">Modern Tools for Modern Jane</h1>
        <div className="lg-fields">
          <input className="lg-in" type="email" placeholder="Email" aria-label="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="lg-in" type="password" placeholder="Password" aria-label="Password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} required />
        </div>
        {err && <p className="err lg-err">{err}</p>}
        <div className="lg-row">
          <button className="lg-cta" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
          <button className="lg-go" type="submit" disabled={busy} aria-label="Sign in">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      </form>
    </main>
  );
}
