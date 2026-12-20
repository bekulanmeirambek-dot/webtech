// R3: Loads courses from PostgreSQL and filters them by search text and categories.
const courseList = document.querySelector("#course-list");
const searchInput = document.querySelector("#course-search");
const categoryCheckboxes = document.querySelectorAll(".category-filter");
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

let courses = [];
let selectedCategories = new Set();
let filterLogic = "or";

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
  icon.className = "mb-2 flex min-h-[120px] items-center justify-center rounded-lg bg-gradient-to-br from-lime-950 to-green-900 text-lime-300";
  const courseIcon = icon.querySelector("svg");
  courseIcon.classList.add("h-14", "w-14", "fill-none", "stroke-current", "stroke-2");

  const title = document.createElement("h3");
  title.classList.add("text-xl", "font-bold");
  title.textContent = course.name;

  const details = document.createElement("p");
  details.classList.add("text-sm", "text-gray-400");
  details.textContent = `${formatDuration(course.duration_months)} · ${course.level} level`;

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
  article.append(icon, title, details, description, footer);

  return article;
}

function courseMatchesCategories(course) {
  if (selectedCategories.size === 0) {
    return true;
  }

  const courseCategories = normalizeCategories(course.category);
  const selected = [...selectedCategories];

  if (filterLogic === "or") {
    return selected.some((category) => courseCategories.includes(category));
  }

  return selected.every((category) => courseCategories.includes(category));
}

function updateFilterInterface() {
  const selectedCount = selectedCategories.size;

  categoryCheckboxes.forEach((checkbox) => {
    const option = checkbox.closest(".category-option");
    option.classList.toggle("is-selected", checkbox.checked);
  });

  clearFiltersButton.disabled = selectedCount === 0;
  filterModeSwitch.dataset.value = filterLogic;

  filterLogicButtons.forEach((button) => {
    const isActive = button.dataset.filterLogic === filterLogic;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  if (selectedCount === 0) {
    filterSummary.textContent = "No categories selected · Showing all courses";
  } else {
    const names = [...selectedCategories].map((category) => categoryNames[category] || category);
    const logicLabel = filterLogic === "or" ? "OR" : "AND";
    filterSummary.textContent = `${selectedCount} selected: ${names.join(", ")} · ${logicLabel} mode`;
  }
}

function renderCourses() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const matchingCourses = courses.filter((course) => {
    const matchesCategory = courseMatchesCategories(course);
    const searchableText = [
      course.name,
      course.description,
      course.level,
      ...normalizeCategories(course.category)
    ].join(" ").toLowerCase();
    return matchesCategory && searchableText.includes(searchTerm);
  });

  courseList.replaceChildren();
  matchingCourses.forEach((course) => {
    courseList.append(createCourseCard(course));
  });

  noCoursesMessage.textContent = courses.length === 0
    ? "No courses have been added yet."
    : "No courses match these filters. Try changing the categories, logic, or search phrase.";
  noCoursesMessage.hidden = matchingCourses.length !== 0;
  courseCount.textContent = `Showing ${matchingCourses.length} of ${courses.length} courses`;

  updateFilterInterface();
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
  courseStatus.classList.toggle("is-error", isError);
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
  filterLogicInput.value = "or";
  filterLogic = "or";
  searchInput.value = "";
  renderCourses();
  searchInput.focus();
});

retryButton.addEventListener("click", loadCourses);

loadCourses();
