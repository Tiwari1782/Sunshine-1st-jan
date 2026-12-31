import { useEffect, useState } from 'react';
import { playMusic, subscribeMusic, toggleMusic } from './music.js';
import Snow from './Snow.jsx';
import London from './London.jsx';
import Fireworks from './Fireworks.jsx';

const Flower = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1].map(r => Array.from({ length: 12 }, (_, i) => (
      <ellipse key={r + '-' + i} cy={r ? -7 : -11} rx="4.5" ry={r ? 6 : 8} transform={`rotate(${i * 30 + r * 15})`}
        fill={r ? '#ffb52e' : '#e8710a'} />)))}
    <circle r="5" fill="#c95a00" />
  </g>
);

const SealInner = () => (
  <>
    <path fill="url(#wax)" d="M0-31C11-34 19-25 26-20S35-4 31 8 24 27 11 30-10 34-20 26-34 13-31-1-27-22-16-27-7-30 0-31Z" />
    <path fill="none" stroke="rgba(255,220,200,.22)" strokeWidth="1.2" d="M0-27C9-29 16-22 22-17S30-3 27 7 21 23 9 25-9 29-17 22-29 11-27-1-23-19-14-23-6-26 0-27Z" />
    <circle r="22" fill="none" stroke="#d9b56a" strokeWidth="1.6" />
    <circle r="18.5" fill="none" stroke="#f6e2b0" strokeWidth="0.6" strokeDasharray="1.8 2.4" opacity="0.65" />
    <text y="11.5" textAnchor="middle" fontSize="31" fontFamily="'Pinyon Script', cursive" fill="rgba(45,6,12,.55)" transform="translate(0.7 1.1)">M</text>
    <text y="11.5" textAnchor="middle" fontSize="31" fontFamily="'Pinyon Script', cursive" fill="#f7e4b4">M</text>
  </>
);

const Envelope = ({ open, cracked = false }) => (
  <div className={'envelope' + (open ? ' open' : '')}>
    <div className="back" /><div className="sheet" /><div className="front" />
    <div className="flap" />
    <div className="deco">
      <svg viewBox="-60 -60 120 120">
        <defs>
          <radialGradient id="wax" cx="34%" cy="28%">
            <stop offset="0" stopColor="#c93e50" />
            <stop offset=".48" stopColor="#8d1b2b" />
            <stop offset="1" stopColor="#460913" />
          </radialGradient>
        </defs>
        <Flower x={-34} y={14} s={1} /><Flower x={33} y={-12} s={0.8} />
        {open || cracked ? (
          ['l', 'r'].map(h => (
            <g key={h} className={'half ' + h} style={{ clipPath: h === 'l' ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)' }}>
              <SealInner />
            </g>
          ))
        ) : (
          <g className="whole"><SealInner /></g>
        )}
      </svg>
    </div>
  </div>
);

function MusicToggle() {
  const [state, setState] = useState({ playing: false, muted: false });
  useEffect(() => subscribeMusic(setState), []);
  return (
    <button
      type="button"
      className="music-toggle"
      onClick={toggleMusic}
      aria-label={state.playing && !state.muted ? 'Mute music' : 'Play music'}
    >
      {state.playing && !state.muted ? '♪ Playing' : '♪ Play music'}
    </button>
  );
}

export default function App() {
  const id = new URLSearchParams(location.search).get('l');
  return (
    <main>
      <London />
      <Snow />
      <MusicToggle />
      {id ? <Reader id={id} /> : <Compose />}
    </main>
  );
}

function Compose() {
  const [f, setF] = useState({ recipient: '', sender: '', message: '', zone: '+05:30' });
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const bind = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) });

  async function seal(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const r = await fetch('/api/letters', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, opensAt: `2027-01-01T00:00:00${f.zone}` }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setLink(`${location.origin}/?l=${d.id}`);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  if (preview) return (
    <div className="center">
      <Letter data={f} />
      <button className="quiet" onClick={() => setPreview(false)}>Back to letter</button>
    </div>
  );
  if (link) return (
    <section className="center">
      <p className="eyebrow">Midnight Post · London</p>
      <Envelope name={f.recipient} />
      <h1>Sealed for midnight</h1>
      <p className="link-box">{link}</p>
      <div className="actions">
        <button onClick={() => navigator.clipboard.writeText(link).then(() => setError('Link copied to your clipboard.')).catch(() => setError('Select and copy the link above.'))}>Copy link</button>
        <a className="wa" href={'https://wa.me/?text=' + encodeURIComponent('A letter awaits you. It opens at midnight. ' + link)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
      </div>
      <p className="copied-note">{error}</p>
    </section>
  );
  return (
    <form className="paper" onSubmit={seal}>
      <p className="eyebrow">Midnight Post · London</p>
      <h1>Send a letter to the new year</h1>
      <div className="ornament" aria-hidden="true">✦</div>
      <label>To<input required maxLength="60" placeholder="Recipient’s name" {...bind('recipient')} /></label>
      <label>Your letter<textarea required rows="10" maxLength="3000" placeholder="Write something worth waiting for midnight…" {...bind('message')} />
        <small>{f.message.trim() ? f.message.trim().split(/\s+/).length : 0} words</small></label>
      <label>From<input required maxLength="60" placeholder="Your name" {...bind('sender')} /></label>
      <label>Opens at 12 am, 1 Jan 2027 in
        <select {...bind('zone')}>
          <option value="+05:30">India</option><option value="+04:00">UAE</option>
          <option value="+00:00">UK</option><option value="-05:00">US Eastern</option>
          <option value="-08:00">US Pacific</option><option value="+08:00">Singapore</option>
          <option value="+11:00">Sydney</option>
        </select>
      </label>
      <button disabled={busy}>{busy ? 'Sealing…' : 'Seal letter'}</button>
      <button type="button" className="ghost" onClick={() => setPreview(true)}>Preview the opening</button>
      <p className="alert" role="alert">{error}</p>
    </form>
  );
}

function Reader({ id }) {
  useEffect(() => { playMusic(1); }, []);
  const [data, setData] = useState(null);
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState('');

  const load = () => fetch('/api/letters?id=' + encodeURIComponent(id))
    .then(async r => {
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setData(d); setOffset(d.now - Date.now()); setError('');
    })
    .catch(e => setError(e.message));

  useEffect(() => { load(); const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const left = data ? Math.max(0, Math.ceil((new Date(data.opensAt) - (now + offset)) / 1000)) : null;
  // At zero, ask the server for the message, retrying every 2s until it arrives.
  useEffect(() => {
    if (left !== 0 || data.message) return;
    load(); const t = setInterval(load, 2000); return () => clearInterval(t);
  }, [left === 0, data?.message]);

  if (!data) return <p className="center">{error || 'Fetching your letter…'}</p>;
  if (data.message) return <Letter data={data} />;
  const pad = n => String(n).padStart(2, '0');
  return (
    <section className="center">
      <p className="eyebrow">By Special Post · London</p>
      <h1>{data.recipient}, something is waiting</h1>
      <div className={'count' + (left <= 10 ? ' last' : '')} key={left <= 10 ? left : 'c'}>
        {left <= 10 ? left : `${pad(Math.floor(left / 3600))}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`}
      </div>
      <Tease lines={early} name={data.recipient} />
    </section>
  );
}

const teases = ['Not so hasty, my lady.', 'Oh! It slipped away from you.', 'The seal is rather fond of staying shut.', 'A crack! Once more, if you please.'];
const early = ['Good things arrive at midnight.', 'The Royal Post forbids peeking.', 'Still no. How very persistent!', 'Patience is a virtue, they say.'];

function chime() {
  try {
    const a = new AudioContext();
    [415, 370, 330, 247, 330, 415, 370, 247].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.45;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.9);
    });
    setTimeout(() => a.close(), 6000);
  } catch { /* no audio support */ }
}

