/* =========================================
   AMAREE WILLIAMS — ELITE CAREER WEBSITE
   File: script.js
   Role: Premium motion, scroll, reveal, and UI polish
========================================= */

(() => {
  const onReady = (fn) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  };

  onReady(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const header = document.querySelector(".site-header");
    const hero = document.querySelector(".hero");
    const heroBgImg = document.querySelector(".hero-bg img");
    const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
    const sectionTargets = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    /* =========================
       SMALL UTILS
    ========================= */
    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

    const getHeaderOffset = () => {
      const height = header ? header.offsetHeight : 0;
      return height + 12;
    };

    const smoothScrollTo = (target) => {
      if (!target) return;
      const top =
        target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();

      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    };

    const injectRuntimeStyles = () => {
      const style = document.createElement("style");
      style.textContent = `
        .site-header.is-scrolled {
          background: rgba(4, 10, 16, 0.82);
          box-shadow: 0 16px 36px rgba(0, 0, 0, 0.18);
          border-bottom-color: rgba(255, 255, 255, 0.08);
        }

        .site-nav a.is-current {
          color: #ffffff !important;
          background: rgba(255, 255, 255, 0.08);
          box-shadow: inset 0 0 0 1px rgba(122, 215, 255, 0.18);
        }

        .progress-bar {
          position: absolute;
          left: 0;
          bottom: 0;
          height: 2px;
          width: 0%;
          background: linear-gradient(90deg, #37c2ff 0%, #93ffbf 100%);
          box-shadow: 0 0 24px rgba(55, 194, 255, 0.4);
          pointer-events: none;
          z-index: 2;
        }

        .hero-copy,
        .hero-panel {
          will-change: transform;
        }

        .gallery-card.is-loaded img {
          animation: mediaFadeIn 700ms ease both;
        }

        @keyframes mediaFadeIn {
          from {
            opacity: 0;
            transform: scale(1.03);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `;
      document.head.appendChild(style);
    };

    injectRuntimeStyles();

    /* =========================
       HEADER PROGRESS BAR
    ========================= */
    let progressBar = null;

    const createProgressBar = () => {
      if (!header) return;
      progressBar = document.createElement("div");
      progressBar.className = "progress-bar";
      header.appendChild(progressBar);
    };

    createProgressBar();

    const updateProgressBar = () => {
      if (!progressBar) return;
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = `${clamp(progress, 0, 100)}%`;
    };

    /* =========================
       SMOOTH ANCHOR SCROLL
    ========================= */
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;

        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        smoothScrollTo(target);

        const id = target.getAttribute("id");
        if (id) {
          history.replaceState(null, "", `#${id}`);
        }
      });
    });

    /* =========================
       REVEAL ON SCROLL
    ========================= */
    const revealElements = document.querySelectorAll(".reveal");

    if (prefersReducedMotion) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        {
          threshold: 0.14,
          rootMargin: "0px 0px -8% 0px",
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }

    /* =========================
       ACTIVE NAV SECTION STATE
    ========================= */
    const setActiveNavLink = () => {
      if (!sectionTargets.length || !navLinks.length) return;

      const scrollMid = window.scrollY + getHeaderOffset() + window.innerHeight * 0.22;
      let currentId = "";

      sectionTargets.forEach((section) => {
        const top = section.offsetTop;
        const bottom = top + section.offsetHeight;
        if (scrollMid >= top && scrollMid < bottom) {
          currentId = section.id;
        }
      });

      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("is-current", isCurrent);
        link.setAttribute("aria-current", isCurrent ? "page" : "false");
      });
    };

    /* =========================
       SCROLLED HEADER STATE
    ========================= */
    const updateHeaderState = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };

    /* =========================
       HERO PARALLAX
    ========================= */
    const heroCopy = document.querySelector(".hero-copy");
    const heroPanel = document.querySelector(".hero-panel");
    const ambientOne = document.querySelector(".ambient-one");
    const ambientTwo = document.querySelector(".ambient-two");

    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;
    let tickingParallax = false;

    const animateHeroParallax = () => {
      currentX += (mouseX - currentX) * 0.08;
      currentY += (mouseY - currentY) * 0.08;

      if (heroCopy) {
        heroCopy.style.transform = `translate3d(${currentX * 10}px, ${currentY * 10}px, 0)`;
      }

      if (heroPanel) {
        heroPanel.style.transform = `translate3d(${currentX * -12}px, ${currentY * -12}px, 0)`;
      }

      if (heroBgImg) {
        heroBgImg.style.transform = `scale(1.04) translate3d(${currentX * -14}px, ${currentY * -14}px, 0)`;
      }

      if (ambientOne) {
        ambientOne.style.transform = `translate3d(${currentX * 24}px, ${currentY * 22}px, 0)`;
      }

      if (ambientTwo) {
        ambientTwo.style.transform = `translate3d(${currentX * -20}px, ${currentY * -24}px, 0)`;
      }

      tickingParallax = false;
    };

    const requestHeroParallax = () => {
      if (tickingParallax || prefersReducedMotion) return;
      tickingParallax = true;
      requestAnimationFrame(animateHeroParallax);
    };

    if (hero && !prefersReducedMotion) {
      hero.addEventListener("mousemove", (event) => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        mouseX = clamp(x, -0.5, 0.5);
        mouseY = clamp(y, -0.5, 0.5);
        requestHeroParallax();
      });

      hero.addEventListener("mouseleave", () => {
        mouseX = 0;
        mouseY = 0;
        requestHeroParallax();
      });
    }

    /* =========================
       SCROLL PARALLAX
    ========================= */
    const handleScrollParallax = () => {
      if (prefersReducedMotion || !hero) return;

      const scrolled = window.scrollY;
      const heroHeight = hero.offsetHeight || 1;
      const progress = clamp(scrolled / heroHeight, 0, 1);

      if (heroBgImg) {
        const y = progress * 36;
        heroBgImg.style.objectPosition = `center calc(24% + ${y}px)`;
      }

      if (ambientOne) {
        ambientOne.style.opacity = `${0.55 - progress * 0.16}`;
      }

      if (ambientTwo) {
        ambientTwo.style.opacity = `${0.55 - progress * 0.18}`;
      }
    };

    /* =========================
       COUNT-UP NUMBERS
    ========================= */
    const statNodes = document.querySelectorAll(
      ".stat-tile h2, .numbers-band h3"
    );

    const parseStatText = (text) => {
      const trimmed = text.trim();
      const numberMatch = trimmed.match(/(\d+(\.\d+)?)/);

      if (!numberMatch) return null;

      const rawNumber = numberMatch[1];
      const value = Number(rawNumber);
      if (Number.isNaN(value)) return null;

      const startIndex = numberMatch.index ?? 0;
      const endIndex = startIndex + rawNumber.length;

      return {
        value,
        decimals: rawNumber.includes(".") ? rawNumber.split(".")[1].length : 0,
        prefix: trimmed.slice(0, startIndex),
        suffix: trimmed.slice(endIndex),
      };
    };

    const animateNumber = (node) => {
      const parsed = parseStatText(node.dataset.originalText || node.textContent);
      if (!parsed) return;

      const { value, decimals, prefix, suffix } = parsed;
      const duration = 1400;
      const startTime = performance.now();

      const formatNumber = (num) =>
        decimals > 0 ? num.toFixed(decimals) : Math.round(num).toString();

      const tick = (now) => {
        const progress = clamp((now - startTime) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = value * eased;

        node.textContent = `${prefix}${formatNumber(current)}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          node.textContent = `${prefix}${formatNumber(value)}${suffix}`;
        }
      };

      requestAnimationFrame(tick);
    };

    statNodes.forEach((node) => {
      node.dataset.originalText = node.textContent.trim();
    });

    if (!prefersReducedMotion) {
      const statsObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateNumber(entry.target);
            observer.unobserve(entry.target);
          });
        },
        {
          threshold: 0.55,
        }
      );

      statNodes.forEach((node) => statsObserver.observe(node));
    }

    /* =========================
       GALLERY IMAGE LOADING POLISH
    ========================= */
    document.querySelectorAll(".gallery-card img").forEach((img) => {
      const card = img.closest(".gallery-card");
      if (!card) return;

      if (img.complete) {
        card.classList.add("is-loaded");
      } else {
        img.addEventListener(
          "load",
          () => {
            card.classList.add("is-loaded");
          },
          { once: true }
        );
      }
    });

    /* =========================
       KEYBOARD ACCESSIBILITY
    ========================= */
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Home" || event.defaultPrevented) return;

      const activeElement = document.activeElement;
      const isTyping =
        activeElement &&
        /input|textarea|select/i.test(activeElement.tagName);

      if (isTyping) return;

      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    /* =========================
       THROTTLED SCROLL + RESIZE
    ========================= */
    let ticking = false;

    const onScrollFrame = () => {
      updateHeaderState();
      updateProgressBar();
      setActiveNavLink();
      handleScrollParallax();
      ticking = false;
    };

    const requestScrollFrame = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    };

    window.addEventListener("scroll", requestScrollFrame, { passive: true });
    window.addEventListener("resize", requestScrollFrame);

    /* =========================
       INITIAL RUN
    ========================= */
    updateHeaderState();
    updateProgressBar();
    setActiveNavLink();
    handleScrollParallax();
  });
})();
