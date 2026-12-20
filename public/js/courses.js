// R3: Loads courses from PostgreSQL and filters them by search text and categories.
const courseList = document.querySelector("#course-list");
const searchInput = document.querySelector("#course-search");
const categoryCheckboxes = document.querySelectorAll(".category-filter");
const levelCheckboxes = document.querySelectorAll(".level-filter");
const filterLogicInput = document.querySelector("#filter-logic");
const filterLogicButtons = document.querySelectorAll(".filter-mode-option");
const filterModeSwitch = document.querySelector(".filter-mode-switch");
const clearFiltersButton = document.querySelector("#clear-filters");
const filterSummary = document.querySelector("#filter-summary");
const noCoursesMessage = document.querySelector("#no-courses");
const courseCount = document.querySelector("#course-count");
const courseStatus = document.querySelector("#course-status");
const courseStatusText = document.querySelector("#course-status-text");
const retryButton = document.querySelector("#course-retry");
const compareBody = document.querySelector("#compare-body");
const courseSelect = document.querySelector("#course");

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


let courses = [];
let selectedCategories = new Set();
let selectedLevels = new Set();
let filterLogic = "or";

 
// R4: Applies high-contrast colors to every Courses page element in light mode.
function applyCoursesTheme() {
  const isLight = document.body.classList.contains("light-theme");

  document.querySelectorAll("body, body *").forEach((element) => {
    // Clear only the inline overrides added by this function.
    element.style.removeProperty("background-color");
    element.style.removeProperty("background-image");
    element.style.removeProperty("color");
    element.style.removeProperty("border-color");
    element.style.removeProperty("box-shadow");

    const classes = element.classList;

    // The course filter panel has a visible border in both themes.
    if (element.id === "course-filter-panel") {
      if (isLight) {
        element.style.backgroundColor = "#ffffff";
        element.style.borderColor = "#cbd8bf";
        element.style.boxShadow = "0 4px 18px rgba(40, 91, 32, 0.07)";
      } else {
        element.style.backgroundColor = "#151515";
        element.style.borderColor = "#383838";
        element.style.boxShadow = "0 4px 18px rgba(0, 0, 0, 0.18)";
      }
    }

    if (!isLight) return;
    const tag = element.tagName;
    const isGreenAction = classes.contains("bg-[#b7ff00]") ||
      classes.contains("bg-lime-400");
    const isMuted = classes.contains("text-[#b8b8b8]") ||
      classes.contains("text-gray-400");
    const isAccent = classes.contains("text-[#b7ff00]") ||
      classes.contains("text-lime-400");

    // Give all text a dark default, including text without a color utility.
    element.style.color = isGreenAction ? "#ffffff" : "#171717";

    if (isMuted) element.style.color = "#555b50";
    if (isAccent) element.style.color = "#326500";

    // Green action buttons use a darker green in light mode.
    if (isGreenAction) {
      element.style.backgroundColor = "#326500";
      element.style.color = "#ffffff";
    }

    // Light surfaces and page sections.
    if (element === document.body) {
      element.style.backgroundColor = "#f6f7f2";
    } else if (classes.contains("bg-[#050505]") ||
               classes.contains("bg-black")) {
      element.style.backgroundColor = "#edf0e7";
    } else if (classes.contains("bg-[#101010]") ||
               classes.contains("bg-[#1b1b1b]") ||
               classes.contains("bg-neutral-900")) {
      element.style.backgroundColor = "#ffffff";
    }

    if (classes.contains("border-[#383838]") ||
        classes.contains("border-neutral-700") ||
        classes.contains("border-neutral-800")) {
      element.style.borderColor = "#d5dacd";
    }

    // Form controls need an opaque white surface and dark entered text.
    if (["INPUT", "SELECT", "TEXTAREA"].includes(tag)) {
      element.style.backgroundColor = "#ffffff";
      element.style.color = "#171717";
    }

    // Softer category gradients for the light theme.
    if (classes.contains("bg-gradient-to-br")) {
      if (classes.contains("from-[#0d1f0d]")) {
        element.style.backgroundImage = "linear-gradient(135deg, #e2f5d8, #b9e5a7)";
        element.style.color = "#285b20";
      } else if (classes.contains("from-[#1d1030]")) {
        element.style.backgroundImage = "linear-gradient(135deg, #f0e5ff, #d9c2f4)";
        element.style.color = "#59377d";
      } else if (classes.contains("from-[#0c1d2c]")) {
        element.style.backgroundImage = "linear-gradient(135deg, #e0f2ff, #b9dcf5)";
        element.style.color = "#245579";
      } else {
        element.style.backgroundImage = "linear-gradient(135deg, #eeeeea, #d9ddd3)";
        element.style.color = "#454a40";
      }
    }

    // Give the theme toggle a softer, more polished appearance in light mode.
    if (element.id === "theme-toggle") {
      element.style.backgroundColor = "#e8f3dc";
      element.style.color = "#285b20";
      element.style.borderColor = "#9abb83";
      element.style.boxShadow = "0 1px 3px rgba(40, 91, 32, 0.12)";
    }

    // Keep the OR/AND switch distinct and readable in light mode.
    if (element.matches(".filter-mode-switch")) {
      element.style.backgroundColor = "#e8eee2";
      element.style.borderColor = "#b6c6aa";
    }

    if (element.matches(".filter-mode-indicator")) {
      element.style.backgroundColor = "#b7ff00";
    }

    if (element.matches(".filter-mode-option[aria-pressed='true']")) {
      element.style.color = "#171717";
    } else if (element.matches(".filter-mode-option")) {
      element.style.color = "#596454";
    }
  });

  // Reapply category counter colors after theme changes. The loop above clears
  // inline styles, so counters must be styled again even when no filter runs.
  document.querySelectorAll(".category-count, .level-count").forEach((countElement) => {
    countElement.style.setProperty("background-color", isLight ? "#dcebd3" : "#383838", "important");
    countElement.style.setProperty("color", isLight ? "#285b20" : "#e5e5e5", "important");
    countElement.style.setProperty("border", isLight ? "1px solid #b6c9aa" : "1px solid #505050", "important");
    countElement.style.setProperty("min-width", "1.5rem");
    countElement.style.setProperty("text-align", "center");
    countElement.style.setProperty("display", "inline-flex");
    countElement.style.setProperty("align-items", "center");
    countElement.style.setProperty("justify-content", "center");
    countElement.style.setProperty("opacity", "1");
  });
}

