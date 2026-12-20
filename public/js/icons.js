// Thin line icons for the course pictures, one for each category: [tag, attributes] for every shape.
// Used by the Home page and the Courses page.
const CATEGORY_ICONS = {
  development: [["polyline", { points: "8 7 3 12 8 17" }], ["polyline", { points: "16 7 21 12 16 17" }], ["line", { x1: "14", y1: "5", x2: "10", y2: "19" }]],
  design: [["circle", { cx: "9", cy: "10", r: "5" }], ["rect", { x: "11", y: "9", width: "9", height: "9", rx: "1" }]],
  data: [["line", { x1: "5", y1: "20", x2: "5", y2: "12" }], ["line", { x1: "12", y1: "20", x2: "12", y2: "5" }], ["line", { x1: "19", y1: "20", x2: "19", y2: "9" }], ["line", { x1: "3", y1: "20", x2: "21", y2: "20" }]]
};

function createCategoryIcon(category) {
  const svgNamespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNamespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");

  CATEGORY_ICONS[category].forEach(([tag, attributes]) => {
    const shape = document.createElementNS(svgNamespace, tag);
    Object.entries(attributes).forEach(([name, value]) => shape.setAttribute(name, value));
    svg.append(shape);
  });

  return svg;
}

// The colored picture on top of a course card
function createCourseThumb(category) {
  const thumb = document.createElement("div");
  thumb.classList.add("thumb", `thumb-${category}`);
  thumb.append(createCategoryIcon(category));
  thumb.setAttribute("aria-hidden", "true");
  return thumb;
}
