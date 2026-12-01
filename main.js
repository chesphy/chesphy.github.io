(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVGNS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
};

/* ============ hero meadow (pixel canvas) ============ */
(function meadow() {
  const cv = $('#meadow'); if (!cv) return;
  const ctx = cv.getContext('2d');
  const P = 6;                       // size of one "pixel"
  let W, H, field, walkers = [], trees = [], flowers = [], t = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function build() {
    W = Math.ceil(cv.clientWidth / P); H = Math.ceil(cv.clientHeight / P);
    cv.width = W; cv.height = H;
    field = document.createElement('canvas'); field.width = W; field.height = H;
    const f = field.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = (Math.sin(x * 1.7 + y * 3.1) + Math.sin(x * .37 - y * .53)) * .5;
      f.fillStyle = n > .45 ? '#4f8a44' : n < -.5 ? '#38612f' : '#3f6b38';
      f.fillRect(x, y, 1, 1);
    }
    // river (wavy band)
    const ry = Math.round(H * .78);
    for (let x = 0; x < W; x++) {
      const yy = ry + Math.round(Math.sin(x / 9) * 2);
      f.fillStyle = '#e9dcb4'; f.fillRect(x, yy - 4, 1, 1); f.fillRect(x, yy + 4, 1, 1);
      f.fillStyle = '#3b7fd1'; f.fillRect(x, yy - 3, 1, 7);
      f.fillStyle = '#2f69b3'; f.fillRect(x, yy + 1, 1, 2);
    }
    // path
    const px = Math.round(W * .5);
    for (let y = 0; y < ry - 4; y++) { f.fillStyle = '#d8c9a8'; f.fillRect(px - 2, y, 5, 1); f.fillStyle = '#c4b38f'; if (y % 3 === 0) f.fillRect(px - 2 + (y % 5), y, 1, 1); }
    f.fillStyle = '#7a5230'; f.fillRect(px - 3, ry - 4, 7, 9); f.fillStyle = '#5a3a22'; for (let i = 0; i < 9; i += 2) f.fillRect(px - 3, ry - 4 + i, 7, 1);
    trees = []; flowers = [];
    const nT = Math.round(W * H / 260);
    for (let i = 0; i < nT; i++) {
      const x = Math.round(rnd(1, W - 4)), y = Math.round(rnd(1, H - 6));
      if (Math.abs(x - px) < 6 || Math.abs(y - ry) < 7) continue;
      if (x > W * .22 && x < W * .78 && y > H * .2 && y < H * .72) continue; // keep center clear for the card
      trees.push({ x, y });
    }
    trees.sort((a, b) => a.y - b.y);
    for (let i = 0; i < nT * 2; i++) flowers.push({ x: Math.round(rnd(0, W)), y: Math.round(rnd(0, H)), c: ['#ffd6ec', '#fff3b8', '#ffffff', '#d6f0ff'][i % 4] });
    for (const fl of flowers) { f.fillStyle = fl.c; f.fillRect(fl.x, fl.y, 1, 1); }
    for (const tr of trees) {
      f.fillStyle = '#5a3a22'; f.fillRect(tr.x + 1, tr.y + 3, 1, 2);
      f.fillStyle = '#1f4a22'; f.fillRect(tr.x, tr.y, 3, 3); f.fillRect(tr.x + 1, tr.y - 1, 1, 1);
      f.fillStyle = '#2f7a34'; f.fillRect(tr.x, tr.y, 2, 2);
    }
    const cols = ['#e8a33d', '#3987e5', '#d95926', '#199e70', '#ffd6ec', '#b48ee0'];
    walkers = Array.from({ length: Math.max(6, Math.round(W / 22)) }, (_, i) => ({
      x: rnd(2, W - 3), y: i % 3 === 0 ? rnd(2, ry - 8) : rnd(2, H - 3), vx: rnd(-.25, .25), vy: rnd(-.12, .12), c: cols[i % cols.length], onPath: i % 3 === 0
    }));
    walkers.forEach(w => { if (w.onPath) { w.x = px; w.vx = 0; w.vy = rnd(.12, .25) * (Math.random() < .5 ? -1 : 1); } });
  }
  function frame() {
    t++;
    ctx.drawImage(field, 0, 0);
    // water sparkle
    const ry = Math.round(H * .78);
    ctx.fillStyle = '#9cc8f5';
    for (let x = (t >> 1) % 11; x < W; x += 11) ctx.fillRect(x, ry - 1 + Math.round(Math.sin(x / 9) * 2), 2, 1);
    for (const w of walkers) {
      w.x += w.vx; w.y += w.vy;
      if (w.onPath) { if (w.y < 1 || w.y > ry - 7) w.vy *= -1; }
      else {
        if (w.x < 1 || w.x > W - 3) w.vx *= -1;
        if (w.y < 1 || w.y > H - 4 || Math.abs(w.y - ry) < 6) w.vy *= -1;
        if (Math.random() < .01) { w.vx = rnd(-.25, .25); w.vy = rnd(-.12, .12); }
      }
      const x = Math.round(w.x), y = Math.round(w.y), step = (t >> 3) % 2;
      ctx.fillStyle = '#f0c8a0'; ctx.fillRect(x, y, 2, 1);           // head
      ctx.fillStyle = '#1a130e'; ctx.fillRect(x, y - 1, 2, 1);       // hair
      ctx.fillStyle = w.c; ctx.fillRect(x, y + 1, 2, 1);             // body
      ctx.fillStyle = '#1a130e'; ctx.fillRect(x + step, y + 2, 1, 1);// legs
    }
  }
  let raf, last = 0, visible = true;
  function loop(ts) { raf = requestAnimationFrame(loop); if (!visible || ts - last < 90) return; last = ts; frame(); }
  build(); frame();
  if (!reduced) raf = requestAnimationFrame(loop);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); frame(); }, 150); });
})();

