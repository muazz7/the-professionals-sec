/* Newton's cradle: five equal weights, five steps of a campaign.

   How it stays exact: when equal weights collide they simply trade speeds,
   which is the same as passing through one another. So five free swings are
   worked out, and each ball takes the next one in left-to-right order. Lift
   one and one leaves the far side, lift two and two leave, three and three.

   When it comes into view one ball is let go. Every hit takes some of the
   swing away, and the fifth one brings it to rest. Any ball can be taken.

   Each cord with its ball is one layer that only ever rotates, so the browser
   moves it without repainting. */
(function () {
  const box = document.getElementById('cradle');
  const steps = [...document.querySelectorAll('#steps li')].map(li => { const i = document.createElement('i'); li.prepend(i); return i; });   // the light above each step
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const N = 5;
  const W0 = 3.5;                // swing speed: about 1.8 s there and back
  // how high the swing still is after each hit, as a share of the first; the last hit leaves only a nudge
  const AFTER_HIT = [1, 0.81, 0.62, 0.43, 0.25, 0.07];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // rendered 3D objects, one per step; each has a lit twin (-lit) that fades in on a hit
  const ART = ['script', 'shoot', 'post', 'publish', 'ads'];

  let W, H, r, L, top, lift = 0.5;
  const px = [], heat = new Float64Array(N), shown = new Float64Array(N);
  // the five swings, always in left-to-right order. th = angle, w = speed, go = part of the moving group
  let b5 = Array.from({ length: N }, () => ({ th: 0, w: 0, go: false }));
  let held = -1, aim = 0, heldW = 0, grabOff = 0, lead = null;
  let auto = false, autoT = 0, ready = false, hits = 0, rest = 0, visible = false, last = 0;

  /* ---------- drawing ---------- */
  box.innerHTML = '<div class="beam"></div>';
  const beam = box.querySelector('.beam');
  const view = ART.map((name, i) => {
    const el = document.createElement('div');
    el.className = 'hang';
    const img = (file, cls) => `<img class="${cls}" src="assets/process/${file}.webp" alt="" width="440" height="440" loading="lazy" decoding="async" draggable="false">`;
    el.innerHTML = `<div class="wire"></div><div class="ball">${img(name, 'face')}${img(name + '-lit', 'glow')}</div>`;
    box.appendChild(el);
    const ball = el.querySelector('.ball');
    ball.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); ball.setPointerCapture(e.pointerId); take(i, e); });
    ball.addEventListener('pointermove', e => { if (held === i && !auto) aim = clamp(pointer(e, i) + grabOff, -lift, lift); });
    const up = () => { if (held === i && !auto) release(); };
    ball.addEventListener('pointerup', up); ball.addEventListener('pointercancel', up);
    ball.addEventListener('touchstart', e => e.preventDefault(), { passive: false });   // pulling a ball never scrolls the page
    return { el, ball, wire: el.querySelector('.wire'), glow: el.querySelector('.glow'), h: -1 };
  });

  function layout() {
    W = box.clientWidth; H = box.clientHeight;
    r = W < 600 ? Math.min(W * 0.066, H * 0.12) : Math.min(W * 0.072, H * 0.16, 64);
    top = 10; L = H - top - r - 14;
    for (let i = 0; i < N; i++) px[i] = W / 2 + (i - 2) * r * 2;
    // the outer ball stays on screen at the top of its swing
    const room = px[0] - r + (W < 600 ? 14 : -12);
    lift = Math.min(0.64, Math.asin(clamp(room / L, 0.1, 0.95)));
    beam.style.left = px[0] - r * 1.6 + 'px'; beam.style.width = r * 11.2 + 'px'; beam.style.top = top - 4 + 'px';
    view.forEach((v, i) => {
      v.el.style.left = px[i] + 'px'; v.el.style.top = top + 'px';
      v.wire.style.height = L - r * 0.96 + 'px';
      const c = v.ball.style; c.width = c.height = r * 2 + 'px'; c.left = -r + 'px'; c.top = L - r + 'px';
    });
    draw();
  }
  function draw() {
    for (let i = 0; i < N; i++) {
      const v = view[i];
      v.el.style.transform = `rotate(${(-b5[i].th).toFixed(5)}rad)`;
      const h = shown[i] < 0.004 ? 0 : Math.min(1, shown[i]);
      if (h === v.h) continue;
      v.h = h;
      v.glow.style.opacity = Math.min(1, h * 1.15).toFixed(3);
      steps[i].style.opacity = h.toFixed(3);
    }
  }

  /* ---------- holding ---------- */
  function pointer(e, i) {
    const b = box.getBoundingClientRect();
    return Math.atan2(e.clientX - b.left - px[i], Math.max(L * 0.35, e.clientY - b.top - top));
  }
  function take(i, e) {
    auto = false; ready = false; held = i; heldW = 0; rest = 0;
    grabOff = b5[i].th - pointer(e, i); aim = b5[i].th;
    box.classList.add('is-held');
  }
  function release() {
    // the held ball and every ball it is holding up leave as one group
    const h = b5[held], side = h.th < 0 ? -1 : 1;
    h.w = clamp(heldW, -2.2, 2.2);
    // nobody is thrown higher than the frame allows
    const most = Math.sqrt(Math.max(0, lift * lift - h.th * h.th)) * W0;
    h.w = clamp(h.w, -most, most);
    b5.forEach((b, j) => { b.go = j === held || (side < 0 ? j < held : j > held); });
    lead = h; hits = 0; held = -1; auto = false; rest = 0;
    box.classList.remove('is-held');
  }

  /* ---------- physics ---------- */
  function swing(b, dt, loss) {
    const c = Math.cos(W0 * dt), s = Math.sin(W0 * dt), k = Math.exp(-loss * dt);
    const t = (b.th * c + b.w / W0 * s) * k, w = (b.w * c - b.th * W0 * s) * k;
    b.th = t; b.w = w;
  }
  function step(dt) {
    if (held >= 0) {
      const h = b5[held], was = h.th;
      if (auto) { autoT = Math.min(1, autoT + dt / 1.25); h.th = aim * (0.5 - 0.5 * Math.cos(Math.PI * autoT)); }   // an even lift, gentle at both ends
      else h.th += (aim - h.th) * (1 - Math.exp(-dt * 20));
      h.w = (h.th - was) / dt; heldW += (h.w - heldW) * Math.min(1, dt * 40);
      // the others settle quickly, and are carried along by the one in the hand
      const left = b5.slice(0, held), right = b5.slice(held + 1);
      left.concat(right).forEach(b => swing(b, dt, 7));
      left.forEach(b => { if (b.th >= h.th) { b.th = h.th; b.w = Math.min(b.w, h.w); } });
      right.forEach(b => { if (b.th <= h.th) { b.th = h.th; b.w = Math.max(b.w, h.w); } });
      left.sort((a, b) => a.th - b.th); right.sort((a, b) => a.th - b.th);
      b5 = [...left, h, ...right];
      return;
    }
    const before = b5.map(b => b.w), was = lead ? lead.th : 0, done = hits >= AFTER_HIT.length - 1;
    const loss = done ? 2.8 : 0;
    b5.forEach(b => swing(b, dt, b.go || b === lead ? loss : loss + 7));      // strays come to rest
    if (lead) { const k = 1 - Math.exp(-dt * 6); b5.forEach(b => { if (b.go && b !== lead) { b.th += (lead.th - b.th) * k; b.w += (lead.w - b.w) * k; } }); }
    // a hit happens as the group passes the middle: it carries on a little lower and slower
    if (lead && !done && was * lead.th < 0) {
      const k = AFTER_HIT[hits + 1] / AFTER_HIT[hits]; hits++;
      b5.forEach(b => { if (b.go) { b.th *= k; b.w *= k; } });
    }
    b5.sort((a, b) => a.th - b.th || a.w - b.w);                              // collisions: speeds change hands
    // light the balls that took part in a hit, and the ones it travelled through
    let lo = N, hi = -1, hard = 0;
    for (let i = 0; i < N; i++) { const d = Math.abs(b5[i].w - before[i]); if (d > 0.25) { lo = Math.min(lo, i); hi = Math.max(hi, i); hard = Math.max(hard, d); } }
    if (hi > lo) for (let i = lo; i <= hi; i++) heat[i] = Math.max(heat[i], Math.min(1, hard * 0.6));
  }
  function energy() { let e = 0; for (const b of b5) e = Math.max(e, Math.hypot(b.th, b.w / W0)); return e; }

  function loop(t) {
    if (!visible) return;
    const dt = clamp((t - last) / 1000, 0.001, 0.04); last = t;
    const n = Math.ceil(dt / 0.004);
    for (let k = 0; k < n; k++) step(dt / n);
    for (let i = 0; i < N; i++) {
      heat[i] *= Math.exp(-dt * 2.8);
      // while a ball is held, show how many are coming with it
      if (held >= 0 && !auto && Math.abs(b5[i].th) > 0.03 && Math.abs(b5[i].th - b5[held].th) < 0.01) heat[i] = Math.max(heat[i], 0.6);
      shown[i] += (heat[i] - shown[i]) * (1 - Math.exp(-dt * 16));            // the light swells and fades instead of flashing
    }
    if (!calm.matches) {
      if (held < 0) {
        // once, when it comes into view: one ball is lifted and let go
        rest = energy() < 0.0025 ? rest + dt : 0;
        if (ready && rest > 0.35) { ready = false; b5.forEach(b => { b.th = 0; b.w = 0; b.go = false; }); auto = true; autoT = 0; held = 0; aim = -lift; heldW = 0; rest = 0; }
      } else if (auto && autoT >= 1) { heldW = 0; release(); }
    }
    draw();
    requestAnimationFrame(loop);
  }

  new ResizeObserver(layout).observe(box);
  layout();
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { ready = held < 0 && energy() < 0.0025; last = performance.now(); requestAnimationFrame(loop); } }, { rootMargin: '-8% 0px' }).observe(box);
})();
