---
title: "Complex Grapher — Local-Fiber 3D Complex Visualizer"
subtitle: "A novel 3D embedding for complex functions f: ℂ → ℂ attaching a vertical complex output plane to every point of a polar input grid in ℝ³."
summary: "Interactive browser rebuild of my 2014 Mathematica complex-function grapher: inputs z_c live in the xy-plane while each output f(z_c) occupies a local vertical plane anchored at z_c with scale control for fast-growing maps like exp(z)."
domain: "Math & Physics"
status: "Interactive"
featured: false
order: 0
year: "2014 → 2026 Rebuild"
wideLayout: true
demoAnchor: "#interactive-grapher"
extraScripts:
  - "/assets/js/complex-grapher.js"
stack:
  - Complex Analysis
  - Differential Geometry
  - Vanilla JS / HTML5 Canvas 3D
  - Safe Expression Parser
tags:
  - complex-analysis
  - visualization
  - conformal-geometry
  - interactive-demo
sourceNote: "Live zero-dependency interactive showcase embedded directly in SymplecticLabs."
consultingRelevance: "Showcases custom mathematical visualization engines, safe expression parsers, and lightweight zero-dependency browser UIs for scientific and DSP inspection tools."
---

<section class="cg-studio" id="interactive-grapher" aria-label="Interactive 3D Complex Function Grapher">
  <div class="cg-toolbar">
    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem;">
      <span class="mono text-muted" style="font-size: 0.76rem;">Local Re(f) axis:</span>
      <button type="button" class="cg-pill is-active" data-cg-orient="perp">⊥ to z_c (90°)</button>
      <button type="button" class="cg-pill" data-cg-orient="radial">Radial (along z_c)</button>
      <button type="button" class="cg-pill" data-cg-orient="xaxis">∥ +x axis</button>
    </div>
    <div style="display: flex; align-items: center; gap: 0.5rem;">
      <span class="mono text-muted" style="font-size: 0.74rem;">Drag to orbit · Scroll to zoom</span>
      <button type="button" id="cg-reset" class="cg-pill">Reset View</button>
    </div>
  </div>

  <div class="cg-stage-grid">
    <div class="cg-canvas-wrap">
      <canvas id="cg-canvas" class="cg-canvas"></canvas>
      <div class="cg-hud">
        <span id="cg-hud-fn">f(z) = z · s = 1.00</span>
        <span>·</span>
        <span>Cyan = input z_c in xy-plane</span>
        <span>·</span>
        <span>Amber = outer-ring f(z_c)</span>
      </div>
    </div>

    <div class="cg-controls">
      <div class="cg-group">
        <label><span>Function Presets</span></label>
        <div class="cg-presets">
          <button type="button" class="cg-pill is-active" data-cg-preset="z" data-cg-scale="1.0">z</button>
          <button type="button" class="cg-pill" data-cg-preset="z^2" data-cg-scale="0.7">z²</button>
          <button type="button" class="cg-pill" data-cg-preset="z^3" data-cg-scale="0.45">z³</button>
          <button type="button" class="cg-pill" data-cg-preset="exp(z)" data-cg-scale="0.35">eᶻ</button>
          <button type="button" class="cg-pill" data-cg-preset="sin(z)" data-cg-scale="0.65">sin(z)</button>
          <button type="button" class="cg-pill" data-cg-preset="cos(z)" data-cg-scale="0.65">cos(z)</button>
          <button type="button" class="cg-pill" data-cg-preset="1/z" data-cg-scale="0.45">1/z</button>
          <button type="button" class="cg-pill" data-cg-preset="sqrt(z)" data-cg-scale="0.9">√z</button>
        </div>
      </div>

      <div class="cg-group">
        <label for="cg-expr"><span>Custom f(z)</span><span>z, i, exp, sin, cos, sqrt, ln</span></label>
        <div class="cg-input-row">
          <input id="cg-expr" type="text" value="z" spellcheck="false" autocomplete="off" />
          <button type="button" id="cg-apply" class="cg-pill is-active">Plot</button>
        </div>
        <div id="cg-error" class="cg-error" role="alert"></div>
      </div>

      <div class="cg-group">
        <label for="cg-scale"><span>Output Scale Factor s</span><strong id="cg-scale-val">1.00</strong></label>
        <input id="cg-scale" type="range" min="0.05" max="2.0" step="0.05" value="1.0" />
      </div>

      <div class="cg-group">
        <label for="cg-rings"><span>Concentric Rings (|z|)</span><strong id="cg-rings-val">3</strong></label>
        <input id="cg-rings" type="range" min="1" max="5" step="1" value="3" />
      </div>

      <div class="cg-group">
        <label for="cg-spokes"><span>Angular Spokes per Ring</span><strong id="cg-spokes-val">16</strong></label>
        <input id="cg-spokes" type="range" min="8" max="32" step="2" value="16" />
      </div>

      <div class="cg-group">
        <label for="cg-rmax"><span>Max Input Radius r_max</span><strong id="cg-rmax-val">1.00</strong></label>
        <input id="cg-rmax" type="range" min="0.4" max="2.2" step="0.1" value="1.0" />
      </div>

      <div class="cg-group">
        <label><span>Display Layers</span></label>
        <div class="cg-checks">
          <label><input id="cg-vectors" type="checkbox" checked /> Fiber Vectors</label>
          <label><input id="cg-loops" type="checkbox" checked /> Output Loops</label>
          <label><input id="cg-ribbons" type="checkbox" checked /> Radial Ribbons</label>
          <label><input id="cg-input-grid" type="checkbox" checked /> Input Grid</label>
          <label><input id="cg-planes" type="checkbox" /> Local Planes</label>
          <label><input id="cg-orbit" type="checkbox" /> Auto-Orbit</label>
        </div>
      </div>
    </div>
  </div>
