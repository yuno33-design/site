(function () {
  "use strict";

  const html = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme === "light" ? "light" : "dark");
    try {
      localStorage.setItem("svt-theme", theme);
    } catch (_) {}
  }

  function initTheme() {
    let t = null;
    try {
      t = localStorage.getItem("svt-theme");
    } catch (_) {}
    if (t === "light" || t === "dark") applyTheme(t);
    else applyTheme(prefersDark.matches ? "dark" : "light");

    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const cur = html.getAttribute("data-theme") === "light" ? "light" : "dark";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }
    prefersDark.addEventListener("change", (e) => {
      try {
        if (!localStorage.getItem("svt-theme")) applyTheme(e.matches ? "dark" : "light");
      } catch (_) {
        applyTheme(e.matches ? "dark" : "light");
      }
    });
  }

  /* --- Scroll reveal --- */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-visible");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* --- Lightbox --- */
  function initLightbox() {
    const dialog = document.getElementById("lightbox");
    const img = document.getElementById("lightbox-img");
    const closeBtn = document.getElementById("lightbox-close");
    if (!dialog || !img) return;

    function openLightbox(src, alt) {
      img.src = src;
      img.alt = alt || "Document agrandi";
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      dialog.close();
      img.src = "";
      document.body.style.overflow = "";
    }

    document.querySelectorAll(".zoomable").forEach((el) => {
      el.addEventListener("click", () => {
        const full = el.getAttribute("data-full");
        const innerImg = el.querySelector("img");
        const src = full || (innerImg && innerImg.getAttribute("src")) || "";
        const fromImg = innerImg ? innerImg.getAttribute("alt") : "";
        const fromAria = el.getAttribute("aria-label");
        const alt = (fromImg && fromImg.trim()) || fromAria || "";
        if (src) openLightbox(src, alt);
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dialog.open) closeLightbox();
    });
  }

  /* --- Hero tilt (respect reduced motion) --- */
  function initTilt() {
    const wrap = document.querySelector(".tilt");
    const target = wrap && wrap.querySelector(".hero-cover-btn");
    if (!wrap || !target) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches || window.innerWidth < 900) return;

    let raf = 0;
    wrap.addEventListener("mousemove", (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = wrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const rx = (-py * 10).toFixed(2);
        const ry = (px * 12).toFixed(2);
        target.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
      });
    });
    wrap.addEventListener("mouseleave", () => {
      target.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }

  /* --- Skip link --- */
  function initSkip() {
    const btn = document.getElementById("skip-to-main");
    const main = document.getElementById("main");
    if (!btn || !main) return;
    btn.addEventListener("click", () => {
      main.setAttribute("tabindex", "-1");
      main.focus();
    });
  }

  /* --- Canvas background --- */
  function initCanvas() {
    const c = document.getElementById("neural-bg");
    if (!c || !c.getContext) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mqReduce.matches) return;

    let w = 0;
    let h = 0;
    const nodes = [];
    const NODE_N = 42;

    function resize() {
      w = c.width = Math.floor(window.innerWidth * window.devicePixelRatio);
      h = c.height = Math.floor(window.innerHeight * window.devicePixelRatio);
      c.style.width = window.innerWidth + "px";
      c.style.height = window.innerHeight + "px";
      nodes.length = 0;
      for (let i = 0; i < NODE_N; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
        });
      }
    }

    function step() {
      const theme = html.getAttribute("data-theme") === "light";
      ctx.clearRect(0, 0, w, h);
      const lineCol = theme ? "rgba(13,148,136,0.12)" : "rgba(94,234,212,0.08)";
      const dotCol = theme ? "rgba(13,148,136,0.35)" : "rgba(167,139,250,0.25)";

      nodes.forEach((n) => {
        n.x += n.vx * window.devicePixelRatio;
        n.y += n.vy * window.devicePixelRatio;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < 220 * window.devicePixelRatio) {
            ctx.strokeStyle = lineCol;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.globalAlpha = 1 - d / (220 * window.devicePixelRatio);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
      nodes.forEach((n) => {
        ctx.fillStyle = dotCol;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.2 * window.devicePixelRatio, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(step);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(step);
  }

  initTheme();
  initReveal();
  initLightbox();
  initTilt();
  initSkip();
  initCanvas();
})();
