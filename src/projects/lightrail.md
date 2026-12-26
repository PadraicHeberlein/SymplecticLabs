---
title: "LightRail — Zero-Dependency C++20 Ray Tracing Engine"
subtitle: "A first-principles CPU ray tracer built with standard C++20 alone — handwritten linear algebra, optics, .obj parsing, and raw binary image encoders."
summary: "Lightweight, zero-dependency C++20 ray tracing engine featuring Möller–Trumbore triangle intersections, dielectric Fresnel/Schlick refraction, thin-lens depth of field, and multithreaded scanlines."
domain: "Math & Physics"
status: "Complete"
featured: true
order: 3
year: "2025–2026"
heroImage: "/assets/img/lightrail-render.png"
heroAlt: "LightRail C++20 ray tracer rendered scene showing reflective and refractive spheres over a procedural plane"
heroCaption: "Direct CPU render produced by LightRail with zero external graphics or image libraries."
stack:
  - C++20
  - CMake
  - std::thread
  - Optics / Linear Algebra
  - Raw BMP / PPM
tags:
  - ray-tracing
  - computer-graphics
  - first-principles
  - cpp20
sourceNote: "Built in C++20 with PaddyMath submodule integration and unit-tested math foundation."
consultingRelevance: "Highlights clean C++20 architecture, hot-path numerical optimization, multithreaded CPU scheduling, and zero-dependency systems engineering."
---

## Overview

**LightRail** is a zero-dependency, modern C++20 ray tracing engine built completely from first mathematical principles—no OpenGL, Vulkan, DirectX, GLM, or external image codecs. Originally ported from an undergraduate 3D linear algebra library in C#, it separates strict mathematical contracts, unit tests, and rendering stages into a clean static library (`liblightrail_core.a`) and demo executable.

## Core Mathematics & Optics

### Parametric Rays & Analytical Intersections
Every primary and secondary ray follows $P(t) = O + t\mathbf{D}$ with custom `Vec3`, `Point3`, and `Mat3` primitives (Euler rotation generators, adjugate/determinant matrix inversion, reflection, and refraction). Supported geometry includes:
- **Planes** with analytical ray-plane hits and procedural 2D checkerboard shading.
- **Spheres** via exact quadratic discriminant roots.
- **Triangles & `.obj` Meshes** via a handwritten Wavefront `.obj` parser with automatic $n$-gon fan triangulation and fast **Möller–Trumbore** barycentric intersection testing.

### Illumination, Fresnel & Thin-Lens Camera
LightRail implements Whitted-style recursive shading combining **Blinn–Phong** lighting, specular mirror bounces, and dielectric glass/water refraction obeying **Snell's Law** with **Schlick's Fresnel approximation**:

$$
R(\theta) = R_0 + (1 - R_0)(1 - \cos\theta)^5, \qquad R_0 = \left(\frac{n_1 - n_2}{n_1 + n_2}\right)^2
$$

Lighting supports point, directional, and stochastic area lights for soft penumbrae. The perspective camera models sub-pixel jittered **SSAA** anti-aliasing and thin-lens **defocus blur** (aperture & focal plane sampling).

## Multithreaded Execution & Raw Serialization
Scanlines are dispatched across available hardware threads using standard `std::thread`, and floating-point RGB buffers are gamma-corrected and written directly to disk via handwritten binary **24-bit Windows BMP** (with header packing and 4-byte row alignment) and **Netpbm PPM** (`P6`/`P3`) encoders.

```bash
cmake -B build -S .
cmake --build build
./build/test_math   # Verify linear algebra & optics contracts
./build/lightrail   # Render demo scene to BMP/PPM
```
