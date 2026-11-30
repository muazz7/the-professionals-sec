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

  // five small objects, one per step, drawn in a 100 x 100 ball and lit from the top left
  const ART = [
    // script: a typed page with a turned corner, and the pencil that marks it up
    `<ellipse cx="51" cy="80" rx="25" ry="4.5" fill="url(#cShade)"/>
     <g transform="rotate(-7 48 50)">
       <path d="M30 22h27l12 12v40a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4z" fill="url(#cNavy)"/>
       <path d="M57 22l12 12h-9a3 3 0 0 1-3-3z" fill="url(#cSteel)"/>
       <rect x="33" y="30" width="16" height="5" rx="2.5" fill="#5fd0c8"/>
       <path d="M34 43h28M34 50.5h21M39 58h17M39 65h11" stroke="#eef2f6" stroke-width="3.2" stroke-linecap="round"/>
     </g>
     <g transform="rotate(38 66 60)">
       <path d="M62 37a4 4 0 0 1 8 0v4h-8z" fill="#f0a9a0"/><rect x="62" y="40" width="8" height="4.2" fill="url(#cSteel)"/>
       <path d="M62 44h3v28h-3z" fill="#7fe0d9"/><path d="M65 44h2.5v28H65z" fill="#38B2AC"/><path d="M67.5 44H70v28h-2.5z" fill="#1f7d79"/>
       <path d="M62 72h8l-4 9.5z" fill="#f2dfc2"/><path d="M64.5 78l1.5 3.5 1.5-3.5z" fill="#111C2E"/>
     </g>`,
    // shoot: a camera with a glass lens
    `<ellipse cx="50" cy="77" rx="29" ry="4.5" fill="url(#cShade)"/>
     <path d="M36 32l4-6.4a3.5 3.5 0 0 1 3-1.6h14a3.5 3.5 0 0 1 3 1.6l4 6.4z" fill="url(#cSteel)"/>
     <rect x="26" y="27" width="9" height="6" rx="2" fill="#38B2AC"/>
     <rect x="20" y="31" width="60" height="44" rx="8" fill="url(#cNavy)"/>
     <rect x="20.7" y="31.7" width="58.6" height="42.6" rx="7.3" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.4"/>
     <circle cx="72.5" cy="38.5" r="2.8" fill="#ff6b5e"/>
     <circle cx="50" cy="54" r="18.5" fill="url(#cRing)"/><circle cx="50" cy="54" r="15" fill="#0a1220"/>
     <circle cx="50" cy="54" r="12.6" fill="url(#cGlass)"/><circle cx="50" cy="54" r="5.2" fill="#071a22" opacity=".7"/>
     <path d="M41.3 51a9.5 9.5 0 0 1 7-6.6" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".92"/>
     <circle cx="55.8" cy="59.2" r="2" fill="#fff" opacity=".65"/>`,
    // production and post: an editing screen, picture above and timeline below
    `<ellipse cx="50" cy="81" rx="23" ry="4" fill="url(#cShade)"/>
     <path d="M44 68h12l2.5 9h-17z" fill="url(#cSteel)"/><rect x="36" y="76" width="28" height="4.2" rx="2.1" fill="url(#cNavy)"/>
     <rect x="17" y="22" width="66" height="48" rx="6" fill="url(#cNavy)"/>
     <rect x="17.7" y="22.7" width="64.6" height="46.6" rx="5.3" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.4"/>
     <rect x="21.5" y="26.5" width="57" height="22.5" rx="2.5" fill="url(#cSky)"/>
     <circle cx="67" cy="34" r="4" fill="#fff6dc"/>
     <path d="M21.5 46l13.5-11 9 8 8-6 12 9.5V49H24a2.5 2.5 0 0 1-2.5-2.5z" fill="#14505a"/><path d="M45 49l14-12 14 12z" fill="#0e3a47"/>
     <rect x="21.5" y="52.5" width="22" height="5.8" rx="1.8" fill="#5fd0c8"/><rect x="45" y="52.5" width="14" height="5.8" rx="1.8" fill="#F8F7F4"/><rect x="60.5" y="52.5" width="18" height="5.8" rx="1.8" fill="#38B2AC"/>
     <rect x="21.5" y="60.2" width="32" height="5.8" rx="1.8" fill="#8094AB"/><rect x="55" y="60.2" width="17" height="5.8" rx="1.8" fill="#f0b98a"/>
     <path d="M49 51v16.5" stroke="#ff6b5e" stroke-width="2"/><path d="M45.6 49.8h6.8L49 54z" fill="#ff6b5e"/>`,
    // publish: a folded paper plane on its way
    `<ellipse cx="47" cy="80" rx="21" ry="4" fill="url(#cShade)"/>
     <path d="M17 73c7 1.5 13-1 17-7" fill="none" stroke="#8094AB" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 6.4"/>
     <path d="M85 20L14 46l24 9z" fill="url(#cWingA)"/>
     <path d="M85 20L38 55l3 21z" fill="#17434d"/>
     <path d="M85 20L41 76l10-15z" fill="#0f2c3a"/>
     <path d="M85 20L47 58.5 70 68z" fill="url(#cWingB)"/>
     <path d="M85 20L38 55" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>`,
    // run and optimise: rising columns and the line that climbs them
    `<ellipse cx="50" cy="79" rx="31" ry="4" fill="url(#cShade)"/>
     <path d="M21 61h12v17H21z" fill="url(#cBarS)"/><path d="M33 61l4-3v17l-4 3z" fill="#4c5f78"/><path d="M21 61l4-3h12l-4 3z" fill="#c3cfdc"/>
     <path d="M42 51h12v27H42z" fill="url(#cBarT)"/><path d="M54 51l4-3v27l-4 3z" fill="#1c6f6c"/><path d="M42 51l4-3h12l-4 3z" fill="#8fe0da"/>
     <path d="M63 39h12v39H63z" fill="url(#cNavy)"/><path d="M75 39l4-3v39l-4 3z" fill="#070d18"/><path d="M63 39l4-3h12l-4 3z" fill="#4a6285"/>
     <path d="M18 49c13-2 24-9 33-18 4-4 8-6.2 14-7.6" fill="none" stroke="#fff" stroke-width="7.6" stroke-linecap="round" opacity=".8"/>
     <path d="M18 49c13-2 24-9 33-18 4-4 8-6.2 14-7.6" fill="none" stroke="#ff6b5e" stroke-width="4.2" stroke-linecap="round"/>
     <path d="M61.5 15.5L77 20.5 66.5 31.5z" fill="#ff6b5e" stroke="#fff" stroke-opacity=".8" stroke-width="1.4" stroke-linejoin="round"/>`
  ];
  const DEFS = `<svg class="cradle__defs" width="0" height="0" aria-hidden="true"><defs>
    <radialGradient id="cBall" cx=".35" cy=".27" r=".82"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#F8F7F4"/><stop offset=".78" stop-color="#d5dce4"/><stop offset="1" stop-color="#8f9fb3"/></radialGradient>
    <radialGradient id="cGlow" cx=".35" cy=".27" r=".82"><stop offset="0" stop-color="#effbfa"/><stop offset=".5" stop-color="#9ee0db"/><stop offset="1" stop-color="#2a918c"/></radialGradient>
    <radialGradient id="cSpec"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="cShade"><stop offset="0" stop-color="#0b1424" stop-opacity=".34"/><stop offset="1" stop-color="#0b1424" stop-opacity="0"/></radialGradient>
    <linearGradient id="cRim" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#dff6f4" stop-opacity=".75"/></linearGradient>
    <linearGradient id="cNavy" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#3f5983"/><stop offset=".5" stop-color="#1e304e"/><stop offset="1" stop-color="#0e1829"/></linearGradient>
    <linearGradient id="cSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d4df"/><stop offset="1" stop-color="#7388a1"/></linearGradient>
    <linearGradient id="cRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f7"/><stop offset=".5" stop-color="#8094AB"/><stop offset="1" stop-color="#3f526b"/></linearGradient>
    <radialGradient id="cGlass" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#b9f3ee"/><stop offset=".38" stop-color="#38B2AC"/><stop offset=".75" stop-color="#14596a"/><stop offset="1" stop-color="#0a2233"/></radialGradient>
    <linearGradient id="cSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9c9b"/><stop offset="1" stop-color="#f3d9b4"/></linearGradient>
    <linearGradient id="cWingA" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#2c9a95"/><stop offset="1" stop-color="#86e0d9"/></linearGradient>
    <linearGradient id="cWingB" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1c6f6c"/><stop offset="1" stop-color="#49c4bd"/></linearGradient>
    <linearGradient id="cBarS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a3b3c6"/><stop offset="1" stop-color="#6b809b"/></linearGradient>
    <linearGradient id="cBarT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#57cbc4"/><stop offset="1" stop-color="#2a918c"/></linearGradient>
  </defs></svg>`;

  let W, H, r, L, top, lift = 0.5;
  const px = [], heat = new Float64Array(N), shown = new Float64Array(N);
  // the five swings, always in left-to-right order. th = angle, w = speed, go = part of the moving group
  let b5 = Array.from({ length: N }, () => ({ th: 0, w: 0, go: false }));
  let held = -1, aim = 0, heldW = 0, grabOff = 0, lead = null;
  let auto = false, autoT = 0, ready = false, hits = 0, rest = 0, visible = false, last = 0;

  /* ---------- drawing ---------- */
  box.innerHTML = DEFS + '<div class="beam"></div>';
  const beam = box.querySelector('.beam');
  const view = ART.map((art, i) => {
    const el = document.createElement('div');
    el.className = 'hang';
    el.innerHTML = `<div class="wire"></div><div class="ball">
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="url(#cBall)"/></svg>
      <svg class="glow" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="url(#cGlow)"/></svg>
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48.6" fill="none" stroke="url(#cRim)" stroke-width="2.4"/><ellipse cx="32" cy="16" rx="18" ry="8" transform="rotate(-30 32 16)" fill="url(#cSpec)"/>${art}</svg></div>`;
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
      v.glow.style.opacity = (h * 0.9).toFixed(3);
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