</section>

## How This Construction Works

Visualizing a complex function $f: \mathbb{C} \to \mathbb{C}$ requires four real dimensions. Most textbooks collapse two dimensions via 2D domain coloring or show only $|f(z)|$ as a height map.

Back in **2014**, I built a different geometric embedding in Mathematica using vectors and rotation matrices—attaching a **local 2D complex output fiber** directly to every point of a polar grid in $\mathbb{R}^3$:

1. **Input Plane ($xy$):** Each complex input $z_c = r e^{i\theta} = x + iy$ sits in the $xy$-plane at $P(z_c) = (r\cos\theta,\, r\sin\theta,\, 0)$.
2. **Attached Local Output Plane $\Pi_{z_c}$:** Anchored at origin $P(z_c)$, the plane's **imaginary axis** points vertically along $\hat{z} = (0, 0, 1)$, while its **real axis** lies in the $xy$-plane rotated $90^\circ$ counter-clockwise from $z_c$:
   $$
   \hat{e}_{\mathrm{Re}}(\theta) = (-\sin\theta,\; \cos\theta,\; 0), \qquad \hat{e}_{\mathrm{Im}} = (0,\; 0,\; 1)
   $$
   Each plane $\Pi_{z_c}$ is therefore **tangent** to the cylinder of constant modulus $|z_c| = r$.
3. **Scaled 3D Output Embedding:** With an optional output scale factor $s > 0$ (especially helpful for rapidly growing functions like $e^z$ or $z^3$), the image point in $\mathbb{R}^3$ is:
   $$
   Q(z_c) = P(z_c) + s\Bigl(\operatorname{Re}\bigl(f(z_c)\bigr)\,\hat{e}_{\mathrm{Re}}(\theta) + \operatorname{Im}\bigl(f(z_c)\bigr)\,\hat{z}\Bigr)
   $$

## Things Worth Trying in the Demo
- **Reproduce the single-ring unit circle:** Set *Concentric Rings* to `1`, *Spokes* to `16`, *r_max* to `1.00`, and toggle **Local Planes** on with $f(z) = z$.
- **Watch winding numbers twist in 3D:** Click `z`, `z²`, then `z³` to see the concentric loops wind once, twice, and three times around the tangent bundle.
- **Tame the exponential map:** Click `eᶻ` and sweep the **Output Scale Factor $s$** slider smoothly to see how exponential growth unfolds across the polar rings.
- **Inspect a branch cut in 3D:** Click `√z` (or type `ln(z)`) to see the discontinuity along the negative real axis jump cleanly in three dimensions.
- **Compare frame orientations:** Toggle the toolbar between **`⊥ to z_c (90°)`** (original tangent-plane construction), **`Radial (along z_c)`** (cardioid lift for $f(z)=z$), and **`∥ +x axis`** (tilted ellipse).