/* ============ reveal + count-up ============ */
const io = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) {
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-count]', e.target).forEach(countUp);
  }
}, { threshold: .15 });
$$('.reveal').forEach(n => io.observe(n));
function countUp(n) {
  const end = +n.dataset.count, suf = n.dataset.suffix || '';
  if (reduced) return;
  const t0 = performance.now(), D = 1100;
  const tick = now => {
    const p = Math.min(1, (now - t0) / D), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    n.textContent = v.toLocaleString('en-US') + suf;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ============ nav + trail ============ */
(function navigation() {
  const ids = ['research', 'agent-city', 'pullback', 'hickathon', 'contact'];
  const secs = ids.map(id => document.getElementById(id));
  const trail = $('#trail');
  $$('#trail li').forEach(li => li.addEventListener('click', () => document.getElementById(li.dataset.for).scrollIntoView()));
  function update() {
    const mid = innerHeight * .45;
    let cur = null;
    secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s.id; });
    $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === cur));
    const idx = ids.indexOf(cur);
    trail.classList.toggle('show', idx >= 0 && idx < 4);
    $$('#trail li').forEach((li, i) => { li.classList.toggle('on', i === idx); li.classList.toggle('done', i < idx); });
  }
  addEventListener('scroll', update, { passive: true }); update();
})();

