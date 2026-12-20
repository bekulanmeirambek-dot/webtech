// R3: Loads courses from PostgreSQL and filters them by search text and categories.
const courseList = document.querySelector("#course-list");
const searchInput = document.querySelector("#course-search");
const categoryCheckboxes = document.querySelectorAll(".category-filter");
const filterLogicSelect = document.querySelector("#filter-logic");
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

function formatDuration(months) {
  return months === 1 ? "1 month" : `${months} months`;
}

function createCourseCard(course) {
  const article = document.createElement("article");
  article.classList.add("card", "course-card");
  article.id = `course-${course.id}`;

  const icon = createCourseThumb(course.category);

  const title = document.createElement("h3");
  title.textContent = course.name;

  const details = document.createElement("p");
  details.classList.add("course-meta");
  details.textContent = `${formatDuration(course.duration_months)} · ${course.level} level`;

  const description = document.createElement("p");
  description.textContent = course.description;

  const footer = document.createElement("footer");
  footer.classList.add("course-card-footer");

  const price = document.createElement("strong");
  price.classList.add("course-price");
  price.textContent = `$${course.price}`;

  const enrollLink = document.createElement("a");
  enrollLink.classList.add("btn", "small-btn");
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

  // Supports a single category string now and an array of categories in the future.
  const courseCategories = Array.isArray(course.category)
    ? course.category
    : [course.category];

  if (filterLogic === "or") {
    return [...selectedCategories].some((category) =>
      courseCategories.includes(category)
    );
  }

  return [...selectedCategories].every((category) =>
    courseCategories.includes(category)
  );
}

function renderCourses() {
  const searchTerm = searchInput.value.trim().toLowerCase();

  const matchingCourses = courses.filter((course) => {
    const matchesCategory = courseMatchesCategories(course);
    const searchableText = `${course.name} ${course.description} ${course.level}`.toLowerCase();
    const matchesSearch = searchableText.includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  courseList.replaceChildren();

  matchingCourses.forEach((course) => {
    courseList.append(createCourseCard(course));
  });

  noCoursesMessage.textContent = courses.length === 0
    ? "No courses have been added yet."
    : "No courses match your search. Try another keyword, category, or filter logic.";
  noCoursesMessage.hidden = matchingCourses.length !== 0;
  courseCount.textContent = `Showing ${matchingCourses.length} of ${courses.length} courses`;
}

// The comparison table uses the same data as the course cards.
function renderCompareTable() {
  compareBody.replaceChildren();

  courses.forEach((course) => {
    const row = document.createElement("tr");
    const values = [course.name, formatDuration(course.duration_months), course.level, `$${course.price}`];

    values.forEach((value, index) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      if (index === 0) {
        cell.scope = "row";
      }
      cell.textContent = value;
      row.append(cell);
    });

    compareBody.append(row);
  });
}

// The contact form can choose any course from the database (the "Other" option stays last).
function fillCourseSelect() {
  const otherOption = courseSelect.querySelector('option[value="Other"]');

  courses.forEach((course) => {
    const option = document.createElement("option");
    option.value = course.name;
    option.textContent = course.name;
    courseSelect.insertBefore(option, otherOption);
  });
}

// Cards appear after the data arrives, so links like courses.html#course-2 need one more jump.
function scrollToHashTarget() {
  if (!window.location.hash) {
    return;
  }

  const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (target) {
    target.scrollIntoView();
  }
}

function showStatus(text, isError) {
  courseStatus.hidden = false;
  courseStatus.classList.toggle("is-error", isError);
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

    courses = await response.json();
  } catch (error) {
    courseList.setAttribute("aria-busy", "false");
    showStatus("Sorry, the courses could not be loaded. Please check that the server is running and try again.", true);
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

    checkbox.closest(".filter-button").classList.toggle("active", checkbox.checked);
    renderCourses();
  });
});

filterLogicSelect.addEventListener("change", () => {
  filterLogic = filterLogicSelect.value;
  renderCourses();
});

retryButton.addEventListener("click", loadCourses);

loadCourses();
