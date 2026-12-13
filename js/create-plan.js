// Coffee subscription builder (Create Your Plan page)

// Price per delivery in dollars
const PRICES = {
  "250g": { "every-week": 7.2, "every-2-weeks": 9.6, "every-month": 12 },
  "500g": { "every-week": 13, "every-2-weeks": 17.5, "every-month": 22 },
  "1000g": { "every-week": 22, "every-2-weeks": 32, "every-month": 42 },
};

const DELIVERIES_PER_MONTH = {
  "every-week": 4,
  "every-2-weeks": 2,
  "every-month": 1,
};

const BLANK = "_____";

const form = document.querySelector(".builder__form");
const grindQuestion = document.querySelector("#grind");
const grindFieldset = grindQuestion.querySelector("fieldset");
const grindHeader = grindQuestion.querySelector("summary");
const sideLinks = document.querySelectorAll(".builder__link");
const createButton = document.querySelector(".summary__button");
const errorMessage = document.querySelector(".summary__error");
const modal = document.querySelector(".modal");
const checkoutButton = modal.querySelector(".modal__button");
const confirmationMessage = modal.querySelector(".modal__confirmation");

/* ---------- Reading the selections ---------- */

// The chosen radio button of a question, or null
function getSelected(name) {
  return form.querySelector(`input[name="${name}"]:checked`);
}

// The title written on the chosen card, or a blank line
function getSelectedTitle(name) {
  const input = getSelected(name);
  return input ? input.nextElementSibling.querySelector(".option__title").textContent : BLANK;
}

function isCapsule() {
  return getSelected("method")?.value === "capsule";
}

/* ---------- Capsule / grind dependency ---------- */

function updateGrindAvailability() {
  const disabled = isCapsule();

  // A disabled fieldset cannot be selected by mouse, keyboard or script clicks
  grindFieldset.disabled = disabled;
  grindQuestion.classList.toggle("is-disabled", disabled);
  grindHeader.setAttribute("aria-disabled", disabled);
  grindHeader.tabIndex = disabled ? -1 : 0;

  if (disabled) {
    grindQuestion.open = false;
    grindFieldset.querySelectorAll("input").forEach((input) => {
      input.checked = false;
    });
  }

  document.querySelector('.builder__link[href="#grind"]').setAttribute("aria-disabled", disabled);
}

/* ---------- Summary and price ---------- */

// Monthly total, or null while quantity or delivery is missing
function calculateMonthlyPrice() {
  const quantity = getSelected("quantity")?.value;
  const delivery = getSelected("delivery")?.value;

  if (!quantity || !delivery) {
    return null;
  }

  return PRICES[quantity][delivery] * DELIVERIES_PER_MONTH[delivery];
}

// Writes the text into both the page summary and the modal
function setSummaryText(key, text) {
  document.querySelectorAll(`[data-summary="${key}"]`).forEach((element) => {
    element.textContent = text;
  });
}

// The prices on the delivery cards depend on the chosen quantity
function updateDeliveryPrices() {
  const quantity = getSelected("quantity")?.value || "250g";

  document.querySelectorAll("[data-delivery-price]").forEach((element) => {
    const price = PRICES[quantity][element.dataset.deliveryPrice];
    element.textContent = `$${price.toFixed(2)}`;
  });
}

function updateSummary() {
  const method = getSelected("method")?.value;

  // "using Capsules", but "as Filter" and "as Espresso"
  const usesAs = method === "filter" || method === "espresso";
  setSummaryText("preposition", usesAs ? "as" : "using");
  setSummaryText("method", isCapsule() ? "Capsules" : getSelectedTitle("method"));
  setSummaryText("bean", getSelectedTitle("bean"));
  // Whole beans are not ground: "250g as Wholebean"
  const isWholebean = getSelected("grind")?.value === "wholebean";
  setSummaryText("grind-link", isWholebean ? "as" : "ground ala");
  setSummaryText("quantity", getSelectedTitle("quantity"));
  setSummaryText("grind", getSelectedTitle("grind"));
  setSummaryText("delivery", getSelectedTitle("delivery"));

  // Capsules have no grind, so that part of the sentence is removed
  document.querySelectorAll('[data-summary="grind-part"]').forEach((element) => {
    element.hidden = isCapsule();
  });
  document.querySelector("#capsule-note").hidden = !isCapsule();

  updateDeliveryPrices();

  const total = calculateMonthlyPrice();
  const priceText = `$${(total ?? 0).toFixed(2)}/ mo`;
  modal.querySelector(".modal__price").textContent = priceText;
  modal.querySelector(".modal__button-price").textContent = ` - ${priceText}`;
}

