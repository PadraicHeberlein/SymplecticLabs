/**
 * SymplecticLabs — Local-Fiber 3D Complex Function Grapher
 * Interactive browser implementation of Padraic Heberlein's 2014 Mathematica construction:
 *   - Input z_c = r * e^(i*theta) lives in the xy-plane at P = (Re(z_c), Im(z_c), 0)
 *   - Attached vertical output plane anchored at P:
 *       Im(f) axis parallel to +z = (0, 0, 1)
 *       Re(f) axis in xy-plane, 90 deg to z_c (tangent) by default (or Radial / +x)
 *   - Output point in R^3: Q = P + scale * (Re(f(z_c)) * u_Re + Im(f(z_c)) * z_hat)
 */
(function () {
  const canvas = document.getElementById("cg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // --- Complex Arithmetic Primitives ---
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => {
      const d = b[0] * b[0] + b[1] * b[1];
      if (d < 1e-12) return [NaN, NaN];
      return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
    },
    neg: (a) => [-a[0], -a[1]],
    abs: (a) => [Math.hypot(a[0], a[1]), 0],
    conj: (a) => [a[0], -a[1]],
    re: (a) => [a[0], 0],
    im: (a) => [a[1], 0],
    exp: (a) => {
      const er = Math.exp(Math.max(-20, Math.min(20, a[0])));
      return [er * Math.cos(a[1]), er * Math.sin(a[1])];
    },
    ln: (a) => {
      const r = Math.hypot(a[0], a[1]);
      if (r < 1e-12) return [NaN, NaN];
      return [Math.log(r), Math.atan2(a[1], a[0])];
    },
    sqrt: (a) => {
      const r = Math.hypot(a[0], a[1]);
      const th = Math.atan2(a[1], a[0]) * 0.5;
      const sr = Math.sqrt(r);
      return [sr * Math.cos(th), sr * Math.sin(th)];
    },
    pow: (a, b) => {
      // Fast path for small integer real exponents
      if (Math.abs(b[1]) < 1e-12 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 8) {
        let n = b[0];
        if (n === 0) return [1, 0];
        let base = a;
        if (n < 0) {
          base = C.div([1, 0], a);
          n = -n;
        }
        let acc = [1, 0];
        for (let k = 0; k < n; k++) acc = C.mul(acc, base);
        return acc;
      }
      if (Math.hypot(a[0], a[1]) < 1e-12) return [0, 0];
      return C.exp(C.mul(b, C.ln(a)));
    },
    sin: (a) => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])],
    cos: (a) => [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])],
    tan: (a) => C.div(C.sin(a), C.cos(a)),
    sinh: (a) => [Math.sinh(a[0]) * Math.cos(a[1]), Math.cosh(a[0]) * Math.sin(a[1])],
    cosh: (a) => [Math.cosh(a[0]) * Math.cos(a[1]), Math.sinh(a[0]) * Math.sin(a[1])],
  };

  // --- Safe Recursive-Descent Complex Expression Parser (No eval) ---
  function compileExpr(source) {
    const tokens = [];
    const s = source.trim();
    let idx = 0;
    while (idx < s.length) {
      const ch = s[idx];
      if (/\s/.test(ch)) { idx++; continue; }
      if (/[0-9.]/.test(ch)) {
        let num = "";
        while (idx < s.length && /[0-9.]/.test(s[idx])) num += s[idx++];
        const val = parseFloat(num);
        if (Number.isNaN(val)) throw new Error(`Invalid number "${num}"`);
        tokens.push({ type: "num", val });
        continue;
      }
      if (/[a-zA-Z_]/.test(ch)) {
        let id = "";
        while (idx < s.length && /[a-zA-Z0-9_]/.test(s[idx])) id += s[idx++];
        tokens.push({ type: "id", val: id.toLowerCase() });
        continue;
      }
      if ("+-*/^()".includes(ch)) {
        tokens.push({ type: "op", val: ch });
        idx++;
        continue;
      }
      throw new Error(`Unexpected character "${ch}"`);
    }

    // Insert implicit multiplication (e.g., 2z, 2i, (z+1)(z-1), z sin(z))
    const expanded = [];
    const isValueEnd = (t) => t && (t.type === "num" || (t.type === "id" && !FUNCS[t.val]) || (t.type === "op" && t.val === ")"));
    const isValueStart = (t) => t && (t.type === "num" || t.type === "id" || (t.type === "op" && t.val === "("));
    for (let i = 0; i < tokens.length; i++) {
      if (i > 0 && isValueEnd(tokens[i - 1]) && isValueStart(tokens[i])) {
        expanded.push({ type: "op", val: "*" });
      }
      expanded.push(tokens[i]);
    }

    let pos = 0;
    const peek = () => expanded[pos];
    const consume = () => expanded[pos++];

    function parseAdd() {
      let left = parseMul();
      while (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
        const op = consume().val;
        const right = parseMul();
        const L = left, R = right;
        left = op === "+" ? (z) => C.add(L(z), R(z)) : (z) => C.sub(L(z), R(z));
      }
      return left;
    }

    function parseMul() {
      let left = parsePow();
      while (peek() && peek().type === "op" && (peek().val === "*" || peek().val === "/")) {
        const op = consume().val;
        const right = parsePow();
        const L = left, R = right;
        left = op === "*" ? (z) => C.mul(L(z), R(z)) : (z) => C.div(L(z), R(z));
      }
      return left;
    }

    function parsePow() {
      let base = parseUnary();
      if (peek() && peek().type === "op" && peek().val === "^") {
        consume();
        const exp = parsePow();
        const B = base, E = exp;
        return (z) => C.pow(B(z), E(z));
      }
      return base;
    }

    function parseUnary() {
      if (peek() && peek().type === "op" && (peek().val === "+" || peek().val === "-")) {
        const op = consume().val;
        const inner = parseUnary();
        return op === "-" ? (z) => C.neg(inner(z)) : inner;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error("Unexpected end of expression");
      if (tok.type === "num") {
        consume();
        const v = [tok.val, 0];
        return () => v;
      }
      if (tok.type === "id") {
        consume();
        if (tok.val === "z") return (z) => z;
        if (tok.val === "i") return () => [0, 1];
        if (tok.val === "pi") return () => [Math.PI, 0];
        if (tok.val === "e") return () => [Math.E, 0];
        if (FUNCS[tok.val]) {
          const fn = FUNCS[tok.val];
          if (!peek() || peek().type !== "op" || peek().val !== "(") {
            throw new Error(`Expected "(" after ${tok.val}`);
          }
          consume();
          const arg = parseAdd();
          if (!peek() || peek().type !== "op" || peek().val !== ")") {
            throw new Error(`Missing ")" after ${tok.val}(...)`);
          }
          consume();
          return (z) => fn(arg(z));
        }
        throw new Error(`Unknown identifier "${tok.val}"`);
      }
      if (tok.type === "op" && tok.val === "(") {
        consume();
        const inner = parseAdd();
        if (!peek() || peek().type !== "op" || peek().val !== ")") {
          throw new Error('Missing closing ")"');
        }
        consume();
        return inner;
      }
      throw new Error(`Unexpected token "${tok.val}"`);
    }

    const fn = parseAdd();
    if (pos < expanded.length) throw new Error(`Unexpected token "${expanded[pos].val}"`);
    return fn;
  }

  const FUNCS = {
    exp: C.exp,
    sin: C.sin,
    cos: C.cos,
    tan: C.tan,
    sinh: C.sinh,
    cosh: C.cosh,
    sqrt: C.sqrt,
    ln: C.ln,
    log: C.ln,
    abs: C.abs,
    conj: C.conj,
    re: C.re,
    im: C.im,
  };

  // --- UI References ---
  const exprInput = document.getElementById("cg-expr");
  const applyBtn = document.getElementById("cg-apply");
  const errorEl = document.getElementById("cg-error");
  const ringsEl = document.getElementById("cg-rings");
  const spokesEl = document.getElementById("cg-spokes");
  const rmaxEl = document.getElementById("cg-rmax");
  const scaleEl = document.getElementById("cg-scale");
  const ringsVal = document.getElementById("cg-rings-val");
  const spokesVal = document.getElementById("cg-spokes-val");
  const rmaxVal = document.getElementById("cg-rmax-val");
  const scaleVal = document.getElementById("cg-scale-val");
  const hudFn = document.getElementById("cg-hud-fn");

  const showVectorsEl = document.getElementById("cg-vectors");
  const showLoopsEl = document.getElementById("cg-loops");
  const showRibbonsEl = document.getElementById("cg-ribbons");
  const showInputEl = document.getElementById("cg-input-grid");
  const showPlanesEl = document.getElementById("cg-planes");
  const autoOrbitEl = document.getElementById("cg-orbit");

  const presetBtns = document.querySelectorAll("[data-cg-preset]");
  const orientBtns = document.querySelectorAll("[data-cg-orient]");
  const resetBtn = document.getElementById("cg-reset");

  // --- State ---
  let evalFn = compileExpr("z");
  let currentExpr = "z";
  let orientMode = "perp"; // 'perp' | 'radial' | 'xaxis'
  let yaw = 0.68;
  let pitch = 0.46;
  let camDist = 8.4;
  let dragging = false;
  let lastX = 0, lastY = 0;

  function getDir(cosT, sinT) {
    if (orientMode === "perp") return [-sinT, cosT, 0];
    if (orientMode === "radial") return [cosT, sinT, 0];
    return [1, 0, 0];
  }

  function clampPoint(p, maxMag = 8.5) {
    const m = Math.hypot(p[0], p[1], p[2]);
    if (!Number.isFinite(m)) return null;
    if (m <= maxMag) return p;
    const f = maxMag / m;
    return [p[0] * f, p[1] * f, p[2] * f];
  }

  function project(p, w, h) {
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    const rx = -sinY * p[0] + cosY * p[1];
    const fy = cosY * p[0] + sinY * p[1];
    const uy = -sinP * fy + cosP * p[2];
    const depth = cosP * fy + sinP * p[2];

    const scale = Math.min(w, h) * 0.94;
    const denom = Math.max(1.2, camDist - depth);
    const persp = scale / denom;

    return {
      x: w * 0.5 + rx * persp,
      y: h * 0.53 - uy * persp,
      depth,
    };
  }

  function ringColor(ringIdx, totalRings, isLight, alpha = 1) {
    const t = totalRings <= 1 ? 1 : ringIdx / (totalRings - 1);
    // Copper-amber (outer) to electric cyan (inner)
    const r = Math.round((isLight ? 14 : 34) * (1 - t) + (isLight ? 195 : 245) * t);
    const g = Math.round((isLight ? 132 : 211) * (1 - t) + (isLight ? 95 : 158) * t);
    const b = Math.round((isLight ? 199 : 238) * (1 - t) + (isLight ? 12 : 11) * t);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function line3D(a, b, w, h, color, lw = 1.2) {
    const pa = project(a, w, h);
    const pb = project(b, w, h);
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.moveTo(pa.x, pa.y);
    ctx.lineTo(pb.x, pb.y);
    ctx.stroke();
    return { pa, pb };
  }

  function arrow3D(a, b, w, h, color, lw = 1.35) {
    const { pa, pb } = line3D(a, b, w, h, color, lw);
    const dx = pb.x - pa.x, dy = pb.y - pa.y;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;
    const ux = dx / len, uy = dy / len;
    const s = 5.2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pb.x, pb.y);
    ctx.lineTo(pb.x - ux * s - uy * s * 0.45, pb.y - uy * s + ux * s * 0.45);
    ctx.lineTo(pb.x - ux * s + uy * s * 0.45, pb.y - uy * s - ux * s * 0.45);
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w < 10 || h < 10) return;

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const gridCol = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(148, 163, 184, 0.09)";
    const axisCol = isLight ? "rgba(15, 23, 42, 0.48)" : "rgba(148, 163, 184, 0.55)";
    const inputCol = isLight ? "rgba(2, 132, 199, 0.65)" : "rgba(34, 211, 238, 0.72)";

    const nRings = parseInt(ringsEl.value, 10);
    const nSpokes = parseInt(spokesEl.value, 10);
    const rMax = parseFloat(rmaxEl.value);
    const outScale = parseFloat(scaleEl.value);

    // 1. Reference xy-plane grid
    for (let g = -2; g <= 2; g++) {
      line3D([g, -2, 0], [g, 2, 0], w, h, gridCol, 1);
      line3D([-2, g, 0], [2, g, 0], w, h, gridCol, 1);
    }

    // 2. Global R^3 axes
    arrow3D([-2.3, 0, 0], [2.5, 0, 0], w, h, axisCol, 1.25);
    arrow3D([0, -2.3, 0], [0, 2.5, 0], w, h, axisCol, 1.25);
    arrow3D([0, 0, -1.6], [0, 0, 1.9], w, h, axisCol, 1.25);

    ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = axisCol;
    const lx = project([2.62, 0, 0], w, h);
    const ly = project([0, 2.62, 0], w, h);
    const lz = project([0, 0, 2.02], w, h);
    ctx.fillText("x = Re(z)", lx.x + 4, lx.y + 3);
    ctx.fillText("y = Im(z)", ly.x + 4, ly.y + 3);
    ctx.fillText("z = Im(f)", lz.x + 4, lz.y - 2);

    // 3. Build polar grid samples: rings[ri][si]
    const radii = [];
    for (let ri = 0; ri < nRings; ri++) {
      radii.push(nRings === 1 ? rMax : ((ri + 1) / nRings) * rMax);
    }

    const grid = [];
    const flatSamples = [];

    for (let ri = 0; ri < nRings; ri++) {
      const r = radii[ri];
      const ringArr = [];
      for (let si = 0; si < nSpokes; si++) {
        const theta = (si / nSpokes) * Math.PI * 2;
        const cosT = Math.cos(theta), sinT = Math.sin(theta);
        const P = [r * cosT, r * sinT, 0];
        const u = getDir(cosT, sinT);
        const fz = evalFn([P[0], P[1]]);
        const rawQ = [
          P[0] + outScale * fz[0] * u[0],
          P[1] + outScale * fz[0] * u[1],
          outScale * fz[1],
        ];
        const Q = clampPoint(rawQ);
        const sample = { ri, si, r, theta, P, Q, u, fz };
        ringArr.push(sample);
        if (Q) {
          const mid = [(P[0] + Q[0]) * 0.5, (P[1] + Q[1]) * 0.5, (P[2] + Q[2]) * 0.5];
          sample.depth = project(mid, w, h).depth;
          flatSamples.push(sample);
        }
      }
      grid.push(ringArr);
    }

    // 4. Input polar grid in xy-plane
    if (showInputEl.checked) {
      for (let ri = 0; ri < nRings; ri++) {
        const r = radii[ri];
        ctx.beginPath();
        for (let step = 0; step <= 64; step++) {
          const t = (step / 64) * Math.PI * 2;
          const pt = project([r * Math.cos(t), r * Math.sin(t), 0], w, h);
          if (step === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = isLight ? "rgba(2, 132, 199, 0.28)" : "rgba(34, 211, 238, 0.28)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      for (let si = 0; si < nSpokes; si++) {
        const theta = (si / nSpokes) * Math.PI * 2;
        line3D(
          [0, 0, 0],
          [rMax * Math.cos(theta), rMax * Math.sin(theta), 0],
          w,
          h,
          isLight ? "rgba(2, 132, 199, 0.14)" : "rgba(34, 211, 238, 0.14)",
          0.9
        );
      }
    }

    // 5. Concentric output loops (constant |z| = r)
    if (showLoopsEl.checked) {
      const dense = 96;
      for (let ri = 0; ri < nRings; ri++) {
        const r = radii[ri];
        ctx.beginPath();
        let started = false;
        let prevQ = null;
        for (let step = 0; step <= dense; step++) {
          const t = (step / dense) * Math.PI * 2;
          const cosT = Math.cos(t), sinT = Math.sin(t);
          const Px = r * cosT, Py = r * sinT;
          const u = getDir(cosT, sinT);
          const fz = evalFn([Px, Py]);
          const Q = clampPoint([
            Px + outScale * fz[0] * u[0],
            Py + outScale * fz[0] * u[1],
            outScale * fz[1],
          ]);
          if (!Q) { started = false; prevQ = null; continue; }
          // Break curve cleanly across branch cuts (e.g. sqrt(z), ln(z))
          if (prevQ && Math.hypot(Q[0] - prevQ[0], Q[1] - prevQ[1], Q[2] - prevQ[2]) > 2.2) {
            started = false;
          }
          const pt = project(Q, w, h);
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
          prevQ = Q;
        }
        ctx.strokeStyle = ringColor(ri, nRings, isLight, 0.88);
        ctx.lineWidth = ri === nRings - 1 ? 2.1 : 1.5;
        ctx.stroke();
      }
    }

    // 6. Radial output ribbons (constant arg(z) = theta across rings)
    if (showRibbonsEl.checked && nRings > 1) {
      for (let si = 0; si < nSpokes; si++) {
        for (let ri = 0; ri < nRings - 1; ri++) {
          const a = grid[ri][si].Q;
          const b = grid[ri + 1][si].Q;
          if (!a || !b) continue;
          if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 3.0) continue;
          line3D(
            a,
            b,
            w,
            h,
            isLight ? "rgba(109, 40, 217, 0.42)" : "rgba(167, 139, 250, 0.45)",
            1.2
          );
        }
      }
    }

    // 7. Depth-sorted local planes, fiber vectors P -> Q, and sample nodes
    flatSamples.sort((a, b) => a.depth - b.depth);
    for (const s of flatSamples) {
      const { P, Q, u, fz, ri } = s;

      if (showPlanesEl.checked && ri === nRings - 1) {
        const fRe = outScale * fz[0];
        const fIm = outScale * fz[1];
        const uA = Math.min(0, fRe) - 0.08;
        const uB = Math.max(0, fRe) + 0.08;
        const vA = Math.min(0, fIm) - 0.08;
        const vB = Math.max(0, fIm) + 0.08;
        const poly = [
          [P[0] + uA * u[0], P[1] + uA * u[1], vA],
          [P[0] + uB * u[0], P[1] + uB * u[1], vA],
          [P[0] + uB * u[0], P[1] + uB * u[1], vB],
          [P[0] + uA * u[0], P[1] + uA * u[1], vB],
        ].map((pt) => project(pt, w, h));

        ctx.beginPath();
        ctx.moveTo(poly[0].x, poly[0].y);
        for (let k = 1; k < 4; k++) ctx.lineTo(poly[k].x, poly[k].y);
        ctx.closePath();
        ctx.fillStyle = isLight ? "rgba(109, 40, 217, 0.07)" : "rgba(167, 139, 250, 0.09)";
        ctx.fill();
        ctx.strokeStyle = isLight ? "rgba(109, 40, 217, 0.28)" : "rgba(167, 139, 250, 0.30)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      if (showVectorsEl.checked) {
        arrow3D(P, Q, w, h, ringColor(ri, nRings, isLight, 0.72), 1.25);
      }

      if (showInputEl.checked) {
        const pp = project(P, w, h);
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = inputCol;
        ctx.fill();
      }

      const qp = project(Q, w, h);
      ctx.beginPath();
      ctx.arc(qp.x, qp.y, ri === nRings - 1 ? 3.7 : 3.0, 0, Math.PI * 2);
      ctx.fillStyle = ringColor(ri, nRings, isLight, 1);
      ctx.fill();
    }
  }

  function setExpression(exprStr, suggestedScale) {
    try {
      const compiled = compileExpr(exprStr);
      // Smoke test at z = 1 + 0.5i
      compiled([1, 0.5]);
      evalFn = compiled;
      currentExpr = exprStr;
      exprInput.value = exprStr;
      errorEl.textContent = "";
      if (typeof suggestedScale === "number") {
        scaleEl.value = String(suggestedScale);
        scaleVal.textContent = suggestedScale.toFixed(2);
      }
      hudFn.textContent = `f(z) = ${currentExpr} · s = ${parseFloat(scaleEl.value).toFixed(2)}`;
      presetBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.cgPreset === exprStr));
      draw();
    } catch (err) {
      errorEl.textContent = err.message || "Parse error";
    }
  }

  // --- Event Wiring ---
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const expr = btn.dataset.cgPreset;
      const suggested = btn.dataset.cgScale ? parseFloat(btn.dataset.cgScale) : undefined;
      setExpression(expr, suggested);
    });
  });

  applyBtn.addEventListener("click", () => setExpression(exprInput.value));
  exprInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") setExpression(exprInput.value);
  });

  orientBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      orientMode = btn.dataset.cgOrient;
      orientBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.cgOrient === orientMode));
      draw();
    });
  });

  [ringsEl, spokesEl, rmaxEl, scaleEl].forEach((el) => {
    el.addEventListener("input", () => {
      ringsVal.textContent = ringsEl.value;
      spokesVal.textContent = spokesEl.value;
      rmaxVal.textContent = parseFloat(rmaxEl.value).toFixed(2);
      scaleVal.textContent = parseFloat(scaleEl.value).toFixed(2);
      hudFn.textContent = `f(z) = ${currentExpr} · s = ${parseFloat(scaleEl.value).toFixed(2)}`;
      draw();
    });
  });

  [showVectorsEl, showLoopsEl, showRibbonsEl, showInputEl, showPlanesEl].forEach((el) => {
    el.addEventListener("change", draw);
  });

  resetBtn.addEventListener("click", () => {
    yaw = 0.68;
    pitch = 0.46;
    camDist = 8.4;
    draw();
  });

  // Orbit & Zoom
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    yaw -= dx * 0.009;
    pitch = Math.max(-1.35, Math.min(1.48, pitch + dy * 0.009));
    draw();
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    camDist = Math.max(3.6, Math.min(16, camDist + e.deltaY * 0.006));
    draw();
  }, { passive: false });

  // Gentle optional auto-orbit
  function loop() {
    if (autoOrbitEl.checked && !dragging) {
      yaw += 0.004;
      draw();
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", draw);
  window.addEventListener("symplectic-theme-change", draw);

  setExpression("z", 1.0);
  requestAnimationFrame(loop);
})();