/* ============ chart 1: daily volume ============ */
function volumeChart() {
  const host = $('#chart-volume'); if (!host) return;
  host.innerHTML = '';
  const narrow = host.clientWidth < 600;
  volumeChart.narrow = narrow;
  const days = [];
  for (let d = 26; d <= 31; d++) days.push({ d, m: 1 });
  for (let d = 1; d <= 28; d++) days.push({ d, m: 2 });
  const S = {
    fr: { name: 'French', color: 'var(--fr)', v: [null,3,20,15,11,10,16,24,14,12,16,35,48,84,38,36,80,166,62,45,74,44,96,48,23,70,56,37,22,21,10,10,5,6] },
    ja: { name: 'Japanese', color: 'var(--ja)', v: [4,6,11,9,4,16,9,20,27,18,14,32,40,52,116,23,28,36,64,59,62,54,55,59,67,77,59,61,45,35,23,24,17,20] },
  };
  const notes = [
    { s: 'fr', i: 17, text: 'One automated account', short: 'Bot account', sub: '124 posts in 24 min', dx: 12 },
    { s: 'fr', i: 22, text: 'Biathlon relay', short: 'Biathlon', sub: 'written by the public', dx: -12 },
    { s: 'ja', i: 14, text: 'Press flash', short: 'Press flash', sub: 'one day of headlines', dx: -12 },
    { s: 'ja', i: 25, text: 'Figure skating plateau', short: 'Skating', sub: 'a lasting topic', dx: 12, dy: -8 },
  ];
  const label = i => `${String(days[i].d).padStart(2, '0')}/${String(days[i].m).padStart(2, '0')}`;
  const VW = narrow ? 520 : 900, VH = narrow ? 440 : 360, m = narrow ? { l: 44, r: 12, t: 30, b: 40 } : { l: 40, r: 16, t: 20, b: 34 };
  const FS = narrow ? 17 : 12;
  const iw = VW - m.l - m.r, ih = VH - m.t - m.b, ymax = 180;
  const x = i => m.l + i * iw / (days.length - 1);
  const y = v => m.t + ih - v / ymax * ih;
  const svg = el('svg', { viewBox: `0 0 ${VW} ${VH}`, style: `font-size:${FS}px`, role: 'img', 'aria-label': 'Line chart of daily post volume, French and Japanese corpora, 26 January to 28 February 2026.' }, host);
  const g = el('g', { class: 'grid' }, svg), ax = el('g', { class: 'axis' }, svg);
  for (let v = 0; v <= ymax; v += 30) {
    el('line', { x1: m.l, x2: VW - m.r, y1: y(v), y2: y(v), class: v === 0 ? 'baseline' : '' }, g);
    el('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, ax).textContent = v;
  }
  days.forEach((dd, i) => { if (i % (narrow ? 8 : 4) === 0) el('text', { x: x(i), y: VH - 10, 'text-anchor': 'middle' }, ax).textContent = label(i); });
  // opening ceremony marker
  const op = 11; el('line', { x1: x(op), x2: x(op), y1: m.t, y2: m.t + ih, stroke: '#ffffff30', 'stroke-dasharray': '4 4' }, svg);
  el('text', { x: x(op) + 6, y: m.t - 8, fill: 'var(--muted)', 'font-size': FS - 1 }, svg).textContent = narrow ? 'Opening' : 'Opening 06/02';
  const groups = {};
  for (const k in S) {
    const s = S[k], gg = el('g', { class: 'series', 'data-s': k }, svg);
    const pts = s.v.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
    el('path', { class: 'area', d: d + `L${pts.at(-1)[0]},${y(0)}L${pts[0][0]},${y(0)}Z`, fill: s.color }, gg);
    const line = el('path', { class: 'line', d, stroke: s.color }, gg);
    if (!reduced) {
      const len = line.getTotalLength(); line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
      new IntersectionObserver(([e], o) => { if (e.isIntersecting) { line.style.transition = 'stroke-dashoffset 1.6s ease'; line.style.strokeDashoffset = 0; o.disconnect(); } }, { threshold: .3 }).observe(host);
    }
    // direct label at end of series
    el('text', { x: x(days.length - 1) - 2, y: y(s.v.at(-1)) - 8, 'text-anchor': 'end', fill: 'var(--text)', 'font-size': FS, 'font-weight': 700 }, gg).textContent = s.name;
    groups[k] = gg;
  }
  for (const n of notes) {
    const v = S[n.s].v[n.i], a = el('g', { class: 'anno', 'data-s': n.s }, groups[n.s]);
    const tx = x(n.i) + n.dx, ty = y(v) - 14 + (n.dy || 0);
    el('circle', { cx: x(n.i), cy: y(v), r: 4.5, fill: S[n.s].color, stroke: 'var(--surface)', 'stroke-width': 2 }, a);
    const anchor = n.dx > 0 ? 'start' : n.dx < 0 ? 'end' : 'middle';
    if (narrow) { el('text', { x: tx, y: ty + 4, 'text-anchor': anchor, 'font-weight': 700, 'font-size': FS - 2 }, a).textContent = n.short; continue; }
    el('text', { x: tx, y: ty - 13, 'text-anchor': anchor, 'font-weight': 700 }, a).textContent = n.text;
    el('text', { x: tx, y: ty, 'text-anchor': anchor, fill: 'var(--muted)' }, a).textContent = n.sub;
  }
  // hover layer
  const cross = el('line', { class: 'crosshair', y1: m.t, y2: m.t + ih, opacity: 0 }, svg);
  const dots = {}; for (const k in S) dots[k] = el('circle', { r: 5, fill: S[k].color, stroke: 'var(--surface)', 'stroke-width': 2, opacity: 0 }, svg);
  const tip = document.createElement('div'); tip.className = 'tip'; host.appendChild(tip);
  const hit = el('rect', { x: m.l, y: m.t, width: iw, height: ih, fill: 'transparent' }, svg);
  const on = { fr: true, ja: true };
  function show(ev) {
    const r = svg.getBoundingClientRect(), sx = (ev.clientX - r.left) * VW / r.width;
    const i = Math.max(0, Math.min(days.length - 1, Math.round((sx - m.l) / iw * (days.length - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('opacity', 1);
    let rows = '';
    for (const k in S) {
      const v = S[k].v[i], vis = on[k] && v != null;
      dots[k].setAttribute('opacity', vis ? 1 : 0);
      if (vis) { dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(v)); }
      if (on[k]) rows += `<div class="row"><i class="sw sw-${k}"></i>${S[k].name}<span class="v">${v == null ? '–' : v}</span></div>`;
    }
    tip.innerHTML = `<b>${label(i)}/2026</b>${rows}`;
    const px = x(i) / VW * r.width, tw = tip.offsetWidth;
    tip.style.left = Math.min(r.width - tw, Math.max(0, px + (px > r.width / 2 ? -tw - 14 : 14))) + 'px';
    tip.style.top = '38%'; tip.classList.add('show');
  }
  function hide() { cross.setAttribute('opacity', 0); for (const k in dots) dots[k].setAttribute('opacity', 0); tip.classList.remove('show'); }
  hit.addEventListener('pointermove', show); hit.addEventListener('pointerdown', show); hit.addEventListener('pointerleave', hide);
  $$('#fig-volume [data-series]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.series;
    if (on[k] && Object.values(on).filter(Boolean).length === 1) return; // keep at least one
    on[k] = !on[k]; b.classList.toggle('on', on[k]); b.setAttribute('aria-pressed', on[k]);
    groups[k].classList.toggle('off', !on[k]);
  }));
  // table view
  let h = '<div class="scroll"><table><tr><th>Date</th><th>French</th><th>Japanese</th></tr>';
  days.forEach((_, i) => { h += `<tr><td>${label(i)}</td><td>${S.fr.v[i] ?? '–'}</td><td>${S.ja.v[i]}</td></tr>`; });
  $('#table-volume').innerHTML = h + '</table></div><p>Values read from the figures of the pilot report (UTC).</p>';
}
volumeChart();
addEventListener('resize', () => { const h = $('#chart-volume'); if (h && (h.clientWidth < 600) !== volumeChart.narrow) volumeChart(); });

/* ============ chart 2: question tabs -> bars ============ */
(function barChart() {
  const host = $('#chart-bars'); if (!host) return;
  const C = [{ k: 'fr', n: 'French' }, { k: 'ja', n: 'Japanese' }, { k: 'ch', n: 'Trad. Chinese' }];
  const Q = {
    neg:    { v: { fr: 59, ja: 59, ch: 85 }, note: 'Share of relevant messages that attack, criticise or mock someone. French and Japanese are exactly level.' },
    own:    { v: { fr: 51, ja: 23, ch: null }, note: 'Among messages about an athlete of their own country, the share that is negative. Japanese users criticise their own athletes half as often.' },
    defend: { v: { fr: 6, ja: 35, ch: null }, note: 'Messages about an athlete of their own country that defend them against someone: six times more frequent in Japanese.' },
    target: { v: { fr: 37, ja: 27, ch: 47 }, sub: { fr: 'own athletes', ja: 'the media', ch: 'foreign athletes' }, note: 'Biggest target among negative messages, as a share of them. Each language aims somewhere else.' },
    pol:    { v: { fr: 2, ja: 10, ch: 69 }, note: 'Messages about an athlete that frame them politically (nationality, identity). In Chinese, almost all about one athlete, Eileen Gu.' },
  };
  host.innerHTML = C.map(c => `<div class="bar-row" data-c="${c.k}"><div class="lbl">${c.n}<small></small></div>
    <div class="bar-track"><div class="bar-fill" style="background:var(--${c.k})"></div><span class="bar-val"></span></div></div>`).join('');
  function render(q) {
    const d = Q[q];
    C.forEach(c => {
      const row = $(`[data-c="${c.k}"]`, host), v = d.v[c.k];
      const fill = $('.bar-fill', row), val = $('.bar-val', row);
      $('small', row).textContent = d.sub ? d.sub[c.k] : '';
      fill.classList.toggle('na', v == null); val.classList.toggle('na', v == null);
      if (v == null) { val.textContent = 'not applicable: almost no own-country athletes'; fill.style.width = ''; return; }
      fill.style.width = v + '%'; val.style.left = `calc(${v}% + 10px)`; val.textContent = v + '%';
    });
    $('#bar-note').textContent = d.note;
  }
  const tabs = $$('#fig-targets [data-q]');
  tabs.forEach(b => b.addEventListener('click', () => {
    tabs.forEach(t => { t.classList.toggle('on', t === b); t.setAttribute('aria-selected', t === b); });
    render(b.dataset.q);
  }));
  // start empty, grow when visible
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { render('neg'); o.disconnect(); } }, { threshold: .3 }).observe(host);
  $('#bar-note').textContent = Q.neg.note;
})();

