// Extra feature: Opens one FAQ answer at a time and closes the others.
const faqButtons = document.querySelectorAll(".faq-question");

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const answer = document.querySelector(`#${button.getAttribute("aria-controls")}`);
    const shouldOpen = button.getAttribute("aria-expanded") !== "true";

    faqButtons.forEach((otherButton) => {
      const otherAnswer = document.querySelector(`#${otherButton.getAttribute("aria-controls")}`);
      otherButton.setAttribute("aria-expanded", "false");
      otherAnswer.hidden = true;
      otherButton.querySelector("span").textContent = "+";
    });

    if (shouldOpen) {
      button.setAttribute("aria-expanded", "true");
      answer.hidden = false;
      button.querySelector("span").textContent = "−";
    }
  });
});
