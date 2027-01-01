/* ============================================================
   SAVERA BOTÁNICO — main.js
   Interacciones: cursor, tilt 3D, visor 360, partículas,
   slider, acordeones, formulario, reveal al scroll
   ============================================================ */
(() => {
  "use strict";

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const prefersReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader ---------- */
  const preloader = $("#preloader");
  const hidePreloader = () => preloader?.classList.add("is-done");
  if (document.readyState === "complete") setTimeout(hidePreloader, 600);
  else window.addEventListener("load", () => setTimeout(hidePreloader, 600));
  setTimeout(hidePreloader, 3500); // red de seguridad

  /* ---------- Año dinámico ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header: sombra + auto-ocultar + activo ---------- */
  const header = $("#header");
  let lastY = 0;
  const onScrollHeader = () => {
    const y = scrollY;
    const menuOpen = header?.classList.contains("is-menu-open");
    header?.classList.toggle("is-scrolled", y > 24);
    // Con el menú abierto el header nunca se auto-oculta (rompería el nav fixed)
    if (menuOpen) header?.classList.remove("is-hidden");
    else if (y > 420 && y > lastY + 4) header?.classList.add("is-hidden");
    else if (y < lastY - 4 || y < 420) header?.classList.remove("is-hidden");
    lastY = y;
  };
  addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Barra de progreso de lectura ---------- */
  const progress = $("#scrollProgress");
  if (progress) {
    let ticking = false;
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.min(100, (scrollY / max) * 100) : 0;
      progress.style.width = pct + "%";
      ticking = false;
    };
    addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(updateProgress); ticking = true; }
    }, { passive: true });
    addEventListener("resize", updateProgress);
    updateProgress();
  }

  // Enlace activo según sección visible
  const sections = $$("main section[id]");
  const navLinks = $$(".nav__link");
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(l => l.classList.toggle("is-active", l.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach(s => spy.observe(s));

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger");
  const nav = $("#nav");
  const closeNav = () => {
    burger?.setAttribute("aria-expanded", "false");
    nav?.classList.remove("is-open");
    header?.classList.remove("is-menu-open");
    document.body.style.overflow = "";
    onScrollHeader();
  };
  const openNav = () => {
    burger?.setAttribute("aria-expanded", "true");
    nav?.classList.add("is-open");
    header?.classList.add("is-menu-open");
    document.body.style.overflow = "hidden";
  };
  burger?.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    open ? closeNav() : openNav();
  });
  $$(".nav a").forEach(a => a.addEventListener("click", closeNav));
  addEventListener("keydown", e => e.key === "Escape" && closeNav());
  // Al cambiar a escritorio, cierra el menú si quedó abierto
  addEventListener("resize", () => { if (innerWidth > 920) closeNav(); });

  /* ---------- Cursor personalizado ---------- */
  const cursor = $(".cursor");
  if (cursor && matchMedia("(pointer: fine)").matches && !prefersReduced) {
    const dot = $(".cursor__dot", cursor);
    const ring = $(".cursor__ring", cursor);
    let mx = -100, my = -100, rx = -100, ry = -100;

    addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener("mousedown", () => cursor.classList.add("is-down"));
    addEventListener("mouseup", () => cursor.classList.remove("is-down"));

    const HOVERABLE = "a, button, input, select, textarea, [data-tilt], .viewer__frame";
    document.addEventListener("mouseover", e => {
      cursor.classList.toggle("is-hover", !!e.target.closest(HOVERABLE));
    });

    const loop = () => {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Reveal al scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if (prefersReduced) revealEls.forEach(el => el.classList.add("is-visible"));
  else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: .14, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(el => io.observe(el));
  }

  /* ---------- Tilt 3D (hero + tarjetas) ---------- */
  if (!prefersReduced && matchMedia("(pointer: fine)").matches) {
    $$("[data-tilt], #heroTilt").forEach(el => {
      const max = parseFloat(el.dataset.tiltMax || el.dataset.tiltStrength || 10);
      const inner = el.querySelector(".tilt__inner") || el;

      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        inner.style.transform =
          `rotateY(${px * max * 2}deg) rotateX(${-py * max * 2}deg) translateZ(0)`;
        el.style.setProperty("--mx", `${(px + .5) * 100}%`);
        el.style.setProperty("--my", `${(py + .5) * 100}%`);
      });
      el.addEventListener("mouseleave", () => {
        inner.style.transform = "rotateY(0deg) rotateX(0deg)";
      });
    });
  }

  /* ---------- Frasco del hero: gira solo 360° ---------- */
  const heroStack = $(".stage__stack");
  if (heroStack) {
    const frames = $$(".stage__img", heroStack);
    let hf = 0;
    if (frames.length > 1 && !prefersReduced) {
      // precarga las vistas para que el cruce sea instantáneo
      frames.forEach(im => { const p = new Image(); p.src = im.src; });
      setInterval(() => {
        frames[hf].classList.remove("is-active");
        hf = (hf + 1) % frames.length;
        frames[hf].classList.add("is-active");
      }, 1600);
    }
  }

  /* ---------- Visor 360° ---------- */
  const frame = $("#viewerFrame");
  if (frame) {
    const imgs = $$(".viewer__img", frame);
    const dots = $$(".viewer__angles li");
    const hint = $("#viewerHint");
    const N = imgs.length;
    let idx = 0, auto = true, dragging = false, startX = 0, startIdx = 0;

    const show = i => {
      idx = ((i % N) + N) % N;
      imgs.forEach((im, k) => im.classList.toggle("is-active", k === idx));
      dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
    };

    // Rotación automática suave (siempre vuelve tras dejar de interactuar)
    let autoTimer = null, resumeTimer = null;
    const startAuto = () => {
      if (prefersReduced) return;
      clearInterval(autoTimer);
      autoTimer = setInterval(() => { if (auto && !dragging) show(idx + 1); }, 2600);
    };
    const scheduleResume = () => {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { auto = true; startAuto(); }, 5000);
    };
    startAuto();

    const stopAuto = () => {
      auto = false;
      clearInterval(autoTimer);
      hint?.classList.add("is-gone");
      scheduleResume(); // gira solo otra vez a los 5 s
    };

    frame.addEventListener("pointerdown", e => {
      dragging = true; startX = e.clientX; startIdx = idx;
      frame.classList.add("is-dragging");
      frame.setPointerCapture(e.pointerId);
      stopAuto();
    });
    frame.addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const step = Math.round(dx / 70); // 70px por cuadro
      show(startIdx + step);
    });
    const endDrag = () => { dragging = false; frame.classList.remove("is-dragging"); };
    frame.addEventListener("pointerup", endDrag);
    frame.addEventListener("pointercancel", endDrag);

    dots.forEach(d => d.querySelector("button").addEventListener("click", () => {
      stopAuto();
      show(parseInt(d.dataset.goto, 10));
    }));

    // Pausa auto-rotación cuando no está en pantalla
    new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) { if (auto) startAuto(); }
        else clearInterval(autoTimer);
      });
    }, { threshold: .3 }).observe(frame);
  }

  /* ---------- Partículas del hero (polen dorado) ---------- */
  const canvas = $("#particles");
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let w, h, parts = [], raf = null, visible = true;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(70, Math.round(w / 18));
      parts = Array.from({ length: count }, () => spawn(true));
    };

    const spawn = (init = false) => ({
      x: Math.random() * w,
      y: init ? Math.random() * h : h + 10,
      r: Math.random() * 2.2 + .6,
      vx: (Math.random() - .5) * .25,
      vy: -(Math.random() * .35 + .12),
      a: Math.random() * .5 + .15,
      gold: Math.random() > .55,
      ph: Math.random() * Math.PI * 2
    });

    const draw = t => {
      ctx.clearRect(0, 0, w, h);
      parts.forEach(p => {
        p.x += p.vx + Math.sin(t / 1400 + p.ph) * .18;
        p.y += p.vy;
        if (p.y < -12 || p.x < -12 || p.x > w + 12) Object.assign(p, spawn());
        const tw = .7 + Math.sin(t / 500 + p.ph) * .3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(216,164,18,${p.a * tw})`
          : `rgba(11,122,75,${p.a * tw})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };

    resize();
    addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);

    // Pausar cuando el hero no es visible (ahorro)
    new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting && !raf) raf = requestAnimationFrame(draw);
        else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = null; }
      });
    }).observe(canvas);
  }

  /* ---------- Contadores ---------- */
  const counters = $$("[data-count]");
  if (counters.length) {
    const cio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        cio.unobserve(el);
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || "";
        if (prefersReduced) { el.textContent = target + suffix; return; }
        const dur = 1500, t0 = performance.now();
        const tick = now => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: .5 });
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- Parallax en galería ---------- */
  const parallaxEls = $$("[data-parallax]");
  if (parallaxEls.length && !prefersReduced) {
    let ticking = false;
    const run = () => {
      const vh = innerHeight;
      parallaxEls.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const speed = parseFloat(el.dataset.parallax);
        const offset = (r.top + r.height / 2 - vh / 2) * speed;
        el.style.setProperty("--py", `${offset}px`);
        el.style.translate = `0 ${offset}px`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(run); ticking = true; }
    }, { passive: true });
    run();
  }

  /* ---------- Acordeón (ingredientes + FAQ) ---------- */
  const setupAccordion = (itemSel, btnSel, bodySel, exclusive = false) => {
    $$(itemSel).forEach(item => {
      const btn = $(btnSel, item);
      btn?.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        if (exclusive) {
          $$(itemSel).forEach(o => {
            o.classList.remove("is-open");
            $(btnSel, o)?.setAttribute("aria-expanded", "false");
          });
        }
        if (!isOpen || !exclusive) {
          item.classList.toggle("is-open", !isOpen);
          btn.setAttribute("aria-expanded", String(!isOpen));
        }
      });
    });
  };
  setupAccordion(".ing__item", ".ing__btn", ".ing__body", true);
  setupAccordion(".acc__item", ".acc__btn", ".acc__body", true);

  /* ---------- Formulario de contacto ---------- */
  const form = $("#contactForm");
  if (form) {
    const ok = $("#formOk");
    const validate = field => {
      const input = $("input, select, textarea", field);
      if (!input) return true;
      let valid = input.checkValidity();
      if (input.name === "message") valid = valid && input.value.trim().length >= 10;
      field.classList.toggle("is-invalid", !valid);
      return valid;
    };

    $$(".field", form).forEach(f => {
      const input = $("input, select, textarea", f);
      input?.addEventListener("blur", () => validate(f));
      input?.addEventListener("input", () => {
        if (f.classList.contains("is-invalid")) validate(f);
      });
    });

    form.addEventListener("submit", e => {
      e.preventDefault();
      const fields = $$(".field", form);
      const allValid = fields.map(validate).every(Boolean);
      if (!allValid) {
        $(".field.is-invalid input, .field.is-invalid select, .field.is-invalid textarea", form)?.focus();
        return;
      }
      const btn = $('button[type="submit"]', form);
      btn.disabled = true;
      btn.style.opacity = ".7";
      btn.firstChild.textContent = " Enviando… ";
      setTimeout(() => {
        ok.hidden = false;
        form.reset();
        btn.disabled = false;
        btn.style.opacity = "";
        btn.firstChild.textContent = " Enviar mensaje ";
        ok.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 900);
    });
  }

  /* ---------- Smooth scroll con offset del header ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener("click", e => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + scrollY - 68;
      scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
      history.pushState(null, "", id);
    });
  });
})();
