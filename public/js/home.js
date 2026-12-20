// Home page features: blocks fade in on scroll, numbers count up, and a quiz suggests a course.
document.documentElement.classList.add("js-enabled");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- 1. Blocks appear when they are scrolled into view ----------
const revealBlocks = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealBlocks.forEach((block) => revealObserver.observe(block));

// ---------- 2. Numbers in the statistics count up from 0 ----------
const statNumbers = document.querySelectorAll(".stat-number");

function countUp(element) {
  const target = Number(element.dataset.target);
  const suffix = element.dataset.suffix;
  const duration = 1500;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const value = Math.round(target * progress);
    element.textContent = `${value.toLocaleString("en-US")}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      countUp(entry.target);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });

// With reduced motion the numbers just stay as they are in the HTML
if (!prefersReducedMotion) {
  statNumbers.forEach((number) => statsObserver.observe(number));
}

// ---------- 3. Quiz: "Which course is right for you?" ----------
const quizBox = document.querySelector("#quiz-box");

const quizQuestions = [
  {
    key: "category",
    text: "What do you want to do?",
    answers: [
      { label: "Build websites and programs", value: "development" },
      { label: "Design how things look", value: "design" },
      { label: "Work with data and numbers", value: "data" }
    ]
  },
  {
    key: "level",
    text: "What is your experience?",
    answers: [
      { label: "I am a complete beginner", value: "Beginner" },
      { label: "I know the basics already", value: "Intermediate" }
    ]
  },
  {
    key: "months",
    text: "How long can you study?",
    answers: [
      { label: "Up to 3 months", value: 3 },
      { label: "4 months or more", value: 12 }
    ]
  }
];

let quizAnswers = {};
let quizCourses = [];

function clearQuiz() {
  quizBox.replaceChildren();
}

// The best course has the right category, then the right level, then fits the time.
function pickCourse() {
  const sameCategory = quizCourses.filter((course) => course.category === quizAnswers.category);

  let bestCourse = null;
  let bestScore = -1;

  sameCategory.forEach((course) => {
    let score = 0;
    if (course.level === quizAnswers.level) {
      score += 2;
    }
    if (course.duration_months <= quizAnswers.months) {
      score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCourse = course;
    }
  });

  return bestCourse;
}

function showQuizMessage(text) {
  clearQuiz();
  const message = document.createElement("p");
  message.textContent = text;
  quizBox.append(message);
}

function showResult() {
  const course = pickCourse();

  if (course === null) {
    showQuizMessage("We could not find a matching course yet. Please look at all our courses.");
    return;
  }

  clearQuiz();

  const result = document.createElement("div");
  result.classList.add("quiz-result");

  const label = document.createElement("p");
  label.classList.add("quiz-step");
  label.textContent = "We recommend";

  const title = document.createElement("h3");
  title.textContent = course.name;

  const details = document.createElement("p");
  details.textContent = `${course.duration_months} month(s) · ${course.level} level · $${course.price}`;

  const description = document.createElement("p");
  description.textContent = course.description;

  const actions = document.createElement("div");
  actions.classList.add("quiz-actions");

  const openLink = document.createElement("a");
  openLink.classList.add("btn");
  openLink.href = `courses.html#course-${course.id}`;
  openLink.textContent = "See this course";

  const restartButton = document.createElement("button");
  restartButton.type = "button";
  restartButton.classList.add("outline-btn");
  restartButton.textContent = "Start again";
  restartButton.addEventListener("click", () => showQuestion(0));

  actions.append(openLink, restartButton);
  result.append(label, title, details, description, actions);
  quizBox.append(result);
}

function showQuestion(index) {
  if (index === 0) {
    quizAnswers = {};
  }

  if (index === quizQuestions.length) {
    showResult();
    return;
  }

  const question = quizQuestions[index];
  clearQuiz();

  const step = document.createElement("p");
  step.classList.add("quiz-step");
  step.textContent = `Question ${index + 1} of ${quizQuestions.length}`;

  const title = document.createElement("h3");
  title.classList.add("quiz-question");
  title.textContent = question.text;

  const answers = document.createElement("div");
  answers.classList.add("quiz-answers");

  question.answers.forEach((answer) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("quiz-answer");
    button.textContent = answer.label;
    button.addEventListener("click", () => {
      quizAnswers[question.key] = answer.value;
      showQuestion(index + 1);
    });
    answers.append(button);
  });

  quizBox.append(step, title, answers);
}

// ---------- 4. Load the courses once: they feed "Popular courses" and the quiz ----------
const popularList = document.querySelector("#popular-list");
const popularStatus = document.querySelector("#popular-status");

function createPopularCard(course) {
  const article = document.createElement("article");
  article.classList.add("card");

  const title = document.createElement("h3");
  title.textContent = course.name;

  const description = document.createElement("p");
  description.textContent = course.description;

  const link = document.createElement("a");
  link.classList.add("text-link");
  link.href = `courses.html#course-${course.id}`;
  link.textContent = "Learn more";

  article.append(createCourseThumb(course.category), title, description, link);
  return article;
}

// The first three courses of the database are shown as "Popular courses"
function renderPopularCourses(courses) {
  popularList.replaceChildren();

  courses.slice(0, 3).forEach((course) => {
    popularList.append(createPopularCard(course));
  });

  popularStatus.hidden = courses.length > 0;
  popularStatus.textContent = "No courses have been added yet.";
}

async function loadHomeCourses() {
  showQuizMessage("Loading the quiz…");

  try {
    const response = await fetch("/api/courses");

    if (!response.ok) {
      throw new Error(`The server answered with status ${response.status}`);
    }

    quizCourses = await response.json();
  } catch (error) {
    popularStatus.classList.add("is-error");
    popularStatus.textContent = "Sorry, the courses could not be loaded. Please check that the server is running and reload the page.";
    showQuizMessage("Sorry, the quiz could not be loaded. Please check that the server is running and reload the page.");
    return;
  }

  renderPopularCourses(quizCourses);
  showQuestion(0);
}

loadHomeCourses();