/* ============ Agent City: magnifier ============ */
(function cityLens() {
  const scr = $('#city-screen'), img = $('#city-img'), lens = $('#city-lens'), btn = $('#city-pause');
  if (!scr) return;
  const anim = img.getAttribute('src'), still = img.dataset.still, Z = 2.6;
  let paused = false;
  const setBg = () => { lens.style.backgroundImage = `url("${paused ? still : anim}")`; };
  setBg();
  function move(ev) {
    const r = scr.getBoundingClientRect(), lw = lens.offsetWidth;
    const px = ev.clientX - r.left, py = ev.clientY - r.top;
    lens.style.left = px - lw / 2 + 'px'; lens.style.top = py - lw / 2 + 'px';
    lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
    lens.style.backgroundPosition = `${-(px * Z - lw / 2)}px ${-(py * Z - lw / 2)}px`;
  }
  scr.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { scr.classList.add('zoom'); move(e); } });
  scr.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') scr.classList.remove('zoom'); });
  scr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { scr.classList.toggle('zoom'); move(e); } });
  btn.addEventListener('click', () => {
    paused = !paused; img.src = paused ? still : anim; setBg();
    btn.textContent = paused ? 'Play' : 'Pause'; btn.setAttribute('aria-pressed', paused);
  });
  if (reduced) btn.click();
})();