function Tease({ lines, onDone, open, name }) {
  const [n, setN] = useState(0);
  function tap() {
    if (open || (onDone && n >= lines.length + 1)) return;
    navigator.vibrate?.(40);
    if (onDone && n === lines.length) { playMusic(2); onDone(); }
    setN(n + 1);
  }
  const line = n === 0 ? (onDone ? 'Break the seal' : 'Do not open before midnight')
    : onDone ? lines[n - 1] : lines[(n - 1) % lines.length];
  return (<>
    <button type="button" className={`touch tap${onDone ? Math.min(n, 4) : 0}`} onClick={tap} aria-label="Wax seal">
      <span key={n} className={n ? 'shake' : ''}><Envelope open={open} cracked={Boolean(onDone && n > 0)} name={name} /></span>
    </button>
    {open && <div className="burst" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--a': i * 15 + 'deg', '--d': 110 + (i % 3) * 45 + 'px' }} />)}</div>}
    <p className="tease" aria-live="polite">{open ? 'Very well, you win.' : line}</p>
  </>);
}

function Ink({ text, onDone }) {
  const skip = () => setN(text.length);
  const [n, setN] = useState(0);
  useEffect(() => {
    let t;
    const wait = setTimeout(() => { t = setInterval(() => setN(v => Math.min(v + 1, text.length)), 30); }, 2000);
    return () => { clearTimeout(wait); clearInterval(t); };
  }, [text]);
  useEffect(() => { if (n >= text.length) { clearTimeout(Ink.t); Ink.t = setTimeout(onDone, 800); } }, [n >= text.length]);
  return <p onClick={skip} aria-label={text}>{text.slice(0, n)}<span style={{ visibility: 'hidden' }}>{text.slice(n)}</span></p>;
}

function Letter({ data }) {
  const [stage, setStage] = useState(0);
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    document.body.classList.toggle('read', done);
    return () => document.body.classList.remove('read');
  }, [done]);
  useEffect(() => { if (stage === 0) playMusic(1); }, [stage]);
  useEffect(() => {
    if (stage !== 1) return;
    const t = setTimeout(() => setStage(2), 3400);
    return () => clearTimeout(t);
  }, [stage]);
  return (
    <section className="center">
      {done && <Fireworks />}
      <p className="eyebrow">Midnight Post · London</p>
      <div className="year">Anno 2027</div>
      {stage < 2 ? <Tease name={data.recipient} lines={teases} open={stage === 1} onDone={() => setStage(1)} /> : (
        <article className="paper letter" key={run}>
          <div className="postmark">LONDON<br />W1<br />1 JAN<br />2027</div>
          <h2>My dearest {data.recipient},</h2>
          <Ink text={data.message} onDone={() => setDone(true)} />
          <div className="ornament" aria-hidden="true">✦</div>
          <h2 className="from">Ever yours,<br />{data.sender}</h2>
        </article>
      )}
      {done && <button className="quiet" onClick={() => { setDone(false); setStage(0); setRun(run + 1); }}>Seal it again</button>}
    </section>
  );
}