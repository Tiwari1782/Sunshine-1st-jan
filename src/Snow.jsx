import { useEffect, useRef, useState } from 'react';
const BIN = 6;

export default function Snow() {
  const ref = useRef(), balls = useRef(0);
  const [built, setBuilt] = useState(0);
  const build = () => { balls.current = (built + 1) % 4; setBuilt(balls.current); };

  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let floor = [], top = [], frame;
    const size = () => { c.width = innerWidth; c.height = innerHeight; floor = new Array(Math.ceil(innerWidth / BIN)).fill(0); };
    size();
    // z is depth: near flakes are bigger, faster and more affected by wind
    const spawn = (y) => {
      const z = Math.random() ** 1.6;
      return { x: Math.random() * innerWidth, y, z, r: 2.5 + z * 7, p: Math.random() * 6.28,
        a: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.05, crystal: z > 0.55, vx: 0, vy: 0 };
    };
    const flakes = Array.from({ length: calm ? 0 : 90 }, () => spawn(Math.random() * innerHeight));
    let puffs = [], t = 0, pointer = null;

    const sprite = (crystal) => {
      const s = document.createElement('canvas'); s.width = s.height = 64;
      const g = s.getContext('2d'); g.translate(32, 32);
      if (crystal) {
        g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.shadowColor = '#bfe0ff'; g.shadowBlur = 5;
        for (let i = 0; i < 6; i++) {
          g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26);
          g.moveTo(-8, -23); g.lineTo(0, -15); g.lineTo(8, -23); g.stroke(); g.rotate(Math.PI / 3);
        }
      } else {
        const fill = g.createRadialGradient(0, 0, 0, 0, 0, 30);
        fill.addColorStop(0, '#fff'); fill.addColorStop(0.45, 'rgba(255,255,255,.85)'); fill.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = fill; g.fillRect(-32, -32, 64, 64);
      }
      return s;
    };
    const dot = sprite(false), star = sprite(true);

    const pile = (bins, i, amount, max) => {
      for (let d = -3; d <= 3; d++)
        if (bins[i + d] !== undefined) bins[i + d] = Math.min(max, bins[i + d] + amount * (1 - Math.abs(d) / 4));
    };
    const draw = (bins, left, base) => {
      const pts = bins.map((h, i) => [left + i * BIN + BIN / 2, base(left + i * BIN) - h]);
      if (!pts.length) return;
      const right = left + bins.length * BIN;
      x.beginPath(); x.moveTo(left, base(left) + 1); x.lineTo(...pts[0]);
      for (let i = 1; i < pts.length; i++)
        x.quadraticCurveTo(...pts[i - 1], (pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2);
      x.lineTo(right, base(right) + 1); x.closePath(); x.fill();
    };
    // break a clump off the letter and let it tumble
    const shed = (i) => {
      if (!box || !(top[i] > 3) || puffs.length > 240) return;
      const px = box.left + i * BIN, h = top[i];
      puffs.push({ x: px, y: box.base(px) - h / 2, vx: (i < top.length / 2 ? -1 : 1) * Math.random() * 1.5,
        vy: -Math.random(), life: 1.6, r: 6 + h * 0.6 });
      for (let d = -2; d <= 2; d++) if (top[i + d] !== undefined) top[i + d] *= 0.35 + Math.abs(d) * 0.2;
    };
    let box = null;
    // finger or mouse sweeps snow away
    const sweep = (px, py) => {
      pointer = { x: px, y: py, until: t + 20 };
      const clear = (bins, left, base) => bins.forEach((h, i) => {
        if (h > 1 && Math.abs(left + i * BIN - px) < 36 && py > base(left + i * BIN) - h - 30 && py < base(left + i * BIN) + 20) {
          for (let k = 0; k < 2 && puffs.length < 250; k++)
            puffs.push({ x: left + i * BIN, y: base(left + i * BIN) - h, vx: (Math.random() - 0.5) * 6, vy: -2 - Math.random() * 4, life: 1 });
          bins[i] = 0;
        }
      });
      clear(floor, 0, () => c.height);
      if (box) clear(top, box.left, box.base);
    };
    const mouse = e => sweep(e.clientX, e.clientY);
    const touch = e => sweep(e.touches[0].clientX, e.touches[0].clientY);
    addEventListener('resize', size);
    addEventListener('pointermove', mouse); addEventListener('pointerdown', mouse);
    addEventListener('touchmove', touch, { passive: true });

    const circle = (cx, cy, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, 6.283); x.fill(); };

    const tick = () => {
      x.clearRect(0, 0, c.width, c.height);
      const el = document.querySelector('.paper') || document.querySelector('.envelope:not(.open)');
      const last = box;
      box = null;
      if (el) {
        const r = el.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform);
        const holder = el.closest('.touch');
        const tilt = Math.atan2(m.b, m.a) + (parseFloat(holder && getComputedStyle(holder).rotate) || 0) * Math.PI / 180;
        const w = el.offsetWidth, cx = r.left + r.width / 2, slope = Math.tan(tilt);
        const y = r.top + r.height / 2 - el.offsetHeight / 2 / Math.cos(tilt);
        box = { left: cx - w / 2, cx, cy: y, slope, base: (px) => y + (px - cx) * slope };
        const n = Math.floor(w / BIN);
        if (Math.abs(top.length - n) > 3) top = new Array(n).fill(0);
        // a jolt throws the snow off
        if (last && Math.hypot(last.cx - cx, last.cy - y) > 4)
          for (let i = 2; i < top.length; i += 5) shed(i);
        // loose snow slumps and creeps downhill
        for (let i = 0; i < top.length - 1; i++) {
          const move = (top[i] - top[i + 1]) * 0.08 + slope * 0.6 * (slope > 0 ? top[i] : top[i + 1]) * 0.1;
          const amount = Math.max(-top[i + 1], Math.min(top[i], move));
          top[i] -= amount; top[i + 1] += amount;
        }
        if (top.length && Math.random() < 0.035) {
          const edge = Math.random() < 0.5;
          shed(edge ? Math.floor(Math.random() * 4) + (slope > 0 ? top.length - 4 : 0) : Math.floor(Math.random() * top.length));
        }
      } else top = [];

      t++;
      const wind = Math.sin(t / 260) * 0.5 + Math.sin(t / 90) * 0.2;
      for (const f of flakes) {
        const before = f.y;
        if (pointer && t < pointer.until) {
          const dx = f.x - pointer.x, dy = f.y - pointer.y, d = Math.hypot(dx, dy) || 1;
          if (d < 110) { f.vx += (dx / d) * (1 - d / 110) * 1.8; f.vy += (dy / d) * (1 - d / 110) * 1.8; }
        }
        f.vx *= 0.94; f.vy *= 0.92; f.a += f.spin;
        f.y += 0.4 + f.z * 1.3 + f.vy;
        f.x += wind * (0.3 + f.z) + Math.sin(t / 30 + f.p) * (0.3 + f.z) + f.vx;
        if (f.x > c.width + 10) f.x = -10; else if (f.x < -10) f.x = c.width + 10;
        const ti = box ? Math.floor((f.x - box.left) / BIN) : -1;
        let landed = f.y > c.height + 20;
        if (ti >= 0 && ti < top.length && before <= box.base(f.x) - top[ti] && f.y >= box.base(f.x) - top[ti] && f.z > 0.3) {
          pile(top, ti, f.r * 0.4, 18); landed = true;
        } else {
          const fi = Math.floor(f.x / BIN);
          if (f.y >= c.height - (floor[fi] || 0)) { pile(floor, fi, f.r * 0.3, 60); landed = true; }
        }
        if (landed) Object.assign(f, spawn(-12));
        x.globalAlpha = 0.45 + f.z * 0.55;
        x.save(); x.translate(f.x, f.y); x.rotate(f.a);
        const d = f.r * (f.crystal ? 2.4 : 2);
        x.drawImage(f.crystal ? star : dot, -d / 2, -d / 2, d, d);
        x.restore();
      }
      puffs = puffs.filter(q => q.life > 0);
      for (const q of puffs) {
        q.x += q.vx; q.y += q.vy; q.vy += 0.22; q.life -= 0.022;
        x.globalAlpha = Math.max(q.life, 0); const d = q.r || 10; x.drawImage(dot, q.x - d / 2, q.y - d / 2, d, d);
      }
      x.globalAlpha = 1;
      x.fillStyle = '#f4f8ff';
      draw(floor, 0, () => c.height);
      if (box) draw(top, box.left, (px) => box.base(px) + 2);

      const n = balls.current, sx = 62, ground = c.height - 70;
      if (n > 0) circle(sx, ground - 30, 32, '#fff');
      if (n > 1) {
        circle(sx, ground - 76, 23, '#f4f8ff');
        circle(sx, ground - 82, 3, '#222'); circle(sx, ground - 70, 3, '#222');
      }
      if (n > 2) {
        circle(sx, ground - 112, 17, '#fff');
        circle(sx - 6, ground - 116, 2.5, '#222'); circle(sx + 6, ground - 116, 2.5, '#222');
        x.fillStyle = '#f08a1d'; x.beginPath(); x.moveTo(sx, ground - 112); x.lineTo(sx + 20, ground - 108); x.lineTo(sx, ground - 106); x.fill();
        x.fillStyle = '#111'; x.fillRect(sx - 18, ground - 130, 36, 5); x.fillRect(sx - 11, ground - 152, 22, 22);
        x.fillStyle = '#a3142a'; x.fillRect(sx - 15, ground - 98, 30, 7);
      }
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame); removeEventListener('resize', size);
      removeEventListener('pointermove', mouse); removeEventListener('pointerdown', mouse);
      removeEventListener('touchmove', touch);
    };
  }, []);

  return (<>
    <canvas ref={ref} className="snowfall" aria-hidden="true" />
    <button type="button" className="snowman" onClick={build}>
      {['Build a snowman', 'Add the middle', 'Add the head', 'Start again'][built]}
    </button>
  </>);
}