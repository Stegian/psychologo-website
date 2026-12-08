"use strict";

const carousel = document.querySelector(".header-carousel");
const slides = [...carousel.querySelectorAll(".slide")];
const controls = carousel.querySelector(".carousel-controls");
const toggle = carousel.querySelector(".carousel-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let current = 0;
let timer;
let autoplay = !reducedMotion.matches;

// Κρατάμε τη σειρά των φωτογραφιών και δημιουργούμε μία κουκκίδα για καθεμία.
const dots = slides.map((_, i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "dot";
  button.setAttribute("aria-label", `Φωτογραφία ${i + 1} από ${slides.length}`);
  button.addEventListener("click", () => select(i));
  carousel.querySelector(".dots").append(button);
  return button;
});

function show(i) {
  current = (i + slides.length) % slides.length;
  const step = slides[0].offsetWidth * 0.75;
  slides.forEach((slide, n) => {
    let offset = (n - current + slides.length) % slides.length;
    if (offset > slides.length / 2) offset -= slides.length;
    const position = offset === 0 ? "center" : offset === -1 ? "prev" : offset === 1 ? "next" : "off";
    // Οι αριθμοί υπολογίζονται τοπικά, χωρίς να χαλαρώνει η πολιτική ασφαλείας.
    slide.style.setProperty("--shift", `${offset * step}px`);
    slide.style.setProperty("--layer", slides.length - Math.abs(offset));
    slide.dataset.position = position;
    dots[n].classList.toggle("dot--active", n === current);
    dots[n].setAttribute("aria-current", n === current ? "true" : "false");
  });
}

// Όπως στο αρχικό καρουζέλ, η αυτόματη αλλαγή γίνεται κάθε 9 δευτερόλεπτα.
function restart() {
  clearInterval(timer);
  if (autoplay && !document.hidden && !carousel.matches(":hover, :focus-within")) {
    timer = setInterval(() => show(current + 1), 9000);
  }
  toggle.textContent = autoplay ? "Παύση" : "Αναπαραγωγή";
}

function select(i) { show(i); restart(); }
carousel.querySelector(".slider-nav--prev").addEventListener("click", () => select(current - 1));
carousel.querySelector(".slider-nav--next").addEventListener("click", () => select(current + 1));
slides.forEach((slide, i) => slide.addEventListener("click", () => select(i)));
toggle.addEventListener("click", () => { autoplay = !autoplay; restart(); });
carousel.addEventListener("keydown", (event) => {
  const moves = { ArrowLeft: -1, ArrowRight: 1 };
  if (!(event.key in moves)) return;
  event.preventDefault();
  select(current + moves[event.key]);
});
["pointerenter", "pointerleave", "focusin"].forEach(event => carousel.addEventListener(event, restart));
carousel.addEventListener("focusout", () => setTimeout(restart, 0));
document.addEventListener("visibilitychange", restart);
window.addEventListener("resize", () => show(current));
reducedMotion.addEventListener("change", () => { autoplay = !reducedMotion.matches; restart(); });
controls.hidden = false;
show(0);
restart();