// common.js restores the saved theme before this deferred script executes.
applyCoursesTheme();

const courseThemeButton = document.querySelector("#theme-toggle");
if (courseThemeButton) {
  courseThemeButton.addEventListener("click", applyCoursesTheme);
}

const categoryNames = {
  development: "Development",
  design: "Design",
  data: "Data"
};

function formatDuration(months) {
  return months === 1 ? "1 month" : `${months} months`;
}

function normalizeCategories(category) {
  const values = Array.isArray(category) ? category : [category];
  return values
    .filter(Boolean)
    .map((value) => String(value).trim().toLowerCase());
}

function createCourseCard(course) {
  const article = document.createElement("article");
  article.classList.add("flex", "w-full", "flex-col", "gap-3", "rounded-xl", "border", "border-neutral-700", "bg-neutral-900", "p-6", "shadow-lg", "md:w-[calc(50%-12px)]", "lg:w-[calc(33.333%-16px)]");
  article.id = `course-${course.id}`;

  const icon = createCourseThumb(course.category);
  const categoryColors = {
    development: "from-[#0d1f0d] to-[#24491a] text-[#b7ff00]",
    design: "from-[#1d1030] to-[#46245f] text-[#e2b8ff]",
    data: "from-[#0c1d2c] to-[#17496b] text-[#8fd3ff]"
  };
  const category = normalizeCategories(course.categories || course.category)[0] || "";
  icon.className = `mb-2 flex min-h-[120px] items-center justify-center rounded-lg bg-gradient-to-br ${categoryColors[category] || "from-[#1b1b1b] to-[#242424] text-[#b8b8b8]"}`;
  const courseIcon = icon.querySelector("svg");
  courseIcon.classList.add("h-14", "w-14", "fill-none", "stroke-current", "stroke-2");

  const title = document.createElement("h3");
  title.classList.add("text-xl", "font-bold");
  title.textContent = course.name;

  const details = document.createElement("p");
  details.classList.add("text-sm", "text-gray-400");
  details.textContent = `${formatDuration(course.duration_months)} · ${course.level} level`;

  const tags = document.createElement("div");
  tags.classList.add("flex", "flex-wrap", "gap-2");
  const categoryLabels = { development: "Development", design: "Design", data: "Data" };
  normalizeCategories(course.categories || course.category).forEach((item) => {
    const tag = document.createElement("span");
    tag.className = "rounded-full border border-lime-500/40 bg-lime-500/10 px-3 py-1 text-xs font-semibold text-lime-400";
    tag.textContent = categoryLabels[item] || item;
    tags.append(tag);
  });
  const levelTag = document.createElement("span");
  levelTag.className = "rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-400";
  levelTag.textContent = course.level || "Level not set";
  tags.append(levelTag);

  const description = document.createElement("p");
  description.textContent = course.description;

  const footer = document.createElement("footer");
  footer.classList.add("mt-auto", "flex", "items-center", "justify-between", "gap-3", "border-t", "border-neutral-800", "pt-3");

  const price = document.createElement("strong");
  price.classList.add("text-2xl", "font-bold", "text-lime-400");
  price.textContent = `$${course.price}`;

  const enrollLink = document.createElement("a");
  enrollLink.classList.add("rounded-lg", "bg-lime-400", "px-4", "py-2", "font-bold", "text-black", "no-underline", "hover:bg-lime-300");
  enrollLink.href = "#contact";
  enrollLink.textContent = "Enroll";
  enrollLink.addEventListener("click", () => {
    courseSelect.value = course.name;
  });

  footer.append(price, enrollLink);
  article.append(icon, title, details, tags, description, footer);

  return article;
}

