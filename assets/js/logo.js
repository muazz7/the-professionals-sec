/* =========================================================================
   The Professionals — TP monogram
   Reconstructed from the brand board (Fig. 01 / Monogram construction):
   an ivory circle cut by one continuous "TP" channel. The channel runs in
   from the left edge (T crossbar), climbs the T-stem column, wraps the P bowl
   and exits through the bottom, leaving four ivory pieces.

   Geometry (viewBox 0 0 200 200, centre 100,100, R = 100):
     channel width 24 · inner stroke 12 · bowl centre (129,100) r 24 / 48
   One definition feeds the inline SVGs, the favicon and the 3D extrusion.
   ========================================================================= */
(function () {
  const C = 100, R = 100;
  const yOn = (x, sign) => C + sign * Math.sqrt(R * R - (x - C) * (x - C));   // circle y at x (sign +1 = bottom)
  const xOn = (y, sign) => C + sign * Math.sqrt(R * R - (y - C) * (y - C));   // circle x at y (sign -1 = left)
  const ang = (x, y) => Math.atan2(y - C, x - C);
  const PI = Math.PI;

  // key coordinates
  const T_TOP = 88, T_BOT = 112;          // T crossbar channel
  const V_L = 57, V_R = 81;                // T-stem channel column
  const P_TOP = 52, P_IN_TOP = 76;         // P top channel (outer / inner edge)
  const P_IN_BOT = 124, P_BOT = 148;       // P bottom channel
  const BX = 129, BY = 100;                // bowl centre
  const S_L = 93, S_R = 117;               // exit channel column (right of the thin T stem)

  const lT = xOn(T_TOP, -1), lB = xOn(T_BOT, -1);
  const bV = yOn(V_L, 1), bVR = yOn(V_R, 1), bS = yOn(S_L, 1), bSR = yOn(S_R, 1);

  // Arc command: ['A', cx, cy, r, a0, a1]  (y-down angles; a1 > a0 = clockwise on screen)
  const PIECES = [
    // A — the outer hook: upper-left, top, right side and lower-right
    [
      ['M', lT, T_TOP],
      ['A', C, C, R, ang(lT, T_TOP), ang(S_R, bSR)],
      ['L', S_R, P_BOT],
      ['L', BX, P_BOT],
      ['A', BX, BY, 48, PI / 2, -PI / 2],
      ['L', V_L, P_TOP],
      ['L', V_L, T_TOP],
      ['Z']
    ],
    // B — lower-left segment
    [
      ['M', lB, T_BOT],
      ['L', V_L, T_BOT],
      ['L', V_L, bV],
      ['A', C, C, R, ang(V_L, bV), ang(lB, T_BOT)],
      ['Z']
    ],
    // C — the outlined P: top stroke, bowl ring, bottom stroke and thin stem.
    //     The T crossbar channel runs into the bowl and ends in a rounded tip.
    [
      ['M', V_R, P_IN_TOP],
      ['L', BX, P_IN_TOP],
      ['A', BX, BY, 24, -PI / 2, PI / 2],
      ['L', S_L, P_IN_BOT],
      ['L', S_L, bS],
      ['A', C, C, R, ang(S_L, bS), ang(V_R, bVR)],
      ['L', V_R, T_BOT],
      ['L', BX, T_BOT],
      ['A', BX, BY, 12, PI / 2, -PI / 2],
      ['L', V_R, T_TOP],
      ['Z']
    ]
  ];

  function toSVG(cmds) {
    let d = '';
    for (const c of cmds) {
      if (c[0] === 'M') d += `M${+c[1].toFixed(3)} ${+c[2].toFixed(3)}`;
      else if (c[0] === 'L') d += `L${+c[1].toFixed(3)} ${+c[2].toFixed(3)}`;
      else if (c[0] === 'A') {
        const [, cx, cy, r, a0, a1] = c;
        const x = +(cx + r * Math.cos(a1)).toFixed(3);
        const y = +(cy + r * Math.sin(a1)).toFixed(3);
        d += `A${r} ${r} 0 ${Math.abs(a1 - a0) > PI ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x} ${y}`;
      } else d += 'Z';
    }
    return d;
  }

  // three.js is y-up: flip y, angles negate, direction flips
  function buildShape(cmds) {
    const s = new THREE.Shape();
    for (const c of cmds) {
      if (c[0] === 'M') s.moveTo(c[1], 200 - c[2]);
      else if (c[0] === 'L') s.lineTo(c[1], 200 - c[2]);
      else if (c[0] === 'A') {
        const [, cx, cy, r, a0, a1] = c;
        s.absarc(cx, 200 - cy, r, -a0, -a1, a1 > a0);
      }
    }
    return s;
  }

  const d = PIECES.map(toSVG).join('');

  window.PLogo = {
    size: 200,
    d,
    svg(fill = '#F8F7F4') {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><path fill="${fill}" d="${d}"/></svg>`;
    },
    toShapes() { return PIECES.map(buildShape); }
  };

  document.querySelectorAll('.logo-path').forEach(p => p.setAttribute('d', d));
})();
