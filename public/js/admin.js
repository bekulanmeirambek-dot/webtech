// Admin page: shows visitor submissions, adds courses and deletes courses through the server API.
// All text that came from visitors is inserted with textContent, never with innerHTML.
const applicationsStatus = document.querySelector("#applications-status");
const applicationsWrap = document.querySelector("#applications-table-wrap");
const applicationsBody = document.querySelector("#applications-body");
const refreshApplicationsButton = document.querySelector("#refresh-applications");

const addCourseForm = document.querySelector("#add-course-form");
const addCourseButton = document.querySelector("#add-course-button");
const addMessage = document.querySelector("#add-message");

const coursesStatus = document.querySelector("#courses-status");
const coursesWrap = document.querySelector("#courses-table-wrap");
const coursesBody = document.querySelector("#courses-body");
const deleteMessage = document.querySelector("#delete-message");

function showMessage(element, text, type) {
  element.textContent = text;
  element.classList.toggle("is-error", type === "error");
  element.classList.toggle("is-success", type === "success");
}

function createCell(text, className) {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

// ---------- A. Visitor submissions (GET /api/applications) ----------
function renderApplications(applications) {
  applicationsBody.replaceChildren();

  applications.forEach((application) => {
    const row = document.createElement("tr");
    const date = new Date(application.created_at).toLocaleString();

    row.append(
      createCell(date),
      createCell(application.name),
      createCell(application.email),
      createCell(application.course),
      createCell(application.message, "message-cell")
    );
    applicationsBody.append(row);
  });

  const hasApplications = applications.length > 0;
  applicationsWrap.hidden = !hasApplications;
  applicationsStatus.textContent = hasApplications
    ? `${applications.length} submission(s), newest first.`
    : "No submissions yet. Send the contact form on the Courses page to see one here.";
}

async function loadApplications() {
  applicationsStatus.textContent = "Loading submissions…";

  try {
    const response = await fetch("/api/applications");

    if (!response.ok) {
      throw new Error(`The server answered with status ${response.status}`);
    }

    renderApplications(await response.json());
  } catch (error) {
    applicationsWrap.hidden = true;
    applicationsStatus.textContent = "Could not load the submissions. Please check that the server is running.";
  }
}

// ---------- C. Update course level (PATCH /api/courses/:id) ----------
async function updateCourseLevel(course, select) {
  const previousLevel = course.level;
  const nextLevel = select.value;
  if (nextLevel === previousLevel) return;

  select.disabled = true;
  showMessage(deleteMessage, "", "");

  try {
    const response = await fetch(`/api/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ level: nextLevel })
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "The course level could not be updated.");
    }

    course.level = result.level;
    showMessage(deleteMessage, `Updated level: ${course.name} → ${result.level}`, "success");
  } catch (error) {
    select.value = previousLevel;
    showMessage(deleteMessage, error.message, "error");
  } finally {
    select.disabled = false;
  }
}

// ---------- D. Delete courses (GET /api/courses, DELETE /api/courses/:id) ----------
async function deleteCourse(course) {
  showMessage(deleteMessage, "", "");

  try {
    const response = await fetch(`/api/courses/${course.id}`, { method: "DELETE" });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      throw new Error(result.error || "The course could not be deleted.");
    }

    showMessage(deleteMessage, `Deleted: ${course.name}`, "success");
    await loadCourses();
  } catch (error) {
    showMessage(deleteMessage, error.message, "error");
  }
}

function renderCourses(courses) {
  coursesBody.replaceChildren();

  courses.forEach((course) => {
    const row = document.createElement("tr");

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "danger-btn";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${course.name}`);
    deleteButton.addEventListener("click", () => deleteCourse(course));

    const actionCell = document.createElement("td");
    actionCell.append(deleteButton);

    const levelCell = document.createElement("td");
    const levelSelect = document.createElement("select");
    levelSelect.className = "form-control";
    levelSelect.setAttribute("aria-label", `Level for ${course.name}`);

    ["Beginner", "Intermediate", "Advanced"].forEach((level) => {
      const option = document.createElement("option");
      option.value = level;
      option.textContent = level;
      option.selected = level === course.level;
      levelSelect.append(option);
    });
    levelSelect.addEventListener("change", () => updateCourseLevel(course, levelSelect));
    levelCell.append(levelSelect);

    row.append(
      createCell(String(course.id)),
      createCell(`${course.icon} ${course.name}`),
      createCell((course.categories || [course.category]).map((category) => category[0].toUpperCase() + category.slice(1)).join(", ")),
      levelCell,
      createCell(`${course.price}`),
      actionCell
    );
    coursesBody.append(row);
  });

  const hasCourses = courses.length > 0;
  coursesWrap.hidden = !hasCourses;
  coursesStatus.textContent = hasCourses ? `${courses.length} course(s) in the database.` : "There are no courses yet.";
}

async function loadCourses() {
  coursesStatus.textContent = "Loading courses…";

  try {
    const response = await fetch("/api/courses");

    if (!response.ok) {
      throw new Error(`The server answered with status ${response.status}`);
    }

    renderCourses(await response.json());
  } catch (error) {
    coursesWrap.hidden = true;
    coursesStatus.textContent = "Could not load the courses. Please check that the server is running.";
  }
}

// ---------- B. Add a course (POST /api/courses) ----------
// Returns an error text for the first wrong field, or "" when everything is fine.
function validateNewCourse(course) {
  if (course.name === "") {
    return "Please enter the course name.";
  }
  if (!Array.isArray(course.categories) || course.categories.length < 2) {
    return "Please choose at least two categories.";
  }
  if (course.level === "") {
    return "Please choose a level.";
  }
  if (!Number.isInteger(course.duration_months) || course.duration_months < 1 || course.duration_months > 36) {
    return "Duration must be a whole number of months from 1 to 36.";
  }
  if (!Number.isInteger(course.price) || course.price < 1) {
    return "Price must be a whole number greater than 0.";
  }
  if (course.description.length < 10) {
    return "Description must contain at least 10 characters.";
  }
  return "";
}

addCourseForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage(addMessage, "", "");

  const newCourse = {
    name: document.querySelector("#course-name").value.trim(),
    icon: document.querySelector("#course-icon").value.trim(),
    categories: [...document.querySelectorAll(".course-category:checked")].map((input) => input.value),
    level: document.querySelector("#course-level").value,
    duration_months: Number(document.querySelector("#course-duration").value),
    price: Number(document.querySelector("#course-price").value),
    description: document.querySelector("#course-description").value.trim(),
  };

  const problem = validateNewCourse(newCourse);
  if (problem) {
    showMessage(addMessage, problem, "error");
    return;
  }

  addCourseButton.disabled = true;

  try {
    const response = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCourse),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "The course could not be saved.");
    }

    showMessage(addMessage, `Course added: ${result.name}`, "success");
    addCourseForm.reset();
    await loadCourses();
  } catch (error) {
    showMessage(addMessage, error.message, "error");
  } finally {
    addCourseButton.disabled = false;
  }
});

refreshApplicationsButton.addEventListener("click", loadApplications);

loadApplications();
loadCourses();
