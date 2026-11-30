/* Newton's cradle: five equal weights, five steps of a campaign.

   How it stays exact: when equal weights collide they simply trade speeds,
   which is the same as passing through one another. So five free swings are
   worked out, and each ball takes the next one in left-to-right order. Lift
   one and one leaves the far side, lift two and two leave, three and three.

   When it comes into view one ball is let go. Every hit takes some of the
   swing away, and the fifth one brings it to rest. Any ball can be taken. */
(function () {
  const box = document.getElementById('cradle'), svg = box.querySelector('svg');
  const steps = [...document.querySelectorAll('#steps li')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const N = 5, NS = 'http://www.w3.org/2000/svg';
  const W0 = 3.9;                // swing speed: about 1.6 s there and back
  // how high the swing still is after each hit, as a share of the first; the last hit leaves only a nudge
  const AFTER_HIT = [1, 0.8, 0.6, 0.41, 0.23, 0.04];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ICONS = [
    'M-11-13h15l8 8v18h-23zM-6-3h12M-6 4h12',                        // script
    'M-15-9h20v18h-20zM5-3l11-6v18L5 3z',                            // camera
    'M-14-9-2 3M-14 9-2-3M-2 3 14-10M-2-3 14 10',                    // cut
    'M15-13-14-1-4 4l4 10zM15-13-4 4',                               // send
    'M-14 12-4 1l7 6L14-10M14-10H4M14-10V0'                          // growth
  ];

  let W, H, r, L, top, lift = 0.5;
  const px = [], heat = new Float64Array(N);
  // the five swings, always in left-to-right order. th = angle, w = speed, go = part of the moving group
  let b5 = Array.from({ length: N }, () => ({ th: 0, w: 0, go: false }));
  let held = -1, aim = 0, heldW = 0, grabOff = 0, lead = null;
  let auto = false, ready = false, hits = 0, rest = 0, visible = false, last = 0;

  /* ---------- drawing ---------- */
  svg.innerHTML = `<defs><radialGradient id="ball" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="#F8F7F4"/><stop offset="1" stop-color="#a9b6c6"/></radialGradient></defs><path class="beam"/>`;
  const beam = svg.querySelector('.beam');
  const view = ICONS.map((d, i) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<path class="wire"/><g class="ball"><circle fill="url(#ball)"/><circle class="glow"/><path class="ico" d="${d}"/></g>`;
    svg.appendChild(g);
    const ball = g.querySelector('.ball');
    ball.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); ball.setPointerCapture(e.pointerId); take(i, e); });
    ball.addEventListener('pointermove', e => { if (held === i && !auto) aim = clamp(pointer(e, i) + grabOff, -lift, lift); });
    const up = () => { if (held === i && !auto) release(); };
    ball.addEventListener('pointerup', up); ball.addEventListener('pointercancel', up);
    ball.addEventListener('touchstart', e => e.preventDefault(), { passive: false });   // pulling a ball never scrolls the page
    return { ball, wire: g.querySelector('.wire'), cs: g.querySelectorAll('circle'), glow: g.querySelector('.glow'), ico: g.querySelector('.ico') };
  });

  function layout() {
    W = box.clientWidth; H = box.clientHeight;
    r = W < 600 ? Math.min(W * 0.062, H * 0.12) : Math.min(W * 0.072, H * 0.16, 64);
    top = 10; L = H - top - r - 14;
    for (let i = 0; i < N; i++) px[i] = W / 2 + (i - 2) * r * 2;
    // the outer ball stays on screen at the top of its swing
    const room = px[0] - r + (W < 600 ? 14 : -12);
    lift = Math.min(0.64, Math.asin(clamp(room / L, 0.1, 0.95)));
    beam.setAttribute('d', `M${px[0] - r * 1.6} ${top}H${px[4] + r * 1.6}`);
    view.forEach(v => { v.cs.forEach(c => c.setAttribute('r', r)); v.ico.setAttribute('transform', `scale(${r / 34})`); });
    draw();
  }
  function draw() {
    for (let i = 0; i < N; i++) {
      const v = view[i], t = b5[i].th, x = px[i] + L * Math.sin(t), y = top + L * Math.cos(t);
      v.wire.setAttribute('d', `M${px[i]} ${top}L${x} ${y - r * 0.9 * Math.cos(t)}`);
      v.ball.setAttribute('transform', `translate(${x} ${y}) rotate(${-t * 57.3})`);
      v.glow.style.opacity = Math.min(0.85, heat[i]);
      steps[i].style.setProperty('--heat', Math.min(1, heat[i]).toFixed(3));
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
      h.th += (aim - h.th) * (1 - Math.exp(-dt * (auto ? 4.2 : 24)));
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
    const loss = done ? 3.5 : 0;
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
    if (hi > lo) for (let i = lo; i <= hi; i++) heat[i] = Math.max(heat[i], Math.min(1, hard * 0.7));
  }
  function energy() { let e = 0; for (const b of b5) e = Math.max(e, Math.hypot(b.th, b.w / W0)); return e; }

  function loop(t) {
    if (!visible) return;
    const dt = clamp((t - last) / 1000, 0.001, 0.04); last = t;
    const n = Math.ceil(dt / 0.004);
    for (let k = 0; k < n; k++) step(dt / n);
    for (let i = 0; i < N; i++) {
      heat[i] *= Math.exp(-dt * 3.4);
      // while a ball is held, show how many are coming with it
      if (held >= 0 && !auto && Math.abs(b5[i].th) > 0.03 && Math.abs(b5[i].th - b5[held].th) < 0.01) heat[i] = Math.max(heat[i], 0.6);
    }
    if (!calm.matches) {
      if (held < 0) {
        // once, when it comes into view: one ball is lifted and let go
        rest = energy() < 0.0025 ? rest + dt : 0;
        if (ready && rest > 0.35) { ready = false; b5.forEach(b => { b.th = 0; b.w = 0; b.go = false; }); auto = true; held = 0; aim = -lift; heldW = 0; rest = 0; }
      } else if (auto && b5[0].th < -lift * 0.985) { heldW = 0; release(); }
    }
    draw();
    requestAnimationFrame(loop);
  }

  new ResizeObserver(layout).observe(box);
  layout();
  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) { ready = held < 0 && energy() < 0.0025; last = performance.now(); requestAnimationFrame(loop); } }, { rootMargin: '-8% 0px' }).observe(box);
})();
