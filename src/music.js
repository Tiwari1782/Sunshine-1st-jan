// Tracks live in public/music1.mp3 and public/music2.mp3
const tracks = {};
const listeners = new Set();
let current = 0;
let muted = false;
let playing = false;
let timer;

function notify() {
  for (const fn of listeners) fn({ playing, muted, track: current });
}

export function subscribeMusic(fn) {
  listeners.add(fn);
  fn({ playing, muted, track: current });
  return () => listeners.delete(fn);
}

function get(n) {
  if (tracks[n]) return tracks[n];
  const a = new Audio(`/music${n}.mp3`);
  a.loop = true;
  a.preload = 'auto';
  a.setAttribute('playsinline', '');
  try { a.volume = 0; } catch { /* iOS Safari has read-only volume */ }
  a.addEventListener('play', () => { playing = true; notify(); });
  a.addEventListener('pause', () => {
    if (Object.values(tracks).every(t => t.paused)) {
      playing = false;
      notify();
    }
  });
  tracks[n] = a;
  return a;
}

function fadeToCurrent() {
  clearInterval(timer);
  timer = setInterval(() => {
    let done = true;
    for (const [k, a] of Object.entries(tracks)) {
      const isTarget = !muted && Number(k) === current;
      const goal = isTarget ? 0.75 : 0;
      let vol = 0;
      try {
        vol = a.volume;
        const next = Math.max(0, Math.min(1, vol + Math.sign(goal - vol) * 0.05));
        a.volume = Math.abs(goal - next) < 0.05 ? goal : next;
        if (a.volume !== goal) done = false;
        if (!isTarget && a.volume === 0) a.pause();
      } catch {
        // Fallback for browsers where volume is read-only
        if (!isTarget) a.pause();
      }
    }
    if (done) clearInterval(timer);
  }, 100);
}

export function playMusic(n) {
  current = n;
  const next = get(n);
  if (muted) {
    notify();
    return;
  }
  const start = next.play();
  if (start && typeof start.then === 'function') {
    start
      .then(() => {
        playing = true;
        fadeToCurrent();
        notify();
      })
      .catch(() => {
        // Autoplay blocked until the user interacts with the page
        playing = false;
        notify();
      });
  } else {
    fadeToCurrent();
  }
}

export function toggleMusic() {
  if (!current) current = 1;
  if (playing && !muted) {
    muted = true;
    clearInterval(timer);
    for (const a of Object.values(tracks)) {
      try { a.volume = 0; } catch {}
      a.pause();
    }
    playing = false;
    notify();
  } else {
    muted = false;
    playMusic(current);
  }
}

// Browsers block audio on initial load; retry cleanly on the first user gesture.
function retry() {
  if (!current || muted) return;
  const a = get(current);
  if (a.paused) playMusic(current);
}
addEventListener('pointerdown', retry, { capture: true, passive: true });
addEventListener('click', retry, { capture: true, passive: true });
addEventListener('touchend', retry, { capture: true, passive: true });
addEventListener('keydown', retry, { capture: true, passive: true });
