---
title: "5D Concentric-Shell Braneworld Cosmology"
subtitle: "Research Program Hub — Pure Monotonic Dark Bubble architecture, 5D AdS bulk dynamics, topological funnels, and observational bounds across Papers I–XIV."
summary: "Multi-paper theoretical physics and computational astrophysics program stress-testing a 5D monotonic Dark Bubble braneworld cosmology across field theory, gravitational waves, cosmological likelihoods, and quantum-gravity bounds."
domain: "Math & Physics"
status: "Research"
featured: true
order: 6
year: "2025–Present"
stack:
  - General Relativity / AdS5
  - Python / SciPy / dynesty
  - LaTeX (PRD/JCAP)
  - LIGO/Virgo/KAGRA
  - Symbolic & Numerical ODEs
tags:
  - cosmology
  - braneworld
  - dark-bubble
  - gravitational-waves
  - theoretical-physics
sourceNote: "Active research series (Option A Unified). Individual manuscripts will be linked as they clear final review."
publications:
  - id: "Unification"
    title: "Cross-Series Architectural Unification & Errata Compendium (Option A: Pure Monotonic Dark Bubble, Papers I–XIV)"
    status: "Unified"
    url: ""
  - id: "Paper I"
    title: "5D Concentric-Shell Cosmology & Modified Friedmann Dynamics"
    status: "Unified"
    url: ""
  - id: "Paper II"
    title: "Bulk Field Theory, Closed-S³ Horizon Birth & No-Go Theorems"
    status: "Unified"
    url: ""
  - id: "Paper III"
    title: "Gravitational Waves, Bulk Modes & LIGO/Virgo/KAGRA Observational Bounds"
    status: "Unified"
    url: ""
  - id: "Paper IV"
    title: "Dissipation, Extrinsic Curvature & Israel Junction Conditions"
    status: "Forthcoming"
    url: ""
  - id: "Paper V"
    title: "Empirical Cosmological Likelihoods & Closed-Shell Anchors"
    status: "Forthcoming"
    url: ""
  - id: "Paper VI–VIII"
    title: "Bulk Flux Tubes, Piercing Strings, Wilson Loops & Confinement"
    status: "Forthcoming"
    url: ""
  - id: "Paper IX–XI"
    title: "Relaxing Λ Turnaround, Theorem 1 Dissipation Bound & Shell-2 No-Collision Budget"
    status: "Forthcoming"
    url: ""
  - id: "Paper XII–XIII"
    title: "5D Tangherlini PBH Evaporation, Euclidean Tunneling & Catalyzed Bounce"
    status: "Forthcoming"
    url: ""
  - id: "Paper XIV"
    title: "Complex Time, Exact 4D KSW Allowability & Brane Vibrations"
    status: "Unified"
    url: ""
  - id: "Paper XV+"
    title: "Coupled Two-Shell Turnaround Trajectories & Dark Bubble Ringdown Damping"
    status: "In Progress"
    url: ""
---

## Research Motivation & Integrity Standard

This ongoing theoretical physics program explores a **5-dimensional concentric-shell braneworld cosmology**—rigorously stress-testing its bulk geometry, effective 4D gravity, cosmological parameter bounds, and quantum-gravity consistency. Every manuscript enforces a strict three-way epistemic separation between:
1. **Exact analytical derivations**,
2. **Reproducible numerical ODE & nested-sampling evaluations** (with verbatim Python verification scripts archived per paper), and
3. **Explicitly labeled open quantum-gravity conjectures**.

## Unified Architecture — Option A (Pure Monotonic Dark Bubble)

Following a full cross-series audit and unification of Papers I–XIV, the entire framework is anchored to a **Pure Monotonic Dark Bubble** embedding ($\epsilon_- = \epsilon_+ = +1$, $L_- < L_+$) in an $\mathrm{AdS}_5$-Schwarzschild bulk, eliminating legacy $\mathbb{Z}_2$ Randall–Sundrum II inconsistencies:

