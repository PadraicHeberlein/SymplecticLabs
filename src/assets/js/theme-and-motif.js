(function () {
  // 1. Light / Dark theme toggle
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("symplectic-theme", next);
      } catch (e) {}
      window.dispatchEvent(new CustomEvent("symplectic-theme-change", { detail: { theme: next } }));
    });
  }

  // 2. Domain filter on /projects/
  const filterButtons = document.querySelectorAll("[data-filter-domain]");
  const projectCards = document.querySelectorAll("[data-project-domain]");
  if (filterButtons.length && projectCards.length) {
    const applyFilter = (domain) => {
      filterButtons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.filterDomain === domain);
      });
      projectCards.forEach((card) => {
        const cardDomain = card.dataset.projectDomain;
        const show = domain === "all" || cardDomain === domain;
        card.style.display = show ? "" : "none";
      });
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const domain = btn.dataset.filterDomain;
        applyFilter(domain);
        const url = new URL(window.location.href);
        if (domain === "all") url.searchParams.delete("domain");
        else url.searchParams.set("domain", domain);
        window.history.replaceState({}, "", url.toString());
      });
    });

    // Honor initial ?domain= query param
    const initial = new URLSearchParams(window.location.search).get("domain");
    if (initial) applyFilter(initial);
  }

  // 3. Holomorphic Conformal-Symplectic Foliation Hero Motif
  // Renders orthogonal Apollonian level sets of w(z) = ln((z - a) / (z + a)):
  //   Re(w) = const -> Hamiltonian potential circles around +/-a
  //   Im(w) = const -> Orthogonal conformal flow arcs connecting the two topological poles
  const heroCanvas = document.getElementById("conformal-hero-canvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let phase = 0;
    let rafId = null;

    function drawMotif() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = heroCanvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w < 10 || h < 10) return;

      if (heroCanvas.width !== Math.round(w * dpr) || heroCanvas.height !== Math.round(h * dpr)) {
        heroCanvas.width = Math.round(w * dpr);
        heroCanvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const cyan = isLight ? "rgba(2, 132, 199, 0.14)" : "rgba(34, 211, 238, 0.15)";
      const copper = isLight ? "rgba(180, 83, 9, 0.12)" : "rgba(245, 158, 11, 0.13)";
      const poleColor = isLight ? "rgba(2, 132, 199, 0.32)" : "rgba(34, 211, 238, 0.42)";

      // Place conformal dipole center on the right side of the hero for clean typography readability
      const cx = w * 0.74;
      const cy = h * 0.52;
      const a = Math.min(w, h) * 0.24;
      const rot = -0.22 + Math.sin(phase * 0.35) * 0.04;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      // Family 1: Re(w) = u = const (Apollonian circles enclosing +/- a)
      // Center at (a * coth(u), 0), radius a / |sinh(u)|
      ctx.strokeStyle = cyan;
      ctx.lineWidth = 1;
      const uVals = [-1.75, -1.35, -1.0, -0.7, -0.45, -0.24, 0.24, 0.45, 0.7, 1.0, 1.35, 1.75];
      for (const uBase of uVals) {
        const u = uBase + (uBase > 0 ? 1 : -1) * Math.sin(phase) * 0.025;
        const sh = Math.sinh(u);
        const ch = Math.cosh(u);
        const r = Math.abs(a / sh);
        const x0 = a * (ch / sh);
        ctx.beginPath();
        ctx.arc(x0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Vertical symmetry axis u = 0
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(0, h);
      ctx.stroke();

      // Family 2: Im(w) = v = const (orthogonal conformal circles passing through -a and +a)
      // Center at (0, a * cot(v)), radius a / |sin(v)|
      ctx.strokeStyle = copper;
      ctx.lineWidth = 1;
      const nV = 12;
      for (let i = 1; i < nV; i++) {
        const v = (i / nV) * Math.PI + Math.cos(phase * 0.7) * 0.012;
        const s = Math.sin(v);
        if (Math.abs(s) < 0.06) continue;
        const y0 = a * (Math.cos(v) / s);
        const r = Math.abs(a / s);
        ctx.beginPath();
        ctx.arc(0, y0, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Real axis connecting poles
      ctx.beginPath();
      ctx.moveTo(-w, 0);
      ctx.lineTo(w, 0);
      ctx.stroke();

      // Mark the two topological branch poles z = +/- a
      for (const sx of [-a, a]) {
        ctx.beginPath();
        ctx.arc(sx, 0, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = poleColor;
        ctx.fill();
      }

      ctx.restore();
    }

    function tick() {
      phase += 0.008;
      drawMotif();
      rafId = window.requestAnimationFrame(tick);
    }

    drawMotif();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", drawMotif);
    window.addEventListener("symplectic-theme-change", drawMotif);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    });
  }
})();
