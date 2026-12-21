// R1: Controls the mobile navigation menu on every page.
const burger = document.querySelector("#burger");
const siteMenu = document.querySelector("#site-menu");

if (burger && siteMenu) {
  burger.addEventListener("change", () => {
    siteMenu.classList.toggle("menu-open", burger.checked);
  });

  siteMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      burger.checked = false;
      siteMenu.classList.remove("menu-open");
    });
  });
}

// R2: Applies and saves the visitor's light or dark theme on every page.
const themeButton = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("codestart-theme");

if (savedTheme === "light") {
  document.body.classList.add("light-theme");
}

if (themeButton) {
  updateThemeButton();

  themeButton.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const currentTheme = document.body.classList.contains("light-theme") ? "light" : "dark";
    localStorage.setItem("codestart-theme", currentTheme);
    updateThemeButton();
  });
}

function updateThemeButton() {
  if (!themeButton) {
    return;
  }

  const isLight = document.body.classList.contains("light-theme");
  themeButton.textContent = isLight ? "☀ Light" : "☾ Dark";
  themeButton.setAttribute("aria-pressed", String(isLight));
}

// R3: Smoothly returns the visitor to the top on every page that has this button.
const backToTopButton = document.querySelector("#back-to-top");
if (backToTopButton) {
  backToTopButton.addEventListener("click", (event) => {
    event.preventDefault();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      window.scrollTo(0, 0);
      return;
    }

    const startPosition = window.scrollY;
    const distance = -startPosition;
    const duration = 200;
    let startTime = null;

    function animateScroll(timestamp) {
      if (startTime === null) startTime = timestamp;

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(0, startPosition + distance * easedProgress);

      if (progress < 1) {
        window.requestAnimationFrame(animateScroll);
      }
    }

    window.requestAnimationFrame(animateScroll);
  });
}