function courseMatchesCategories(course) {
  const courseCategories = normalizeCategories(course.categories || course.category);
  const selected = [...selectedCategories];
  if (selected.length > 0) {
    const matches = filterLogic === "or"
      ? selected.some((category) => courseCategories.includes(category))
      : selected.every((category) => courseCategories.includes(category));
    if (!matches) return false;
  }
  return selectedLevels.size === 0 || [...selectedLevels].some((level) => String(level).toLowerCase() === String(course.level || "").toLowerCase());
}

function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function updateFilterInterface(matchingCount = courses.length) {
  const selectedCount = selectedCategories.size;
  const searchTerm = normalizeSearchText(searchInput.value);

  categoryCheckboxes.forEach((checkbox) => {
    const category = checkbox.value;
    const option = checkbox.closest(".category-option");
    const countElement = option?.querySelector("[data-category-count]");

    // Update each category count while the user types in the search field.
    const categoryCount = courses.filter((course) => {
      const text = normalizeSearchText([
        course.name, course.description, course.level,
        ...normalizeCategories(course.categories || course.category)
      ].join(" "));
      return normalizeCategories(course.categories || course.category).includes(category) &&
        (!searchTerm || text.includes(searchTerm));
    }).length;

    if (countElement) {
      countElement.textContent = String(categoryCount);
      const isLight = document.body.classList.contains("light-theme");
      countElement.style.setProperty("background-color", isLight ? "#dcebd3" : "#383838", "important");
      countElement.style.setProperty("color", isLight ? "#285b20" : "#e5e5e5", "important");
      countElement.style.setProperty("border", isLight ? "1px solid #b6c9aa" : "1px solid #505050", "important");
      countElement.style.minWidth = "1.5rem";
      countElement.style.textAlign = "center";
    }

    checkbox.disabled = categoryCount === 0 && !checkbox.checked;
    option?.classList.toggle("opacity-40", categoryCount === 0 && !checkbox.checked);
    option?.classList.toggle("cursor-not-allowed", categoryCount === 0 && !checkbox.checked);
    option?.setAttribute("aria-label", `${categoryNames[category] || category}: ${categoryCount} matching courses`);
  });

  clearFiltersButton.disabled = selectedCount === 0 && selectedLevels.size === 0 && searchInput.value.trim() === "";

  filterLogicButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filterLogic === filterLogic));
  });

  const indicator = document.querySelector(".filter-mode-indicator");
  if (indicator) {
    indicator.style.transform = filterLogic === "and" ? "translateX(100%)" : "translateX(0)";
  }

  levelCheckboxes.forEach((checkbox) => {
    const option = checkbox.closest(".level-option");
    const count = courses.filter((course) => {
      const text = normalizeSearchText([course.name, course.description, course.level, ...normalizeCategories(course.categories || course.category)].join(" "));
      const categories = normalizeCategories(course.categories || course.category);
      const matchesCategories = selectedCategories.size === 0 || (filterLogic === "or"
        ? [...selectedCategories].some((value) => categories.includes(value))
        : [...selectedCategories].every((value) => categories.includes(value)));
      return String(course.level || "").toLowerCase() === checkbox.value.toLowerCase() && matchesCategories && (!searchTerm || text.includes(searchTerm));
    }).length;
    const countElement = option?.querySelector(".level-count");
    if (countElement) {
      countElement.textContent = String(count);
      const isLight = document.body.classList.contains("light-theme");
      countElement.style.setProperty("background-color", isLight ? "#dcebd3" : "#383838", "important");
      countElement.style.setProperty("color", isLight ? "#285b20" : "#e5e5e5", "important");
      countElement.style.setProperty("border", isLight ? "1px solid #b6c9aa" : "1px solid #505050", "important");
    }
    checkbox.disabled = count === 0 && !checkbox.checked;
    option?.classList.toggle("opacity-40", count === 0 && !checkbox.checked);
  });

  const names = [...selectedCategories].map((category) => categoryNames[category] || category);
  const categoryLabel = selectedCount ? `${selectedCount} selected (${filterLogic.toUpperCase()}): ${names.join(", ")}` : "All categories";
  const levelLabel = selectedLevels.size ? " · Levels: " + [...selectedLevels].join(", ") : "";
  const searchLabel = searchTerm ? ` · Search: "${searchInput.value.trim()}"` : "";
  filterSummary.textContent = `${categoryLabel}${levelLabel}${searchLabel} · ${matchingCount} courses found`;
}

