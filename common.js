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
