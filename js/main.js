// Mobile navigation (used on all pages)

const menuToggle = document.querySelector(".menu-toggle");
const menuIcon = menuToggle.querySelector("img");
const siteNav = document.querySelector(".site-nav");
// Everything behind the menu
const pageContent = document.querySelectorAll("main, .site-footer");

function setMenu(isOpen) {
  siteNav.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);

  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  menuIcon.src = isOpen ? "assets/icons/close.svg" : "assets/icons/hamburger.svg";

  // "inert" keeps the keyboard focus inside the header while the menu is open
  pageContent.forEach((element) => {
    element.inert = isOpen;
  });
}

// The button is a real <button>, so Enter and Space work automatically
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenu(!isOpen);
});

// Close after choosing a link
siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenu(false);
  }
});

// Close with the Escape key and return focus to the button
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

// Close if the screen becomes wide enough for the desktop navigation
window.matchMedia("(min-width: 48em)").addEventListener("change", (event) => {
  if (event.matches) {
    setMenu(false);
  }
});
