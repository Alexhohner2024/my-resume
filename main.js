(() => {
  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Sticky header state */
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Clock — Bucharest date, time to the second, and UTC offset */
  const clock = document.querySelector("[data-clock]");
  const clockTz = document.querySelector("[data-clock-tz]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Bucharest",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
      timeZoneName: "shortOffset",
    });
    const tick = () => {
      const now = new Date();
      const parts = {};
      fmt.formatToParts(now).forEach((part) => { parts[part.type] = part.value; });
      clock.textContent = `${parts.day} ${parts.month} ${parts.year} · ${parts.hour}:${parts.minute}:${parts.second}`;
      clock.setAttribute("datetime", now.toISOString());
      if (clockTz) clockTz.textContent = (parts.timeZoneName || "GMT+2").replace("GMT", "UTC");
    };
    tick();
    setTimeout(() => {
      tick();
      setInterval(tick, 1000);
    }, 1000 - (Date.now() % 1000));
  }

  /* Mobile menu */
  const menuBtn = document.querySelector(".menu-btn");
  const menu = document.getElementById("site-menu");
  if (menuBtn && menu && header) {
    const setOpen = (open) => {
      header.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    };
    menuBtn.addEventListener("click", () => {
      setOpen(!header.classList.contains("is-open"));
    });
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        setOpen(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && header.classList.contains("is-open")) setOpen(false);
    });
  }

  /* Theme: light / dark / auto */
  const themeButtons = [...document.querySelectorAll("[data-theme-set]")];
  const readStoredTheme = () => {
    try {
      const value = localStorage.getItem("ab-theme");
      return value === "light" || value === "dark" ? value : "auto";
    } catch (e) {
      return "auto";
    }
  };
  const paintThemeButtons = () => {
    const active = root.getAttribute("data-theme") || "auto";
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeSet === active));
    });
  };
  const setTheme = (theme) => {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
      try { localStorage.setItem("ab-theme", theme); } catch (e) {}
    } else {
      root.removeAttribute("data-theme");
      try { localStorage.removeItem("ab-theme"); } catch (e) {}
    }
    paintThemeButtons();
  };
  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setTheme(btn.dataset.themeSet));
  });
  paintThemeButtons();

  /* Reveal sections on scroll */
  const reveals = [...document.querySelectorAll(".reveal")];
  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
      );
      reveals.forEach((el) => io.observe(el));
    }
  }

  /* Print / Save as PDF */
  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => window.print());
  });

  /* Highlight the current section in the top nav */
  const navLinks = [...document.querySelectorAll(".primary-nav a")];
  const sections = ["profile", "experience", "projects", "skills", "education"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const visible = new Map();
    const navIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
        navLinks.forEach((link) => {
          const id = link.getAttribute("href").slice(1);
          if (visible.get(id)) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => navIo.observe(section));
  }
})();
