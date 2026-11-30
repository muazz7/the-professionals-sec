/* Pendulum stages.
   The weight swings by itself, can be grabbed and thrown, and its cord is the
   edge between the question and the answer. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const SQ = Math.PI / 2;

  function measure(el) {
    const W = el.clientWidth, H = el.clientHeight;
    const r = clamp(Math.min(W * 0.135, H * (W < H ? 0.085 : 0.105)), 40, 124);
    const tall = W < 700 || W < H;
    const py = tall ? H * 2 : H;                    // pivot height above the stage
    const L = py + H * (tall ? 0.70 : 0.735);    // pivot to weight centre
    const reach = tall ? W * 0.42 : Math.min(W * 0.43, W / 2 - r * 1.2);
    return { W, H, r, py, L, A: Math.asin(clamp(reach / L, 0.05, 0.75)) };
  }
  const bobAt = (g, th) => ({ x: g.W / 2 + g.L * Math.sin(th), y: g.L * Math.cos(th) - g.py });
  const lineX = (g, th, y) => g.W / 2 + (y + g.py) * Math.tan(th);

  class Stage {
    constructor(el) {
      this.el = el;
      this.line = el.querySelector('.cord line');
      this.shadow = el.querySelector('.bob-shadow');
      this.g = measure(el);
      new ResizeObserver(() => { this.g = measure(el); this.resized && this.resized(); }).observe(el);
    }
    paint(th, w, visible, extraYaw) {
      const g = this.g, b = bobAt(g, th);
      // the cord stops at the hook, a little above the weight's centre
      const hx = b.x - Math.sin(th) * g.r * 1.17, hy = b.y - Math.cos(th) * g.r * 1.17;
      const l = this.line;
      l.setAttribute('x1', lineX(g, th, -20)); l.setAttribute('y1', -20);
      l.setAttribute('x2', hx); l.setAttribute('y2', hy);
      l.style.opacity = visible ? 1 : 0;
      const s = this.shadow.style;
      s.opacity = visible ? 1 : 0;
      s.width = s.height = g.r * 2.9 + 'px';
      s.transform = `translate(${b.x - g.r * 1.45 + g.r * 0.3}px,${b.y - g.r * 1.45 + g.r * 0.42}px)`;
      const n = w / (g.A * 2.2);
      Bob.draw({ x: b.x, y: b.y, r: g.r, angle: th, yaw: clamp(n * 0.55, -0.7, 0.7) - th * 0.5 + (extraYaw || 0), tilt: 0.06, visible });
      return b;
    }
  }

  /* ---------- self-swinging stage ---------- */
  class Swing extends Stage {
    constructor(el, opts) {
      super(el);
      this.opts = opts || {};
      this.answer = el.querySelector('.layer--a');
      this.grab = el.querySelector('.grab');
      this.mode = 'drive';
      this.phase = -SQ - 0.02;       // starts on the left with the question in full
      this.amp = this.g.A; this.th = -this.g.A; this.w = 0;
      this.pace = 1; this.flip = 0; this.flipTo = 0; this.paused = false;
      this.zone = -1;
      this.bind();
    }
    bind() {
      const gEl = this.grab;
      let last, moved;
      const local = e => { const b = this.el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
      const angle = p => clamp(Math.atan2(p.x - this.g.W / 2, p.y + this.g.py), -this.g.A * 1.12, this.g.A * 1.12);
      gEl.addEventListener('pointerdown', e => {
        e.preventDefault(); gEl.setPointerCapture(e.pointerId);
        this.off = this.th - angle(local(e)); this.mode = 'drag'; this.target = this.th; moved = 0; last = e.clientX;
        this.el.classList.add('is-held');
      });
      gEl.addEventListener('pointermove', e => {
        if (this.mode !== 'drag') return;
        moved += Math.abs(e.clientX - last); last = e.clientX;
        this.target = clamp(angle(local(e)) + this.off, -this.g.A * 1.12, this.g.A * 1.12);
      });
      const up = () => {
        if (this.mode !== 'drag') return;
        this.mode = 'free'; this.el.classList.remove('is-held');
        if (moved < 6) this.flipTo += Math.PI * 2;      // a tap spins the medal
        this.w = clamp(this.w, -2.4 * this.g.A, 2.4 * this.g.A);
      };
      gEl.addEventListener('pointerup', up);
      gEl.addEventListener('pointercancel', up);
    }
    resized() { this.amp = Math.min(this.amp, this.g.A); }
    showQuestion() { this.placed = true; this.th = -this.g.A; }      // reduced motion only
    step(dt) {
      const g = this.g, before = this.th;
      if (this.mode === 'drag') {
        this.th += (this.target - this.th) * (1 - Math.exp(-dt * 22));
        const inst = (this.th - before) / Math.max(dt, 0.004);
        this.w += (inst - this.w) * 0.35;
      } else if (this.mode === 'free') {
        const k = 1.5;                                  // same period as the driven swing
        this.w += -k * k * Math.sin(this.th) * dt;
        this.th += this.w * dt;
        if (Math.abs(this.th) > g.A * 1.12) { this.th = Math.sign(this.th) * g.A * 1.12; this.w = 0; }
        // at the turning point the driven swing takes over without a jump
        if (Math.sign(this.w) !== Math.sign(this.w0 || this.w) || Math.abs(this.w) < 1e-3) {
          this.amp = Math.max(Math.abs(this.th), 1e-4); this.phase = this.th >= 0 ? SQ : -SQ; this.mode = 'drive';
        }
        this.w0 = this.w;
      } else if (calm.matches) {
        if (!this.placed) { this.placed = true; this.th = g.A; }
        this.w = 0;
      } else {
        this.w0 = 0;
        this.amp += (g.A - this.amp) * (1 - Math.exp(-dt * 1.4));
        this.pace += ((this.paused ? 0 : 1) - this.pace) * (1 - Math.exp(-dt * 5));   // pause and play ease in
        this.phase += dt * 1.12 * this.pace;
        const u = Math.sin(this.phase);
        this.th = this.amp * Math.sin(SQ * u);          // lingers at both ends, long enough to read
        this.w = (this.th - before) / Math.max(dt, 0.004);
      }
      this.flip += (this.flipTo - this.flip) * (1 - Math.exp(-dt * 3.4));

      const side = this.th < 0 ? -1 : 1;
      if (side !== this.side) { this.side = side; this.opts.onSide && this.opts.onSide(side); }

      // one layer is fully covered at each end: that is when its words change
      const z = this.th > g.A * 0.975 ? 1 : this.th < -g.A * 0.975 ? -1 : 0;
      if (z && z !== this.zone) { this.zone = z; this.opts.onEnd && this.opts.onEnd(z, this); }
    }
    frame(dt) {
      this.step(dt);
      const g = this.g, a = lineX(g, this.th, 0), b = lineX(g, this.th, g.H);
      this.answer.style.clipPath = `polygon(${-g.W}px 0, ${a}px 0, ${b}px ${g.H}px, ${-g.W}px ${g.H}px)`;
      const p = this.paint(this.th, this.w, true, this.flip);
      const s = this.grab.style, d = g.r * 2.3;
      s.width = s.height = d + 'px';
      s.transform = `translate(${p.x - d / 2}px,${p.y - d / 2}px)`;
    }
  }

  window.Pendulum = { Swing };
})();
