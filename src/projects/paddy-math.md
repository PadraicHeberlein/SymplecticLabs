---
title: "PaddyMath — Cross-Architecture C++20 Math Library"
subtitle: "From 8-bit microcontrollers to 64-bit workstations: architecture-dispatched numerical kernels and vector-space unified transcendentals."
summary: "Portable, high-precision C++20/C mathematical library engineered for x86, ARM, RISC-V, and MIPS with word/endian independence and unified algebraic Taylor-series transcendentals."
domain: "Math & Physics"
status: "Active"
featured: true
order: 2
year: "2024–Present"
stack:
  - C++20
  - C
  - CMake
  - ARM / RISC-V / x86
  - Numerical Analysis
tags:
  - linear-algebra
  - numerical-methods
  - cross-platform
  - embedded-math
sourceNote: "Active core library backing LightRail and internal numerical/embedded tools."
consultingRelevance: "Directly supports deterministic, zero-bloat math and DSP libraries on constrained embedded targets (ARM Cortex-M, RP2350, RISC-V) and high-throughput C++20 pipelines."
---

## Architecture & Goals

**PaddyMath** is designed as a clean, modular mathematical foundation that scales seamlessly from bare-metal embedded microcontrollers to 64-bit desktop and scientific computing environments—without locking into platform-specific vendor SDKs.

### Low-Level Engineering Requirements
- **Modern C++20 Core with C ABI Interoperability:** Clean C++20 templates paired with stable C entry points for embedded and FFI consumers.
- **Universal ISA Support:** Architected to dispatch optimized kernels cleanly across **x86/x86-64**, **ARM / Cortex-M**, **RISC-V**, and **MIPS** without altering high-level mathematical call sites.
- **Word-Size & Endian Independence:** Explicit fixed-width types and portable bit-level operations across 32-bit and 64-bit, little-endian and big-endian memory layouts.

## Algebraic Vector-Space Transcendentals

A defining design principle of PaddyMath is treating transcendental evaluation uniformly over normed vector spaces and matrix algebras. Rather than re-implementing separate, ad-hoc approximations for scalars, complex numbers, quaternions, and square matrices, the library abstracts the series term:

$$
\exp(X) = \sum_{n=0}^{N} \frac{X^n}{n!}, \qquad \sin(X) = \sum_{k=0}^{K} \frac{(-1)^k X^{2k+1}}{(2k+1)!}
$$

paired with range reduction / scaling-and-squaring tailored to the underlying algebraic norm $\|X\|$. This allows the same verified convergence logic to drive scalar real math, complex analysis, and matrix Lie-group exponentials.

## Ecosystem Role
PaddyMath serves as the shared numerical foundation across multiple SymplecticLabs projects, including the submodule linear algebra contracts in [LightRail](/projects/lightrail/) and ongoing embedded hardware/accelerator studies (`PaddyMathGPU`).
