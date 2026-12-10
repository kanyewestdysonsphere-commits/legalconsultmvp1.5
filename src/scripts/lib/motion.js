/**
 * Tiny motion helpers shared by the effect modules. Replaces the parts of GSAP
 * the Framer components used: eased tweens, quickTo-style followers, and
 * scroll progress with an optional lag (GSAP's `scrub: 1`).
 */

// GSAP's ease curves, same formulas. `power1` = quad, `power2` = cubic,
// `power3` = quart, `power4` = quint.
const pow = (p) => ({
  in: (t) => t ** p,
  out: (t) => 1 - (1 - t) ** p,
  inOut: (t) => (t < 0.5 ? (2 * t) ** p / 2 : 1 - (2 * (1 - t)) ** p / 2),
});
const p1 = pow(2), p2 = pow(3), p3 = pow(4), p4 = pow(5);
export const ease = {
  none: (t) => t,
  'power1.in': p1.in, 'power1.out': p1.out, 'power1.inOut': p1.inOut,
  'power2.in': p2.in, 'power2.out': p2.out, 'power2.inOut': p2.inOut,
  'power3.in': p3.in, 'power3.out': p3.out, 'power3.inOut': p3.inOut,
  'power4.in': p4.in, 'power4.out': p4.out, 'power4.inOut': p4.inOut,
  'sine.in': (t) => 1 - Math.cos((t * Math.PI) / 2),
  'sine.out': (t) => Math.sin((t * Math.PI) / 2),
  'sine.inOut': (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  'expo.in': (t) => (t === 0 ? 0 : 2 ** (10 * t - 10)),
  'expo.out': (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)),
  'expo.inOut': (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2),
  'circ.out': (t) => Math.sqrt(1 - (t - 1) ** 2),
  'circ.inOut': (t) => (t < 0.5 ? (1 - Math.sqrt(1 - (2 * t) ** 2)) / 2 : (Math.sqrt(1 - (-2 * t + 2) ** 2) + 1) / 2),
  'back.out': (t, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
};

/** Cubic-bezier easing, for the CSS-style curves Framer transitions use. */
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const e = sx(t) - x; if (Math.abs(e) < 1e-6) break; const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; }
    let lo = 0, hi = 1;
    for (let i = 0; i < 20 && Math.abs(sx(t) - x) > 1e-6; i++) { if (sx(t) < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}

const resolve = (e) => (typeof e === 'function' ? e : ease[e] || ease['power1.out']);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * Tween a value from `from` to `to` over `duration` seconds.
 * Returns { kill, finished } — `finished` resolves when it completes.
 */
export function tween({ from = 0, to = 1, duration = 0.5, delay = 0, ease: e = 'power1.out', onUpdate, onComplete }) {
  const fn = resolve(e);
  let raf = 0, killed = false, done;
  // GSAP's clock: a tween starts at the current frame's time (its ticker
  // time), so the next frame always advances it by a whole frame. Starting the
  // clock at the next frame, or at the moment of the call, loses that frame on
  // every restart, and anything retargeted on every mousemove or scroll event
  // (quickTo, scrub) barely moves on fast input.
  const frameNow = () => (typeof document !== 'undefined' && document.timeline?.currentTime) || performance.now();
  const start = frameNow() + delay * 1000;
  const finished = new Promise((r) => (done = r));
  const step = (now) => {
    if (killed) return;
    const t = clamp((now - start) / (duration * 1000));
    if (now >= start) onUpdate?.(lerp(from, to, fn(t)), t);
    if (t < 1) raf = requestAnimationFrame(step);
    else { onComplete?.(); done(); }
  };
  if (duration <= 0 && delay <= 0) { onUpdate?.(to, 1); onComplete?.(); done(); }
  else raf = requestAnimationFrame(step);
  return { kill() { killed = true; cancelAnimationFrame(raf); done(); }, finished };
}

/**
 * GSAP quickTo: returns a setter; each call retargets a tween from the
 * current value, so the value chases the latest target smoothly.
 */
export function quickTo(initial, { duration = 0.5, ease: e = 'power3.out', onUpdate }) {
  let value = initial, t = null;
  const set = (target) => {
    t?.kill();
    t = tween({ from: value, to: target, duration, ease: e, onUpdate: (v) => { value = v; onUpdate(v); } });
  };
  set.get = () => value;
  set.reset = (v) => { t?.kill(); value = v; };
  set.kill = () => t?.kill();
  return set;
}

/**
 * Scroll progress of `el` between two edges, like a ScrollTrigger.
 * `start`/`end` are functions returning document scrollY values.
 * `lag` (seconds) smooths the reported progress like GSAP `scrub: <number>`;
 * 0 / true means direct. Calls onUpdate(progress) on every change.
 */
export function scrub({ start, end, lag = 0, onUpdate, signal }) {
  let s = 0, e = 1, current = null, last = null, raf = 0;
  const measure = () => { s = start(); e = end(); };
  const read = () => clamp((window.scrollY - s) / Math.max(1, e - s));
  // ScrollTrigger's scrub: an "expo" (expo.out) tween of `lag` seconds,
  // restarted from the current playhead every time the scroll target changes
  // (ScrollTrigger.js scrubDuration / resetTo).
  const follow = lag ? quickTo(0, { duration: lag, ease: 'expo.out', onUpdate: (v) => { current = v; onUpdate(v); } }) : null;
  const tick = () => {
    raf = 0;
    const target = read();
    if (target === last) return;
    last = target;
    if (!follow || current === null) { current = target; follow && follow.kill(); if (follow) follow.reset(target); onUpdate(target); return; }
    follow(target);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onResize = () => { measure(); last = null; kick(); };
  measure(); tick();
  window.addEventListener('scroll', kick, { passive: true, signal });
  window.addEventListener('resize', onResize, { signal });
  const ro = new ResizeObserver(onResize); ro.observe(document.body);
  signal?.addEventListener('abort', () => { ro.disconnect(); cancelAnimationFrame(raf); follow?.kill(); });
  return { refresh: onResize, progress: () => current };
}

/** Document Y of an element's top edge. */
export const docTop = (el) => el.getBoundingClientRect().top + window.scrollY;

/**
 * Framer / Motion "spring-duration" springs (e.g. `spring-duration 0.4s 0.2`):
 * the same findSpring maths Motion uses to turn a duration and a bounce into a
 * stiffness and damping. Returns x(t) for a 0 -> 1 move, t in seconds, plus the
 * time it settles (within 0.001).
 */
export function spring(duration = 0.4, bounce = 0.2) {
  const zeta = Math.min(Math.max(1 - bounce, 0.05), 1);
  const safeMin = 0.001;
  let w0;
  if (zeta < 1) {
    // Newton on Motion's envelope: safeMin - (a / b) * exp(-delta)
    const env = (w) => { const a = w * zeta, b = w * Math.sqrt(1 - zeta * zeta); return safeMin - (a / b) * Math.exp(-a * duration); };
    w0 = 5 / duration;
    for (let i = 0; i < 12; i++) { const h = 1e-4, d = (env(w0 + h) - env(w0 - h)) / (2 * h); if (!d) break; w0 -= env(w0) / d; }
  } else {
    w0 = 6.9 / duration;
  }
  const wd = w0 * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
  const x = zeta < 1
    ? (t) => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t))
    : (t) => 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  let settle = duration;
  for (let t = duration; t < duration * 4; t += 0.005) { settle = t; let ok = true; for (let k = t; k < t + 0.1; k += 0.01) if (Math.abs(1 - x(k)) > 0.001) { ok = false; break; } if (ok) break; }
  return { x, settle };
}