/* ============ Pullback: drag the drawer ============ */
(function pullback() {
  const drawer = $('#drawer'), handle = $('#handle'), desk = $('#desk'); if (!drawer) return;
  const clock = $('#mb-clock');
  const tickClock = () => { const d = new Date(); clock.textContent = d.toTimeString().slice(0, 5); };
  tickClock(); setInterval(tickClock, 20000);
  const MAX = () => Math.min(320, desk.clientHeight - 70);
  let pull = 0, drag = null;
  const set = (p, animate) => { pull = Math.max(0, Math.min(1, p)); drawer.classList.toggle('anim', !!animate);
    drawer.style.setProperty('--pull', pull); drawer.style.height = pull * MAX() + 'px'; drawer.classList.toggle('open', pull > .2); };
  handle.addEventListener('pointerdown', e => { drag = { y: e.clientY, p: pull, moved: false }; handle.setPointerCapture(e.pointerId); handle.classList.remove('nudge'); });
  handle.addEventListener('pointermove', e => { if (!drag) return; const dy = e.clientY - drag.y; if (Math.abs(dy) > 3) drag.moved = true; set(drag.p + dy / MAX()); });
  const end = () => { if (!drag) return; const moved = drag.moved, start = drag.p; drag = null;
    if (!moved) set(start > .5 ? 0 : 1, true); else set(pull > .35 ? 1 : 0, true); };
  handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
  handle.addEventListener('keydown', e => { if (e.key === 'ArrowDown') set(1, true); if (e.key === 'ArrowUp' || e.key === 'Escape') set(0, true); });
  set(0);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (reduced) return;
    setTimeout(() => { if (pull === 0 && !drag) { set(1, true); setTimeout(() => { if (!drag) { set(0, true); handle.classList.add('nudge'); } }, 1600); } }, 700);
  }, { threshold: .6 }).observe(desk);
})();

/* ============ Hi!ckathon: pixel hemicycle ============ */
(function hemicycle() {
  const svg = $('#hemi'); if (!svg) return;
  const cx = 160, cy = 165, seats = [];
  for (let r = 0; r < 7; r++) {
    const R = 52 + r * 15, n = Math.round(Math.PI * R / 11);
    for (let i = 0; i <= n; i++) {
      const a = Math.PI - i / n * Math.PI;
      const sx = cx + Math.cos(a) * R, sy = cy - Math.sin(a) * R;
      seats.push(el('rect', { class: 'seat', x: (sx - 4).toFixed(1), y: (sy - 4).toFixed(1), width: 8, height: 8, fill: '#3a4a5e', 'data-r': r }, svg));
    }
  }
  el('rect', { x: cx - 22, y: cy - 16, width: 44, height: 14, fill: '#6d4527' }, svg);
  el('rect', { x: cx - 22, y: cy - 16, width: 44, height: 3, fill: '#8e7656' }, svg);
  // warm gradient = more intense vocabulary
  const heat = ['#3a4a5e', '#5a5a6a', '#8a6a5a', '#b4774a', '#d95926', '#e8a33d'];
  function warm(level) { seats.forEach((s, i) => { const k = Math.max(0, Math.min(heat.length - 1, Math.round(level * (heat.length - 1) * (0.55 + 0.45 * Math.sin(i * 12.9898) ** 2)))); s.setAttribute('fill', heat[k]); }); }
  let anim = 0;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting || reduced) { if (reduced) warm(.8); return; }
    cancelAnimationFrame(anim); const t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / 2200); warm(p * .85); if (p < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }, { threshold: .5 }).observe(svg);
  svg.addEventListener('pointerover', e => {
    if (!e.target.classList.contains('seat')) return;
    const bb = e.target.getBBox();
    seats.forEach(s => { const b = s.getBBox(), d = Math.hypot(b.x - bb.x, b.y - bb.y);
      if (d < 26) { s.setAttribute('fill', d < 3 ? '#ffe9b0' : '#e8a33d'); } });
  });
})();
})();