$$
ds_5^2 = -A_\pm(R)\,c^2 dT^2 + \frac{dR^2}{A_\pm(R)} + R^2 d\Omega_3^2, \qquad A_\pm(R) = 1 + \frac{R^2}{L_\pm^2} - \frac{\mu_\pm}{R^2}
$$

Induced 4D Newton gravity is mediated by bulk graviton bending across the vacuum step $\Delta L_1 = L_+ - L_-$:

$$
G_4 = \frac{2 G_5}{L_+ - L_-}, \qquad \sigma_{\mathrm{DB}} = \frac{3 c^2}{4\pi G_4 L_+ L_-}
$$

where the vacuum step $\Delta L_1$ cancels identically from the critical Dark Bubble brane tension $\sigma_{\mathrm{DB}}$.

## Fiducial Option A Benchmark Scales

| Quantity | Formula (Option A) | Fiducial Value |
| :--- | :--- | :--- |
| Exterior / Interior $\mathrm{AdS}_5$ radii | $L_+$, $L_- = (1 - \eta_1)L_+$ ($\eta_1 = 0.10$) | $10.0\,\mu\mathrm{m}$, $9.0\,\mu\mathrm{m}$ (clears Lee 2020 $1/r^3$ bound) |
| 5D gravitational constant | $G_5 = \frac{1}{2}(L_+ - L_-)G_4$ | $3.34 \times 10^{-17}\,\mathrm{m^4\,kg^{-1}\,s^{-2}}$ |
| 5D Planck scale | $\ell_5 = (\hbar G_5/c^3)^{1/3}$, $m_5 c^2$ | $5.07 \times 10^{-26}\,\mathrm{m}$ ($3.89 \times 10^9\,\mathrm{GeV}$) |
| Critical Dark Bubble tension | $\sigma_{\mathrm{DB}} = 3c^2/(4\pi G_4 L_+ L_-)$ | $3.57 \times 10^{36}\,\mathrm{kg\,m^{-3}}$ |
| Brane-bending stiffness scale | $f = \hbar c / (\hbar / (\sigma_{\mathrm{DB}}c))^{1/4}$ | $11.14\,\mathrm{TeV}$ |
| $4\mathrm{D}\leftrightarrow 5\mathrm{D}$ BH crossover | $M_{4\to 5} = 2 G_5 c^2 / (3\pi G_4^2)$ | $1.43 \times 10^{20}\,\mathrm{kg}$ ($r_H = 0.212\,\mu\mathrm{m}$) |
| Closed-shell curvature radius | $R_0 = c / (H_0\sqrt{|\Omega_k|})$ | $21.174\,\mathrm{Gpc}$ ($H_0 = 68.76$, $\Omega_k = -0.0424$) |

## Key Analytical Results Verified in Code

All 40 automated unit tests in the verified Option A theory module (`onion5d.theory.dark_bubble`) enforce internal mathematical consistency across the series, including:
- **Birkhoff-Compliant Two-Shell No-Collision Bound:** Concentric Shell 2 survives collision-free with zero runaway Weyl radiation for $\eta_2 \ge 0.80$ ($f_{\mathrm{DM}} = 1$, $R_2/R_1 \approx 0.72\text{--}0.81$ today).
- **Thawing Turnaround Dynamics (Fork 1):** Exact Friedmann-closed evolution (residual $< 4\times 10^{-10}$) yields $w_a = -0.212$, $R_{\max} = 69.8\,\mathrm{Gpc}$, and $\Delta\tau_{\mathrm{turn}} = 28.6\,\mathrm{Gyr}$.
- **Exact 4D KSW Allowability:** Complex-time contour verification across closed-$S^3$ horizon birth satisfies $\max\Sigma_{\mathrm{KSW}}^{\mathrm{4D}} = 0.995 < 1$.
