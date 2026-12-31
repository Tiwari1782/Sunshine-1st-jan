import { useEffect, useRef, useState } from 'react';

export default function Fireworks() {
  const ref = useRef(), audio = useRef(null);
  const [sound, setSound] = useState(false);

  function boom() {
    const a = audio.current; if (!a) return;
    const buf = a.createBuffer(1, a.sampleRate, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * 0.18));
    const src = a.createBufferSource(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 500; src.buffer = buf;
    src.connect(f).connect(a.destination); src.start();
  }
  function toggle() {
    if (audio.current) { audio.current.close(); audio.current = null; }
    else audio.current = new AudioContext();
    setSound(!!audio.current);
  }

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = ref.current, x = c.getContext('2d');
    let sparks = [], rockets = [], t = 0, frame;
    const size = () => { c.width = innerWidth; c.height = innerHeight; };
    size(); addEventListener('resize', size);
    const tick = () => {
      // fade old pixels instead of clearing, which leaves glowing trails
      x.globalCompositeOperation = 'destination-out';
      x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = 'lighter';
      if (t++ % 40 === 0) rockets.push({ x: c.width * (0.1 + Math.random() * 0.8), y: c.height,
        top: c.height * (0.1 + Math.random() * 0.35), hue: Math.random() * 360 });
      rockets = rockets.filter(r => {
        r.y -= 11;
        x.fillStyle = '#ffd98a'; x.fillRect(r.x, r.y, 3, 8);
        if (r.y > r.top) return true;
        for (let i = 0; i < 110; i++) {
          const a = Math.random() * 6.283, v = i % 3 ? 3 + Math.random() * 3 : 6;
          sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue: r.hue + (i % 3) * 20 });
        }
        boom(); return false;
      });
      sparks = sparks.filter(p => p.life > 0);
      for (const p of sparks) {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.95; p.vy = p.vy * 0.95 + 0.05; p.life -= 0.013;
        x.fillStyle = `hsla(${p.hue},100%,68%,${Math.max(p.life, 0)})`;
        x.beginPath(); x.arc(p.x, p.y, 2, 0, 6.283); x.fill();
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', size); audio.current?.close(); audio.current = null; };
  }, []);

  return (<>
    <canvas ref={ref} className="fireworks" aria-hidden="true" />
    <button className="sound" onClick={toggle}>{sound ? 'Sound off' : 'Sound on'}</button>
  </>);
}