/* ============ Agent City: agent panel + chat (demo) ============ */
(function ccPanel() {
  const list = document.getElementById('cc-list'); if (!list) return;
  const $1 = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const D = [
    { id: 'papiers', name: 'Papier administratif', color: '#2f7fa8', desc: 'Taxes, letters and paperwork, handled calmly.' },
    { id: 'hack', name: 'Port du Hackathon', color: '#d9822b', desc: 'Hackathon projects: Pullback and a mobile app.' },
    { id: 'auto', name: 'Automatisation tâche', color: '#2e9e6a', desc: 'Small repetitive tasks that now run by themselves.' },
    { id: 'admin', name: 'Administrateur d’Agent City', color: '#7a5cc2', desc: 'Inspectors who look for ways to improve the city itself.' },
  ];
  const A = [
    { id: 'orion', name: 'Orion', d: 'papiers', color: '#ff6b5a', hair: '#1a130e', skin: '#f0c8a0', st: 'working', task: 'Prepare the tax return', act: '✍️ Writing checklist_taxes.md',
      first: 'Hi! I gathered the receipts and I am listing the boxes you need to fill in.' },
    { id: 'quartz', name: 'Quartz', d: 'papiers', color: '#8a6cf0', hair: '#e8a33d', skin: '#c98b5a', st: 'done', task: 'Subscription cancellation letter', act: '✅ Finished just now',
      first: 'Your cancellation letter is ready to print and sign. Want a more formal tone?' },
    { id: 'saphir', name: 'Saphir', d: 'auto', color: '#3fbf8a', hair: '#2a4a7a', skin: '#e8b890', st: 'working', task: 'Sort invoices received by e‑mail', act: '🧪 Filing 12 invoices',
      first: 'Every Monday I file your PDF invoices in the right folder. 12 done this week!' },
    { id: 'echo', name: 'Écho', d: 'auto', color: '#f2c94c', hair: '#5a3a22', skin: '#f3d2b0', st: 'done', task: 'Automatic weekly summary', act: '✅ Finished just now',
      first: 'Your Friday summary is ready: what you did this week, in five lines.' },
    { id: 'flocon', name: 'Flocon', d: 'hack', color: '#b07ee0', hair: '#3a2b21', skin: '#8d5a3b', st: 'working', task: 'Fix search with accents', act: '🧪 Running the tests',
      first: 'Found it: “é” and “e” were not matched. Running the tests again now.' },
    { id: 'pixel', name: 'Pixel', d: 'hack', color: '#f0a868', hair: '#7a4a24', skin: '#f3d2b0', st: 'working', task: '“My tasks” screen of the mobile app', act: '💬 Delegating: explore an API',
      first: 'I sent Noisette to read an API for me while I sketch the screen.' },
    { id: 'noisette', name: 'Noisette', d: 'hack', parent: 'pixel', color: '#e05aa8', hair: '#1a130e', skin: '#a86a45', st: 'done', task: 'Explore the Screenpipe API', act: '✅ Finished just now',
      first: 'Done exploring! I left my notes for Pixel.' },
    { id: 'indigo', name: 'Indigo', d: 'admin', color: '#4a8fe0', hair: '#5a2a7a', skin: '#f0c8a0', st: 'done', task: 'Ergonomics inspection of Agent City', act: '✅ Finished just now',
      first: 'Inspection done: bubbles should stay readable at every zoom level.' },
    { id: 'vanille', name: 'Vanille', d: 'admin', color: '#5cc26a', hair: '#1a130e', skin: '#f3d2b0', st: 'waiting', task: 'Interactivity inspection of Agent City', act: '❓ Finished with a question',
      first: 'Quick question before I go on: should I start with the mini‑map, or with clicking on buildings?', quick: ['Start with the mini-map', 'Clicking on buildings first'] },
  ];
  const REPLIES = [
    n => `Got it! I'll write that in my notebook 📒`,
    n => `On it. Walking to the 🧠 Thinking House now…`,
    n => `Nice idea! I'll report back when it's done ✅`,
    n => `Noted. ${n === 'Vanille' ? 'Mini‑map it is!' : 'Back to work 🔨'}`,
  ];
  const ST = { working: 'Working', waiting: 'Waiting', done: 'Done' };
  const chats = {};   // id -> [{who, text}]
  let filter = 'all', ri = 0;

  function avatar(a, px = 3) {
    // 10 x 12 pixel character
    const g = [
      '..HHHHHH..', '.HHHHHHHH.', '.HSSSSSSH.', '.SSESSESS.', '.SSSSSSSS.', '..SSMMSS..',
      '.BBBBBBBB.', 'SBBBBBBBBS', 'SBBBBBBBBS', '..PPPPPP..', '..PP..PP..', '..KK..KK..'];
    const c = { H: a.hair, S: a.skin, E: '#1a130e', M: '#c0504a', B: a.color, P: '#3a3a52', K: '#1a130e' };
    let r = '';
    g.forEach((row, y) => [...row].forEach((ch, x) => { if (c[ch]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c[ch]}"/>`; }));
    return `<svg class="avatar" width="${10 * px}" height="${12 * px}" viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  function counters() {
    const n = s => A.filter(a => a.st === s).length;
    $1('#cc-counters').innerHTML = `<span>● ${n('working')} working</span><span class="${n('waiting') ? 'alert' : ''}">✋ ${n('waiting')} waiting for you</span><span>✅ ${n('done')} done</span>`;
  }
  function filters() {
    const n = s => s === 'all' ? A.length : A.filter(a => a.st === s).length;
    $1('#cc-filters').innerHTML = ['all', 'working', 'waiting', 'done'].map(f =>
      `<button data-f="${f}" class="${f === filter ? 'on' : ''}">${f === 'all' ? 'All' : ST[f]} · ${n(f)}</button>`).join('');
  }
  function renderList() {
    filters(); counters();
    let h = '';
    for (const d of D) {
      const ags = A.filter(a => a.d === d.id && (filter === 'all' || a.st === filter));
      if (!ags.length) continue;
      h += `<div class="cc-district"><i style="background:${d.color}"></i>${d.name}</div>`;
      for (const a of ags) h += `<button class="cc-agent${a.parent ? ' sub' : ''}" data-id="${a.id}" aria-label="Open ${a.name}">
        ${avatar(a, a.parent ? 2.6 : 3)}<span><span class="nm" style="color:${a.color}">${a.parent ? '<span class="sub-mark">↳</span>' : ''}${a.name}</span>
        <span class="tk">${a.task}</span><span class="ac">${a.act}</span></span><span class="st ${a.st}">${ST[a.st]}</span></button>`;
    }
    list.innerHTML = h || '<p class="msg sys">No agent here.</p>';
  }
  function renderDistricts() {
    $1('#cc-districts').innerHTML = D.map(d => {
      const ags = A.filter(a => a.d === d.id);
      return `<div class="cc-dcard" style="--c:${d.color}"><b>${d.name}</b><p>${d.desc} · ${ags.length} agents</p><div class="faces">${ags.map(a => avatar(a, 2.4)).join('')}</div></div>`;
    }).join('');
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function open(id) {
    const a = A.find(x => x.id === id), d = D.find(x => x.id === a.d), det = $1('#cc-detail');
    chats[id] = chats[id] || [{ who: 'agent', text: a.first }];
    det.innerHTML = `<div class="cc-dhead"><button class="cc-back" id="cc-back">← Back</button>${avatar(a, 3.4)}
      <div><div class="nm" style="color:${a.color}">${a.name}</div><div class="meta">${d.name} · <span class="st ${a.st}">${ST[a.st]}</span></div><div class="meta">${a.task}</div></div></div>
      <div class="cc-chat" id="cc-chat" aria-live="polite"></div>
      <div class="cc-quick" id="cc-quick">${(a.st === 'waiting' && a.quick ? a.quick : []).map(q => `<button>${q}</button>`).join('')}</div>
      <form class="cc-form" id="cc-form"><textarea id="cc-text" placeholder="Write to ${a.name}…" aria-label="Message to ${a.name}"></textarea><button type="submit">Send</button></form>
      <p class="cc-note">🎮 Demo: messages stay in your browser.</p>`;
    $1('#cc-list-view').hidden = true; $1('#cc-districts').hidden = true; det.hidden = false;
    drawChat(id);
    $1('#cc-back').onclick = close;
    const send = text => {
      text = text.trim(); if (!text) return;
      chats[id].push({ who: 'me', text }); $1('#cc-quick').innerHTML = '';
      drawChat(id, true);
      setTimeout(() => {
        chats[id].push({ who: 'agent', text: REPLIES[ri++ % REPLIES.length](a.name) });
        if (a.st === 'waiting') { a.st = 'working'; a.act = '🧠 Back to work'; }
        drawChat(id); renderList();
        const m = det.querySelector('.meta .st'); if (m) { m.className = 'st ' + a.st; m.textContent = ST[a.st]; }
      }, 1100);
    };
    $1('#cc-form').onsubmit = e => { e.preventDefault(); const t = $1('#cc-text'); send(t.value); t.value = ''; };
    $1('#cc-text').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $1('#cc-form').requestSubmit(); } };
    $$('#cc-quick button').forEach(b => b.onclick = () => send(b.textContent));
    if (matchMedia('(hover: hover)').matches) $1('#cc-text').focus({ preventScroll: true });
  }
  function drawChat(id, typing) {
    const a = A.find(x => x.id === id), box = $1('#cc-chat');
    box.innerHTML = chats[id].map(m => m.who === 'me'
      ? `<div class="msg me"><span class="who">You</span>${esc(m.text)}</div>`
      : `<div class="msg agent"><span class="who" style="color:${a.color};filter:brightness(.7)">${a.name}</span>${esc(m.text)}</div>`).join('')
      + (typing ? '<div class="msg agent typing"><span></span><span></span><span></span></div>' : '');
    box.scrollTop = box.scrollHeight;
  }
  function close() { $1('#cc-detail').hidden = true; showTab(tab); }
  let tab = 'agents';
  function showTab(t) {
    tab = t;
    $$('.cc-tabs button').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
    $1('#cc-detail').hidden = true;
    $1('#cc-list-view').hidden = t !== 'agents'; $1('#cc-districts').hidden = t !== 'districts';
  }
  $$('.cc-tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
  $1('#cc-filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filter = b.dataset.f; renderList(); } });
  list.addEventListener('click', e => { const b = e.target.closest('.cc-agent'); if (b) open(b.dataset.id); });
  $1('#cc-districts').addEventListener('click', () => {});
  renderList(); renderDistricts();
})();

/* ============ Pullback: features synced with the demo video ============ */
(function pullbackVideo() {
  const v = document.getElementById('pb-video'); if (!v) return;
  const btns = [...document.querySelectorAll('#pb-features button')];
  const play = document.getElementById('pb-play');
  const seg = btns.map(b => [+b.dataset.t, +b.dataset.end]);
  let cur = -1;
  function sync() {
    const t = v.currentTime;
    let i = seg.findIndex(([a, e]) => t >= a && t < e); if (i < 0) i = seg.length - 1;
    if (i !== cur) { cur = i; btns.forEach((b, k) => b.classList.toggle('on', k === i)); }
    const [a, e] = seg[i]; btns[i].style.setProperty('--p', Math.min(1, (t - a) / (e - a)));
    if (!v.paused) requestAnimationFrame(sync);
  }
  v.addEventListener('play', () => { requestAnimationFrame(sync); play.textContent = '❚❚'; play.setAttribute('aria-label', 'Pause the demo'); });
  v.addEventListener('pause', () => { play.textContent = '▶'; play.setAttribute('aria-label', 'Play the demo'); });
  v.addEventListener('seeked', sync);
  btns.forEach(b => b.addEventListener('click', () => { v.currentTime = +b.dataset.t + 0.05; if (v.paused) v.play().catch(() => {}); sync(); }));
  play.addEventListener('click', () => v.paused ? v.play().catch(() => {}) : v.pause());
  btns[0].classList.add('on'); cur = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !reducedMotion) v.play().catch(() => {});
    else v.pause();
  }, { threshold: .4 }).observe(v);
})();

/* ============ Hero v2: parallax city, tilt cards, agent bubbles ============ */
(function hero2() {
  const hero = document.querySelector('.hero2'); if (!hero) return;
  const bg = document.getElementById('hero-bg');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // parallax background
  if (fine && !reducedMotion) hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    bg.style.setProperty('--px', (-dx * 28).toFixed(1) + 'px'); bg.style.setProperty('--py', (-dy * 20).toFixed(1) + 'px');
  });
  // tilt + spotlight cards
  document.querySelectorAll('.hcard').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      if (fine && !reducedMotion) { c.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg'); c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg'); }
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
  // floating agent bubbles
  const box = document.getElementById('bubbles');
  const LINES = ['🧠 thinking…', '✅ tests passed', '📚 learning 日本語', '✍️ writing report.md', '🎉 3rd prize!', '🔭 reading the docs',
    '🤖 agent step 3/5', '☕ coffee break', '💬 asking Zhou Qi', '📊 plotting results', '🧪 running the build', '🌸 こんにちは', '🐼 你好!', '🥐 bonjour !'];
  const COLS = ['#ff6b5a', '#8a6cf0', '#3fbf8a', '#f2c94c', '#4a8fe0', '#e05aa8', '#f0a868'];
  const face = c => `<svg width="16" height="19" viewBox="0 0 10 12" shape-rendering="crispEdges"><rect x="2" y="0" width="6" height="2" fill="#1a130e"/><rect x="2" y="2" width="6" height="4" fill="#f3d2b0"/><rect x="3" y="3" width="1" height="1" fill="#1a130e"/><rect x="6" y="3" width="1" height="1" fill="#1a130e"/><rect x="1" y="6" width="8" height="4" fill="${c}"/><rect x="2" y="10" width="2" height="2" fill="#3a3a52"/><rect x="6" y="10" width="2" height="2" fill="#3a3a52"/></svg>`;
  let k = 0, live = 0, visible = true, timer;
  function spawn() {
    if (!visible || document.hidden || live >= (innerWidth < 700 ? 3 : 7)) return;
    const b = document.createElement('div'); b.className = 'bubble';
    b.innerHTML = face(COLS[k % COLS.length]) + LINES[k % LINES.length]; k++;
    const left = Math.random() < .5 ? 2 + Math.random() * 22 : 70 + Math.random() * 24;   // keep mostly to the sides
    b.style.left = Math.min(left, innerWidth < 700 ? 60 : 88) + '%'; b.style.top = (10 + Math.random() * 78) + '%';
    b.style.setProperty('--dur', (6 + Math.random() * 3).toFixed(1) + 's');
    box.appendChild(b); live++;
    b.addEventListener('animationend', () => { b.remove(); live--; });
  }
  if (!reducedMotion) {
    for (let i = 0; i < 3; i++) setTimeout(spawn, i * 400);
    timer = setInterval(spawn, 1300);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  }
})();
