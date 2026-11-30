/* Contact: the services hang from the beam as tags, beside a letter.
   Picking a tag sends its name into the letter. Same cords, same physics as
   the rest of the site. */
(function () {
  const $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const section = $('#contact'), hangs = $('#hangs'), strings = $('#strings'), letter = $('#letter'), list = $('#letter-list'), empty = $('#letter-empty');

  const ICONS = ['campaign', 'ads', 'content', 'website', 'care', 'advice'].map(n => TP.icons[n]);
  const CHECK = 'M5 12.5l4.5 4.5L19 7.5';

  /* ---------- build ---------- */
  const tags = TP.services.map((name, i) => {
    const el = make('div', 'string'), label = make('label', 'pick'), box = make('input');
    box.type = 'checkbox'; box.value = name; box.id = 'pick-' + i;
    const ico = make('span', 'pick__ico');
    ico.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i" d="${ICONS[i] || ICONS[5]}"/><path class="c" d="${CHECK}"/></svg>`;
    label.append(box, ico, make('span', 'pick__name', name));
    el.append(label); strings.append(el);
    const t = { el, label, box, name, i, a: 0, v: 0, y: 0, vy: 0, k: 26 + (i * 5 % 9), c: 1.9 + (i % 3) * 0.25 };
    box.addEventListener('change', () => toggle(t));
    return t;
  });
  const sheet = { el: letter, a: 0, v: 0, y: 0, vy: 0, k: 30, c: 2.6, group: -1 };
  const all = [...tags, sheet];

  /* ---------- layout: six cords side by side, or two strung cords on a phone ---------- */
  function layout() {
    const C = strings.clientWidth, wide = C >= 600, cols = wide ? 6 : 2;
    const w = wide ? Math.min(172, C / 6 * 1.42) : Math.min(190, C / 2 - 10);
    const drops = wide ? [52, 246, 92, 290, 40, 232] : [44, 64, 196, 216, 348, 368];
    tags.forEach((t, i) => {
      const col = i % cols;
      t.group = col;
      // the outer tags stay inside the column
      const x = cols === 6 ? w / 2 + col * (C - w) / 5 : (col + 0.5) * C / 2;
      t.el.style.left = x + 'px'; t.el.style.setProperty('--w', w + 'px'); t.el.style.setProperty('--drop', drops[i] + 'px');
      t.el.style.zIndex = 10 - i;
    });
    strings.style.height = Math.max(...tags.map((t, i) => drops[i] + t.label.offsetHeight)) + 24 + 'px';
  }
  new ResizeObserver(layout).observe(strings);
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  /* ---------- picking ---------- */
  function toggle(t) {
    t.el.classList.toggle('is-on', t.box.checked);
    if (!calm.matches) t.v += (t.i % 2 ? -1 : 1) * 0.9;
    if (t.box.checked) {
      const li = make('li'); li.append(make('span', '', t.name)); li.dataset.i = t.i;
      const after = $$('li:not(.is-out)', list).find(x => +x.dataset.i > t.i);
      list.insertBefore(li, after || null);
      t.li = li;
      if (calm.matches) li.classList.add('is-in'); else fly(t, li);
    } else if (t.li) {
      const li = t.li; t.li = null;
      if (t.ghost) { t.ghost.remove(); t.ghost = null; }
      li.classList.remove('is-in'); li.classList.add('is-out');
      setTimeout(() => li.remove(), calm.matches ? 0 : 320);
    }
    empty.hidden = tags.some(x => x.box.checked);
  }
  // the name leaves the tag and lands on its line in the letter
  function fly(t, li) {
    const from = t.label.querySelector('.pick__name').getBoundingClientRect(), host = hangs.getBoundingClientRect();
    requestAnimationFrame(() => {
      if (t.li !== li) return;
      li.classList.add('is-in');
      const to = li.getBoundingClientRect();
      const g = make('span', 'ghost', t.name);
      hangs.append(g); t.ghost = g;
      const sx = from.left - host.left, sy = from.top - host.top, ex = to.left - host.left + 24, ey = to.top - host.top;
      const anim = g.animate([
        { transform: `translate(${sx}px,${sy}px)`, opacity: 0.2 },
        { transform: `translate(${sx + (ex - sx) * 0.45}px,${Math.min(sy, ey) + Math.abs(ey - sy) * 0.22 - 18}px)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${ex}px,${ey}px)`, opacity: 1 }
      ], { duration: 620, easing: 'cubic-bezier(.45,.05,.25,1)' });
      li.classList.add('is-waiting');
      anim.onfinish = () => { g.remove(); if (t.ghost === g) t.ghost = null; li.classList.remove('is-waiting'); sheet.v += 0.11; };
    });
  }

  /* ---------- motion ---------- */
  let visible = false, lowered = calm.matches, last = 0, px = null;
  if (!calm.matches) {
    section.classList.add('is-waiting');
    tags.forEach(t => { t.y = -760; t.vy = 0; t.wait = 0.12 + t.i * 0.1; });
    sheet.y = -900; sheet.wait = 0.3;
    all.forEach(place);
  }
  function place(t) {
    // at rest the transform goes away, so text stays crisp
    t.el.style.transform = Math.abs(t.a) < 0.0004 && Math.abs(t.y) < 0.2 ? '' : `translateY(${t.y.toFixed(2)}px) rotate(${t.a.toFixed(5)}rad)`;
  }
  function loop(now) {
    if (!visible) return;
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now;
    all.forEach(t => {
      if (lowered && t.y !== 0) {
        if (t.wait > 0) t.wait -= dt;
        else {
          t.vy += (-34 * t.y - 8.6 * t.vy) * dt; t.y += t.vy * dt;
          if (!t.let && t.y > -60) { t.let = true; t.v += t === sheet ? 0.05 : (t.group % 2 ? -0.75 : 0.75); }
          if (Math.abs(t.y) < 0.2 && Math.abs(t.vy) < 1) { t.y = 0; t.vy = 0; }
        }
      }
    });
    // tags that share a cord swing as one
    const lead = {};
    tags.forEach(t => { const g = lead[t.group]; if (g) { g.v += t.v; t.v = 0; } else lead[t.group] = t; });
    all.forEach(t => {
      if (t !== sheet && lead[t.group] !== t) return;
      t.v += (-t.k * t.a - t.c * t.v) * dt; t.a = clamp(t.a + t.v * dt, t === sheet ? -0.02 : -0.16, t === sheet ? 0.02 : 0.16);
    });
    tags.forEach(t => { t.a = lead[t.group].a; });
    all.forEach(place);
    requestAnimationFrame(loop);
  }
  // brushing past the tags sets them swinging
  strings.addEventListener('pointermove', e => {
    if (calm.matches || e.pointerType !== 'mouse') return;
    const dx = px === null ? 0 : e.clientX - px; px = e.clientX;
    if (!dx) return;
    tags.forEach(t => {
      const r = t.label.getBoundingClientRect();
      if (e.clientX > r.left - 14 && e.clientX < r.right + 14 && e.clientY > r.top - 14 && e.clientY < r.bottom + 14) t.v = clamp(t.v + clamp(dx, -24, 24) * 0.006, -0.9, 0.9);
    });
  });
  strings.addEventListener('pointerleave', () => { px = null; });

  if (!calm.matches) {
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(hangs);
    const enter = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target === hangs) lowered = true; else section.classList.remove('is-waiting');
      enter.unobserve(e.target);
    }), { rootMargin: '0px 0px -22% 0px' });
    enter.observe(hangs); enter.observe($('#contact-h'));
  }

  /* ---------- address and sending ---------- */
  const mail = $('#mail'), [u, d] = TP.email.split('@');
  mail.href = 'mailto:' + TP.email; mail.textContent = ''; mail.append(u + '@', make('wbr'), d);
  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(TP.email); }
    catch (e) { const s = getSelection(), r = document.createRange(); r.selectNodeContents(mail); s.removeAllRanges(); s.addRange(r); try { ok = document.execCommand('copy'); } catch (x) { ok = false; } }
    copy.textContent = ok ? 'Copied' : 'Press Ctrl+C';
    setTimeout(() => copy.textContent = 'Copy', 2000);
  });
  letter.addEventListener('submit', e => {
    e.preventDefault();
    const picks = tags.filter(t => t.box.checked).map(t => t.name), n = $('#letter-note').value.trim();
    const body = 'Hello,\n\n' + (picks.length ? 'I would like to talk about:\n' + picks.map(x => '- ' + x).join('\n') + '\n\n' : '') + (n ? n + '\n\n' : '') + 'Thank you,\n';
    if (!calm.matches) sheet.v += 0.14;
    location.href = `mailto:${TP.email}?subject=${encodeURIComponent('New project' + (picks.length ? ': ' + picks.join(', ') : ''))}&body=${encodeURIComponent(body)}`;
  });
  Object.entries(TP.social).forEach(([k, v]) => { if (!v) return; const a = make('a', '', k + ' ↗'); a.href = v; a.target = '_blank'; a.rel = 'noopener'; $('#social').append(a); });
})();
