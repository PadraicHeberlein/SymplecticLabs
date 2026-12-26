---
title: "Why SymplecticLabs Uses a Bipolar Holomorphic Foliation"
summary: "How the orthogonal circles of w(z) = ln((z - a)/(z + a)) unify RF Möbius conformal mappings, complex topology, and Hamiltonian symplectic flows."
domain: "Math & Physics"
date: 2026-12-26
---

RF engineers spend half their lives on a **Smith chart**—which is secretly a Möbius conformal transformation mapping the right half-plane of normalized complex impedance $Z = R + jX$ onto the unit reflection-coefficient disk $\Gamma = (Z - 1)/(Z + 1)$.

For the visual identity of **SymplecticLabs**, I wanted something rooted in that exact geometric lineage—conformal mappings, manifolds, and complex topology—without pasting a literal cliché Smith chart into the header.

## The Holomorphic Dipole Map

Consider the complex logarithmic dipole map with two simple topological poles at $z = \pm a$:

$$
w(z) = u(x,y) + i\,v(x,y) = \ln\!\left(\frac{z - a}{z + a}\right)
$$

Because $w(z)$ is holomorphic on $\mathbb{C} \setminus \{-a, +a\}$, its real and imaginary parts obey the Cauchy–Riemann equations:

$$
\frac{\partial u}{\partial x} = \frac{\partial v}{\partial y}, \qquad \frac{\partial u}{\partial y} = -\frac{\partial v}{\partial x} \implies \nabla u \cdot \nabla v = 0
$$

## Three Structures in One Simple Figure

1. **Conformal Geometry:** Level sets $u(x,y) = \text{const}$ form one family of Apollonian circles enclosing the poles $\pm a$, while $v(x,y) = \text{const}$ form the orthogonal family of circular arcs passing directly through both poles.
2. **Symplectic Hamiltonian Flow:** Endow $\mathbb{C} \cong \mathbb{R}^2$ with the canonical symplectic 2-form $\omega = dx \wedge dy$. Treating $H(x,y) = u(x,y)$ as a Hamiltonian generates the symplectic vector field $X_H = (\partial_y u, -\partial_x u) = (-\partial_x v, -\partial_y v) = -\nabla v$, whose integral curves are the exact level sets of $u$ while $\nabla u$ traces the conjugate curves of $v$.
3. **Complex Topology:** Encircling $+a$ shifts $\operatorname{Im} w$ by $+2\pi$ while encircling $-a$ shifts it by $-2\pi$, visibly exhibiting opposite winding numbers on a punctured plane.

The animated canvas behind the [SymplecticLabs homepage](/) evaluates these exact Apollonian circle centers $x_0 = a\coth u$ and $y_0 = a\cot v$ directly in analytical closed form—using only a few dozen stroke calls at 60 fps.
