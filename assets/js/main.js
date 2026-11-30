(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- hero ---------- */
  const heroEl = $('#top'), qEl = $('[data-q]'), aHead = $('[data-a-head]'), aSub = $('[data-a-sub]'), needsEl = $('#needs'), still = $('.still');
  let need = 0, reply = 0, keep = false, fade = 0;
  const pills = TP.needs.map((n, i) => {
    const b = make('button'); b.type = 'button'; b.setAttribute('aria-label', n.label);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TP.icons[n.icon]}"/></svg>`;
    const lab = make('span', 'lab'); lab.append(make('span', '', n.label)); b.append(lab);
    b.addEventListener('click', () => choose(i));
    needsEl.appendChild(b); return b;
  });
  function mark(i) { pills.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); }
  function setQ(i) { need = i; qEl.textContent = TP.needs[i].q; heroEl.dataset.tone = TP.needs[i].tone; }
  function setA() { reply = need; aHead.textContent = TP.needs[need].a; aSub.textContent = TP.needs[need].sub; }
  // A button never touches the swing: the words and the ground cross-fade
  // while the pendulum carries on at its own pace.
  function choose(i) {
    setPaused(false);
    if (calm.matches) { setQ(i); setA(); mark(i); hero.showQuestion(); return; }
    keep = true;                                   // hold this one until it has been seen in full
    if (i === need && !fade) return;
    clearTimeout(fade); need = i; mark(i);
    heroEl.classList.add('is-swapping');
    fade = setTimeout(() => { setQ(i); setA(); heroEl.classList.remove('is-swapping'); fade = 0; }, 240);
  }
  const hero = new Pendulum.Swing(heroEl, {
    onEnd(side) {
      if (fade) return;
      if (side === 1) { if (!keep) setQ((need + 1) % TP.needs.length); }   // question is covered: swap it
      else { setA(); keep = false; }                                       // reply is covered: match it
    },
    onSide(side) { if (!fade) mark(side < 0 ? need : reply); }              // the lit button follows the words in view
  });
  setQ(0); setA(); mark(0);
  function setPaused(v) { hero.paused = v; still.setAttribute('aria-pressed', v); still.setAttribute('aria-label', v ? 'Play the pendulum' : 'Pause the pendulum'); }
  still.addEventListener('click', () => setPaused(!hero.paused));

  /* ---------- one loop; the pendulum rests while it is off screen ---------- */
  let then = performance.now();
  Bob.attach(heroEl);
  function frame(t) {
    const dt = Math.min(0.04, (t - then) / 1000); then = t;
    if (heroEl.getBoundingClientRect().bottom > 4) hero.frame(dt);
    page();
    requestAnimationFrame(frame);
  }

  /* ---------- page: header capsule, text fill ---------- */
  const header = $('#header');
  const fill = $('[data-fill]');
  const words = fill.textContent.trim().split(' ').map((w, i, all) => { const s = make('span', '', w); return [s, i < all.length - 1 ? ' ' : '']; });
  fill.textContent = ''; words.forEach(([s, sp]) => fill.append(s, sp));
  let sy = -1, sh = 0;
  function page() {
    if (scrollY === sy && sh === innerHeight) return;
    sy = scrollY; sh = innerHeight;
    header.classList.toggle('is-past', heroEl.getBoundingClientRect().bottom < 60);
    const r = fill.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = calm.matches ? 1 : (innerHeight * 0.86 - r.top) / (r.height + innerHeight * 0.34);
      words.forEach(([s], i) => s.classList.toggle('on', i / words.length < p));
    }
  }

  /* ---------- work rail ---------- */
  const rail = $('#rail'), note = $('#work-note'), filters = $('#filters');
  const cards = TP.projects.map((p, i) => {
    const a = make('a', 'tag'); a.href = p.url; a.target = '_blank'; a.rel = 'noopener'; a.draggable = false;
    a.style.setProperty('--drop', [64, 128, 88, 150, 72][i % 5] + 'px');
    const shot = make('span', 'tag__shot' + (p.tall ? ' is-tall' : ''));
    const img = make('img'); img.src = `assets/work/${p.img}.webp`; img.alt = `${p.name} website`; img.loading = 'lazy'; img.width = 1280; img.height = p.tall ? 1600 : 800; img.draggable = false;
    shot.append(img);
    const meta = make('span', 'tag__meta');
    meta.append(make('strong', '', p.name), make('em', '', TP.categories[p.cat]), make('span', 'tag__text', p.text), make('span', 'tag__go', 'Visit site ↗'));
    const body = make('span', 'tag__body'); body.append(shot, meta); a.append(body);
    rail.append(a);
    return { el: a, cat: p.cat, a: 0, v: 0, k: 34 + (i * 7 % 11), c: 2.1 + (i % 3) * 0.3 };
  });
  const counts = [cards.length, ...TP.categories.map((_, c) => cards.filter(k => k.cat === c).length)];
  const fBtns = ['All', ...TP.categories].map((label, i) => {
    const b = make('button', '', label); b.type = 'button'; b.append(make('sup', '', counts[i]));
    b.addEventListener('click', () => show(i - 1)); filters.append(b); return b;
  });
  function show(c) {
    fBtns.forEach((b, i) => b.setAttribute('aria-pressed', i - 1 === c));
    let n = 0;
    cards.forEach(k => { const on = c < 0 || k.cat === c; k.el.hidden = !on; if (on) { k.v += calm.matches ? 0 : (n % 2 ? -1 : 1) * 0.5; n++; } });
    rail.scrollTo({ left: 0 });
    note.textContent = c < 0 ? 'Drag or scroll sideways. Hover a project to look through it.'
      : ['Storefronts built to sell: catalogues, ordering and brand.', 'Personal sites that make a strong first impression.', 'Experiments and hobby projects where we push the craft.'][c];
  }
  show(-1);
  // drag with a mouse; touch keeps its native scroll
  let down = null;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = { x: e.clientX, s: rail.scrollLeft, moved: 0, v: 0, lx: e.clientX }; });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - down.x; down.moved = Math.max(down.moved, Math.abs(dx));
    if (down.moved > 5) { rail.classList.add('is-drag'); rail.scrollLeft = down.s - dx; down.v = down.v * 0.6 + (down.lx - e.clientX) * 0.4; }
    down.lx = e.clientX;
  });
  let glide = 0, blockClick = false;
  addEventListener('pointerup', () => { if (!down) return; glide = calm.matches ? 0 : down.v; blockClick = down.moved > 5; down = null; rail.classList.remove('is-drag'); setTimeout(() => blockClick = false, 0); });
  addEventListener('pointercancel', () => { down = null; rail.classList.remove('is-drag'); });
  rail.addEventListener('click', e => { if (blockClick) { e.preventDefault(); e.stopPropagation(); } }, true);
  rail.addEventListener('dragstart', e => e.preventDefault());
  $$('.arrows button').forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * 0.7, behavior: calm.matches ? 'auto' : 'smooth' })));

  let railOn = false, lastS = 0, lastT = 0;
  function swayLoop(t) {
    if (!railOn) return;
    const dt = Math.min(0.033, (t - lastT) / 1000 || 0.016); lastT = t;
    if (Math.abs(glide) > 0.3) { rail.scrollLeft += glide; glide *= Math.exp(-dt * 3.2); } else glide = 0;
    const vel = (rail.scrollLeft - lastS) / dt; lastS = rail.scrollLeft;
    const push = Math.max(-3, Math.min(3, vel / 700));
    cards.forEach(k => {
      k.v += (-k.k * k.a - k.c * k.v + push * 1.5) * dt; k.a += k.v * dt;
      k.a = Math.max(-0.1, Math.min(0.1, k.a));
      k.el.style.setProperty('--sway', k.a.toFixed(4) + 'rad');
    });
    requestAnimationFrame(swayLoop);
  }
  if (!calm.matches) new IntersectionObserver(([e]) => {
    const was = railOn; railOn = e.isIntersecting;
    if (railOn && !was) { lastS = rail.scrollLeft; lastT = performance.now(); cards.forEach((k, i) => k.v += (i % 2 ? -0.55 : 0.55)); requestAnimationFrame(swayLoop); }
  }).observe(rail);

  requestAnimationFrame(frame);
})();
