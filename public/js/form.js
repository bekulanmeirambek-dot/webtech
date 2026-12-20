// R4: Checks the contact form in the browser, then saves it on the server (POST /api/applications).
const contactForm = document.querySelector("#contact-form");
const successMessage = document.querySelector("#form-success");
const generalError = document.querySelector("#form-error");
const messageField = document.querySelector("#message");
const messageCount = document.querySelector("#message-count");
const submitButton = document.querySelector("#submit-button");

function showFieldError(fieldId, message) {
  const field = document.querySelector(`#${fieldId}`);
  const error = document.querySelector(`#${fieldId}-error`);

  error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function showFormError(message) {
  generalError.textContent = message;
  generalError.hidden = false;
}

function validateForm() {
  let isValid = true;

  const name = document.querySelector("#name").value.trim();
  const email = document.querySelector("#email").value.trim();
  const course = document.querySelector("#course").value;
  const message = messageField.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  showFieldError("name", "");
  showFieldError("email", "");
  showFieldError("course", "");
  showFieldError("message", "");

  if (name.length === 0) {
    showFieldError("name", "Please enter your name.");
    isValid = false;
  }

  if (email.length === 0) {
    showFieldError("email", "Please enter your email.");
    isValid = false;
  } else if (!emailPattern.test(email)) {
    showFieldError("email", "Enter an email like name@mail.kz.");
    isValid = false;
  }

  // Course selection is the topic-specific check for this education website.
  if (course === "") {
    showFieldError("course", "Please choose the course you are interested in.");
    isValid = false;
  }

  if (message.length === 0) {
    showFieldError("message", "Please enter your message.");
    isValid = false;
  } else if (message.length < 10) {
    showFieldError("message", "Your message must contain at least 10 characters.");
    isValid = false;
  }

  return isValid;
}

// Sends the data to the server as JSON. Returns the server's answer or throws an Error with a message for the visitor.
async function saveApplication(application) {
  let response;

  try {
    response = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(application),
    });
  } catch (error) {
    throw new Error("Could not reach the server. Please try again later.");
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(result.error || "The server could not save your message.");
  }

  return result;
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  successMessage.hidden = true;
  generalError.hidden = true;

  if (!validateForm()) {
    showFormError("Please correct the fields marked above.");
    return;
  }

  const application = {
    name: document.querySelector("#name").value.trim(),
    email: document.querySelector("#email").value.trim(),
    course: document.querySelector("#course").value,
    message: messageField.value.trim(),
  };

  submitButton.disabled = true;
  submitButton.textContent = "Sending…";

  try {
    await saveApplication(application);

    contactForm.reset();
    updateMessageCount();
    successMessage.hidden = false;
    document.querySelectorAll(".field-error").forEach((error) => {
      error.textContent = "";
    });
    document.querySelectorAll(".form-control").forEach((field) => {
      field.removeAttribute("aria-invalid");
    });
  } catch (error) {
    showFormError(error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send message";
  }
});

// Extra feature: Shows how many characters have been typed into the message field.
function updateMessageCount() {
  const currentLength = messageField.value.length;
  messageCount.textContent = `${currentLength} / 300`;

  messageCount.classList.toggle("text-red-400", currentLength >= 270);
  messageCount.classList.toggle("font-bold", currentLength >= 270);
}

messageField.addEventListener("input", updateMessageCount);
updateMessageCount();