/* ---------- Validation ---------- */

// The first question without an answer, or null when the plan is complete
function getFirstUnanswered() {
  const questions = [...form.querySelectorAll(".question")];

  return (
    questions.find((question) => {
      const fieldset = question.querySelector("fieldset");
      return !fieldset.disabled && !fieldset.querySelector("input:checked");
    }) || null
  );
}

// Returns true when complete, otherwise guides the user to the missing question
function validateSelections() {
  const question = getFirstUnanswered();

  if (!question) {
    return true;
  }

  const title = question.querySelector(".question__title").textContent;
  errorMessage.textContent = `Please answer “${title}” to continue.`;

  question.open = true;
  question.classList.add("is-missing");
  setCurrentSection(question.id);
  question.scrollIntoView({ block: "center" });
  question.querySelector("input").focus({ preventScroll: true });

  return false;
}

// Removes old warnings and updates how the button looks
function updateValidationState() {
  const complete = !getFirstUnanswered();
  createButton.classList.toggle("is-incomplete", !complete);

  form.querySelectorAll(".question.is-missing").forEach((question) => {
    if (question.querySelector("input:checked") || question.classList.contains("is-disabled")) {
      question.classList.remove("is-missing");
      errorMessage.textContent = "";
    }
  });
}

/* ---------- Section list ---------- */

function setCurrentSection(id) {
  sideLinks.forEach((link) => {
    if (link.getAttribute("href") === `#${id}`) {
      link.setAttribute("aria-current", "step");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

/* ---------- Modal ---------- */

function openModal() {
  confirmationMessage.textContent = "";
  checkoutButton.disabled = false;
  document.body.classList.add("modal-open"); // stops the page from scrolling

  // showModal() keeps keyboard focus inside and closes on Escape
  modal.showModal();
}

function closeModal() {
  modal.close();
}

/* ---------- Events ---------- */

function updateAll() {
  updateGrindAvailability();
  updateSummary();
  updateValidationState();
}

form.addEventListener("change", updateAll);

// Pressing Enter on a radio button must not reload the page
form.addEventListener("submit", (event) => event.preventDefault());

// Highlight the section the user is working in
form.addEventListener("focusin", (event) => {
  const question = event.target.closest(".question");
  if (question) {
    setCurrentSection(question.id);
  }
});

// The disabled grind question cannot be opened
grindHeader.addEventListener("click", (event) => {
  if (isCapsule()) {
    event.preventDefault();
  }
});

// A link in the section list opens its question
sideLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const question = document.querySelector(link.getAttribute("href"));

    if (question.classList.contains("is-disabled")) {
      event.preventDefault();
      return;
    }

    question.open = true;
    setCurrentSection(question.id);
  });
});

createButton.addEventListener("click", () => {
  if (validateSelections()) {
    openModal();
  }
});

modal.querySelector(".modal__close").addEventListener("click", closeModal);

// A click on the dialog element itself (not its content) is a backdrop click.
// Checking where the press started avoids closing while selecting text.
let pressedOnBackdrop = false;

modal.addEventListener("mousedown", (event) => {
  pressedOnBackdrop = event.target === modal;
});

modal.addEventListener("click", (event) => {
  if (pressedOnBackdrop && event.target === modal) {
    closeModal();
  }
});

// Runs after every way of closing, including Escape
modal.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  createButton.focus();
});

// This is a demo project: there is no real checkout page
checkoutButton.addEventListener("click", () => {
  checkoutButton.disabled = true;
  confirmationMessage.textContent = "Thank you! This is a demo, so no payment is taken.";
});

// The browser can restore radio buttons after "Back", so refresh on page show
window.addEventListener("pageshow", updateAll);
updateAll();
