---
title: "OrangePeel — 3D Spectral Mesh Compression"
subtitle: "Dimensional reduction of watertight 3D .stl meshes into continuous 1D helical spectral signals using local Lp metrics and Bishop-framed medial splines."
summary: "Deterministic 3D mesh compression CLI that unwraps watertight .stl surfaces into 1D helical FFT signals with local Lp metric adaptation, dual-layer coaxial bores, and watertight manifold reconstruction."
domain: "Math & Physics"
status: "Complete"
featured: true
order: 1
year: "2025–2026"
heroImage: "/assets/img/orangepeel-logo.png"
heroAlt: "OrangePeel 3D Spectral Compression Logo"
heroCaption: "OrangePeel — helical unwrapping of 3D surfaces into compact 1D Fourier spectra."
stack:
  - Python
  - NumPy / SciPy
  - 1D FFT
  - Differential Geometry
  - STL / .ogp
tags:
  - spectral-compression
  - computational-geometry
  - signal-processing
  - cad-meshes
sourceNote: "Source maintained in PaddyMath workspace; public release planned."
consultingRelevance: "Demonstrates applied harmonic analysis, geometry processing, and deterministic numerical compression pipelines transferable to CAD, LiDAR, and embedded telemetry."
---

## Problem & Motivation

Standard triangle-mesh compression treats a 3D surface as a graph of vertices and connectivity tables. **OrangePeel** takes a radically different signal-processing perspective: treat a watertight 3D surface as a continuous 1D helical signal sampled around an adapted central axis, flatten cross-sectional sharp corners into low-frequency modes via a local $L_p$ metric, and compress the resulting stream with a sparse 1D Fast Fourier Transform (FFT).

## Mathematical Formulation

### 1. Bishop-Framed Medial Axis Unwrapping
For straight bodies, rays are cast in cross-sectional planes orthogonal to the $Z$-axis. For tilted, bent, or U-curved geometries, OrangePeel automatically upgrades to a curvature-bounded, rotation-minimizing (**Bishop-framed**) cubic 3D medial spline whenever centerline curvature and spectral compaction gain exceed the minimum description length (MDL) threshold.

### 2. Quadrant-Aligned Local $L_p$ Metric Flattening
On hard-surface CAD parts (cubes, rectangular housings, hexagonal flanges), standard Euclidean ($L_2$) radial sampling produces sharp cusps that require high-frequency Fourier harmonics and trigger Gibbs ringing.

OrangePeel estimates an optimal local metric exponent $\beta = 1/p \in [0, 1]$ across quadrant-aligned 2D sectors by maximizing Parseval $\operatorname{CV}^2$ energy compaction:

$$
r_p(\theta) = r_2(\theta)\,\left(|\cos\theta|^p + |\sin\theta|^p\right)^{1/p}
$$

Two properties make this exact and artifact-free:
- **Hard-surface compaction:** As $p \to \infty$ ($\beta \to 0$), a square cross-section maps to a constant DC radius $r_\infty(\theta) = \text{const}$, compressing to a **single Fourier coefficient** with zero corner rounding.
- **Zero quadrant discontinuity:** Because $|\cos\theta|^p + |\sin\theta|^p = 1$ at every cardinal axis $\theta = k\pi/2$ for all $p \in [1, \infty]$, switching $\beta$ across quadrant boundaries introduces **zero jump discontinuity** in the 1D signal.

### 3. Non-Convex CAD Topologies
- **Dual-Layer Coaxial Bores:** Hollow parts with continuous through-bores are encoded as paired $(r_{\text{in}}, r_{\text{out}})$ spectral channels and reconstructed as watertight genus-1 annular manifolds.
- **Recessed Axial Endcaps:** Blind top or bottom pockets encode a sparse 1D-FFT polar endcap depth-map stitched cleanly onto the helical rim.

## The `.ogp` Archive Pipeline

```bash
# Compress a watertight STL mesh with auto medial axis & local Lp metric
python orangepeel.py compress part.stl part.ogp --ratio 0.05

# Decompress with bilateral crease refinement & QEM triangle-budget decimation
python orangepeel.py decompress part.ogp part_reconstructed.stl --refine 3 --decimate
```

The `zlib`-compressed `.ogp` payload stores only active channels: spatial bounds and spiral grid dimensions, sparse `uint32` frequency indices and `complex64` Fourier coefficients, `float32` per-winding volume preservation envelopes, local $\beta = 1/p$ maps, and optional curved-axis, inner-bore, or endcap channels.

## Reconstruction & Post-Processing
Decompression maps reconstructed $L_p$ radii back to Euclidean $\mathbb{R}^3$, enforces per-winding volume preservation, stitches a guaranteed watertight manifold, and supports optional **Taubin smoothing**, **bilateral normal + QEM facet refinement** (snapping vertices onto sharp creases), and manifold-safe QEM edge-collapse decimation back to the original triangle count.
