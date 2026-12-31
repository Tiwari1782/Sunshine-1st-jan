// Put your songs in public/music1.mp3 and public/music2.mp3
const tracks = {};
let current = 0, timer;

const get = n => tracks[n] || (tracks[n] = Object.assign(new Audio(`/music${n}.mp3`), { loop: true, volume: 0, preload: 'auto' }));

export function playMusic(n) {
  current = n;
  const next = get(n);
  if (next.paused) next.play().catch(() => {}); // blocked until the first touch
  clearInterval(timer);
  timer = setInterval(() => {
    let done = true;
    for (const [k, a] of Object.entries(tracks)) {
      const goal = Number(k) === current ? 0.8 : 0;
      const v = a.volume + Math.sign(goal - a.volume) * 0.04;
      a.volume = Math.abs(goal - v) < 0.04 ? goal : v;
      if (a.volume !== goal) done = false;
      if (!goal && a.volume === 0) a.pause();
    }
    if (done) clearInterval(timer);
  }, 100);
}

// Browsers usually refuse sound on page load, so retry on the first tap or key press.
const retry = () => { if (current && get(current).paused) playMusic(current); };
addEventListener('click', retry);
addEventListener('touchend', retry);
addEventListener('keydown', retry);