function renderCourses() {
  const searchTerm = normalizeSearchText(searchInput.value);

  const matchingCourses = courses.filter((course) => {
    const matchesCategory = courseMatchesCategories(course);
    const searchableText = normalizeSearchText([
      course.name, course.description, course.level,
      ...normalizeCategories(course.categories || course.category)
    ].join(" "));
    return matchesCategory && searchableText.includes(searchTerm);
  });

  courseList.replaceChildren();
  matchingCourses.forEach((course) => {
    courseList.append(createCourseCard(course));
  });
  applyCoursesTheme();

  noCoursesMessage.textContent = courses.length === 0
    ? "No courses have been added yet."
    : "No courses match these filters. Try changing the categories, logic, or search phrase.";
  noCoursesMessage.hidden = matchingCourses.length !== 0;
  courseCount.textContent = `Showing ${matchingCourses.length} of ${courses.length} courses`;

  updateFilterInterface(matchingCourses.length);
}

// The comparison table uses the same data as the course cards.
function renderCompareTable() {
  compareBody.replaceChildren();

  courses.forEach((course) => {
    const row = document.createElement("tr");
    const values = [course.name, formatDuration(course.duration_months), course.level, `$${course.price}`];

    values.forEach((value, index) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      if (index === 0) cell.scope = "row";
      cell.textContent = value;
      cell.classList.add("border-b", "border-neutral-800", "p-4", "align-top");
      if (index === 0) cell.classList.add("font-bold", "text-lime-400");
      row.append(cell);
    });

    compareBody.append(row);
  });

  applyCoursesTheme();
}

// Fill the course selector once, without adding duplicate options on a retry.
function fillCourseSelect() {
  const otherOption = courseSelect.querySelector('option[value="Other"]');

  courses.forEach((course) => {
    const alreadyExists = [...courseSelect.options].some((option) => option.value === course.name);
    if (alreadyExists) return;

    const option = document.createElement("option");
    option.value = course.name;
    option.textContent = course.name;
    courseSelect.insertBefore(option, otherOption);
  });
}

function scrollToHashTarget() {
  if (!window.location.hash) return;

  const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (target) target.scrollIntoView();
}

function showStatus(text, isError) {
  courseStatus.hidden = false;
  courseStatus.classList.toggle("border", isError);
  courseStatus.classList.toggle("border-red-400", isError);
  courseStatus.classList.toggle("text-red-400", isError);
  courseStatusText.textContent = text;
  retryButton.hidden = !isError;
}

async function loadCourses() {
  courseList.setAttribute("aria-busy", "true");
  showStatus("Loading courses…", false);

  try {
    const response = await fetch("/api/courses");
    if (!response.ok) {
      throw new Error(`The server answered with status ${response.status}`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("The server returned an invalid courses response.");
    }
    courses = data;
  } catch (error) {
    courseList.setAttribute("aria-busy", "false");
    showStatus("Sorry, courses could not be loaded. Please check the connection and try again.", true);
    return;
  }

  courseList.setAttribute("aria-busy", "false");
  courseStatus.hidden = true;
  fillCourseSelect();
  renderCompareTable();
  renderCourses();
  scrollToHashTarget();
}

searchInput.addEventListener("input", renderCourses);

categoryCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      selectedCategories.add(checkbox.value);
    } else {
      selectedCategories.delete(checkbox.value);
    }
    renderCourses();
  });
});

filterLogicButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterLogic = button.dataset.filterLogic;
    filterLogicInput.value = filterLogic;
    renderCourses();
  });
});

clearFiltersButton.addEventListener("click", () => {
  categoryCheckboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });
  selectedCategories.clear();
  levelCheckboxes.forEach((checkbox) => { checkbox.checked = false; });
  selectedLevels.clear();
  filterLogicInput.value = "or";
  filterLogic = "or";
  searchInput.value = "";
  renderCourses();
  searchInput.focus();
});

levelCheckboxes.forEach((checkbox) => {
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) selectedLevels.add(checkbox.value);
    else selectedLevels.delete(checkbox.value);
    renderCourses();
  });
});

retryButton.addEventListener("click", loadCourses);

loadCourses();
