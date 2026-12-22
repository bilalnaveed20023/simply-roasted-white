(() => {
  const root = document.documentElement;

  // Mobile menu
  const btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  const toggle = (show) => {
    nav.classList.toggle('show', show);
    btn.setAttribute('aria-expanded', show);
    btn.textContent = show ? 'Close' : 'Menu';
  };
  btn.addEventListener('click', () => toggle(!nav.classList.contains('show')));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('show')) { toggle(false); btn.focus(); }
  });

  // The header turns solid once the page moves
  const top = document.querySelector('.top');
  const solid = () => top.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', solid, { passive: true });
  solid();

  // Pick a drink: play its pour, then settle on the sharp still picture
  const hero = document.querySelector('.hero'), video = document.querySelector('.scene video');
  if (video) {
    const stills = [...hero.querySelectorAll('.still')], layers = hero.querySelectorAll('.layers'), tabs = hero.querySelectorAll('.tabs button');
    const base = document.querySelector('script[src*="app.js"]').src.replace(/app\.js.*/, 'img/');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let turn = 0;
    const show = (k) => {
      const mine = ++turn;
      const on = (list) => list.forEach((el, i) => el.classList.toggle('on', i === k));
      const settle = () => { if (mine === turn) { on(stills); hero.classList.remove('pouring'); } };
      tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === k));
      on(layers);
      stills[k].loading = 'eager';
      if (calm.matches) return settle();
      video.src = `${base}pour-${k}.mp4`;
      video.onplaying = () => { if (mine === turn) { hero.classList.add('pouring'); setTimeout(() => mine === turn && on(stills), 400); } };
      video.onended = video.onerror = settle;
      video.play().catch(settle);
      setTimeout(() => { if (video.paused) settle(); }, 2500);
    };
    tabs.forEach((tab, k) => tab.addEventListener('click', () => show(k)));
    if (!calm.matches && scrollY < 200) show(0);
  }

  // Open or closed, always in Detroit time
  const { days, special } = window.SR_HOURS;
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Detroit', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`, now = `${parts.hour}:${parts.minute}`;
  const plus = (n) => { const d = new Date(`${today}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d; };
  const hoursOn = (d) => {
    const s = special[d.toISOString().slice(0, 10)];
    return s === undefined ? days[names[d.getUTCDay()]] : s;
  };
  const say = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };

  const h = hoursOn(plus(0));
  let open = false, text;
  if (h && now >= h[0] && now < h[1]) { open = true; text = `Open now until ${say(h[1])}`; }
  else if (h && now < h[0]) text = `Opens today at ${say(h[0])}`;
  else for (let i = 1; i < 8; i++) {
    const n = hoursOn(plus(i));
    if (n) { text = `Closed now. Opens ${i === 1 ? 'tomorrow' : names[plus(i).getUTCDay()]} at ${say(n[0])}`; break; }
  }
  document.querySelectorAll('[data-status]').forEach((el) => {
    el.classList.toggle('open', open);
    if (text) el.querySelector('span:last-child').textContent = text;
  });
  document.querySelector(`[data-day="${names[plus(0).getUTCDay()]}"]`)?.classList.add('today');
  document.querySelectorAll('[data-date]').forEach((el) => { if (el.dataset.date < today) el.remove(); });
})();
