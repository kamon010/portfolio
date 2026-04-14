const body = document.body;
const preloader = document.querySelector(".site-preloader");
const siteTransition = document.querySelector(".site-transition");
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const cursorRing = document.querySelector(".cursor-ring");
const hoverHeadlineGroups = document.querySelectorAll(
  ".hero-copy__headline-wrap"
);

function hidePreloader() {
  if (!preloader) return;

  setTimeout(() => {
    preloader.classList.add("is-hidden");
  }, 1700);

  setTimeout(() => {
    body.classList.add("is-ready");
  }, 2300);

  setTimeout(() => {
    preloader.style.pointerEvents = "none";
    preloader.style.visibility = "hidden";
  }, 2700);
}

function setMenuState(isOpen) {
  if (!menuToggle || !mobileMenu) return;

  menuToggle.classList.toggle("is-active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  mobileMenu.classList.toggle("is-open", isOpen);
  body.classList.toggle("is-locked", isOpen);
}

function closeMenu() {
  setMenuState(false);
}

function setupMenuToggle() {
  if (!menuToggle) return;

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
  });
}

function setupHeadlineHover() {
  hoverHeadlineGroups.forEach((group) => {
    group.addEventListener("mouseenter", () => {
      group.classList.add("is-hovered");
      if (cursorRing) cursorRing.classList.add("is-active");
    });

    group.addEventListener("mouseleave", () => {
      group.classList.remove("is-hovered");
      if (cursorRing) cursorRing.classList.remove("is-active");
    });
  });
}

function setupCursorRing() {
  if (!cursorRing || window.matchMedia("(pointer: coarse)").matches) return;

  document.addEventListener("mousemove", (event) => {
    cursorRing.classList.add("is-visible");
    cursorRing.style.left = `${event.clientX}px`;
    cursorRing.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll("a, button").forEach((element) => {
    element.addEventListener("mouseenter", () => {
      cursorRing.classList.add("is-active");
    });

    element.addEventListener("mouseleave", () => {
      cursorRing.classList.remove("is-active");
    });
  });
}

function setupPageTransitions() {
  const links = document.querySelectorAll("a[href]");

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href) return;

      const isHash = href.startsWith("#");
      const isMail = href.startsWith("mailto:");
      const isTel = href.startsWith("tel:");
      const isJs = href.startsWith("javascript:");
      const isBlank = link.getAttribute("target") === "_blank";
      const isDownload =
        link.hasAttribute("download") ||
        link.hasAttribute("data-no-transition") ||
        link.hasAttribute("data-download-file");

      if (isHash || isMail || isTel || isJs || isBlank || isDownload) {
        closeMenu();
        return;
      }

      const url = new URL(href, window.location.href);
      const isSameOrigin = url.origin === window.location.origin;

      if (!isSameOrigin) return;

      event.preventDefault();
      closeMenu();
      body.classList.remove("is-ready");

      if (siteTransition) {
        siteTransition.classList.add("is-active");
      }

      setTimeout(() => {
        window.location.href = url.href;
      }, 950);
    });
  });
}

function setupPageShowRefreshGuard() {
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      window.location.reload();
    }
  });
}

function setupHeroParallax() {
  const hero = document.querySelector(".hero");
  const heroStage = document.querySelector(".hero__stage");

  if (!hero || !heroStage) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let currentBgX = 0;
  let currentPersonX = 0;
  let targetBgX = 0;
  let targetPersonX = 0;
  let rafId = null;

  const MAX_BG_SHIFT = 12;
  const MAX_PERSON_SHIFT = 18;
  const LERP = 0.08;

  function animate() {
    currentBgX += (targetBgX - currentBgX) * LERP;
    currentPersonX += (targetPersonX - currentPersonX) * LERP;

    hero.style.setProperty("--hero-bg-shift-x", `${currentBgX}px`);
    hero.style.setProperty("--hero-person-shift-x", `${currentPersonX}px`);

    const stillMoving =
      Math.abs(targetBgX - currentBgX) > 0.1 ||
      Math.abs(targetPersonX - currentPersonX) > 0.1;

    if (stillMoving) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  function requestTick() {
    if (!rafId) {
      rafId = requestAnimationFrame(animate);
    }
  }

  heroStage.addEventListener("mousemove", (event) => {
    const rect = heroStage.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const ratio = (x / rect.width) * 2 - 1;

    targetBgX = -ratio * MAX_BG_SHIFT;
    targetPersonX = ratio * MAX_PERSON_SHIFT;

    requestTick();
  });

  heroStage.addEventListener("mouseleave", () => {
    targetBgX = 0;
    targetPersonX = 0;
    requestTick();
  });
}

function isHomePage() {
  const path = window.location.pathname;
  return path === "/" || path.endsWith("/index.html");
}

function setupHomeScrollTop() {
  const brandMark = document.querySelector(".brand-mark");

  if (isHomePage()) {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }

    window.addEventListener("load", () => {
      window.scrollTo(0, 0);
    });
  }

  if (brandMark && isHomePage()) {
    brandMark.addEventListener("click", (event) => {
      event.preventDefault();
      closeMenu();
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }
}

function setupSkillsSlider() {
  const slider = document.querySelector("[data-skills-slider]");
  const buttons = document.querySelectorAll("[data-skills-tab]");

  if (!slider || !buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const tab = button.dataset.skillsTab;
      slider.setAttribute("data-skills-slider", tab);

      buttons.forEach((item) => {
        item.classList.toggle("is-active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
    });
  });
}

window.addEventListener("load", hidePreloader);

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

document.addEventListener("click", (event) => {
  if (!mobileMenu || !menuToggle) return;

  const clickedInsideMenu = mobileMenu.contains(event.target);
  const clickedToggle = menuToggle.contains(event.target);

  if (!clickedInsideMenu && !clickedToggle) {
    closeMenu();
  }
});

setupPageShowRefreshGuard();
setupMenuToggle();
setupHeadlineHover();
setupCursorRing();
setupPageTransitions();
setupHeroParallax();
setupHomeScrollTop();
setupSkillsSlider();
