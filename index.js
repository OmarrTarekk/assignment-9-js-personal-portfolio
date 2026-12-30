const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const navLinks = $$(".nav-links a");
const sections = navLinks.map((a) => $(a.getAttribute("href")));

function updateActiveLink() {
  let current = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= 150) current = i;
  });
  if (window.innerHeight + window.scrollY >= root.scrollHeight - 5) {
    current = sections.length - 1;
  }
  navLinks.forEach((a, i) => a.classList.toggle("active", i === current));
}

const themeButton = $("#theme-toggle-button");
function setTheme(theme) {
  root.classList.toggle("dark", theme === "dark");
  themeButton.setAttribute("aria-pressed", theme === "dark");
  localStorage.setItem("theme", theme);
}

themeButton.addEventListener("click", () => {
  setTheme(root.classList.contains("dark") ? "light" : "dark");
});
setTheme(localStorage.getItem("theme") || "dark");
const filters = $$(".portfolio-filter");
const items = $$(".portfolio-item");
const activeClasses = ["active", "bg-linear-to-r", "from-primary", "to-secondary", "text-white"];
const idleClasses = [
  "bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300",
  "hover:bg-slate-100", "dark:hover:bg-slate-700",
  "border", "border-slate-300", "dark:border-slate-700",
];

filters.forEach((button) => {
  button.addEventListener("click", () => {
    filters.forEach((b) => {
      const isActive = b === button;
      activeClasses.forEach((c) => b.classList.toggle(c, isActive));
      idleClasses.forEach((c) => b.classList.toggle(c, !isActive));
      b.setAttribute("aria-pressed", isActive);
    });

    const filter = button.dataset.filter;
    items.forEach((item) => {
      const show = filter === "all" || item.dataset.category === filter;
      item.style.display = show ? "" : "none";
    });
    updateActiveLink();
  });
});
const carousel = $("#testimonials-carousel");
const cards = $$(".testimonial-card");
const dotsBox = $(".carousel-indicator").parentElement;
let slide = 0;
let timer;
carousel.style.transition = "none";
const perView = () => Math.round(carousel.offsetWidth / cards[0].offsetWidth);
const maxSlide = () => cards.length - perView();
const position = () => (slide * 100) / perView();
function goTo(index) {
  const max = maxSlide();
  slide = index > max ? 0 : index < 0 ? max : index;
  const from = getComputedStyle(carousel).transform;
  const to = `translateX(${position()}%)`;
  carousel.getAnimations?.().forEach((animation) => animation.cancel());
  carousel.style.transform = to;
  carousel.animate?.([{ transform: from }, { transform: to }], {
    duration: 700,
    easing: "ease-in-out",
  });
  [...dotsBox.children].forEach((dot, i) => {
    const isActive = i === slide;
    dot.classList.toggle("bg-accent", isActive);
    dot.classList.toggle("scale-125", isActive);
    dot.classList.toggle("bg-slate-400", !isActive);
    dot.classList.toggle("dark:bg-slate-600", !isActive);
    dot.setAttribute("aria-selected", isActive);
  });
}
function buildDots() {
  dotsBox.innerHTML = "";
  for (let i = 0; i <= maxSlide(); i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-indicator w-3 h-3 rounded-full transition-all duration-300 hover:scale-125 cursor-pointer";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `التوصية ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsBox.appendChild(dot);
  }
  goTo(Math.min(slide, maxSlide()));
}

const stopAuto = () => clearInterval(timer);
const startAuto = () => {
  stopAuto();
  timer = setInterval(() => goTo(slide - 1), 5000); 
};

$("#next-testimonial").addEventListener("click", () => goTo(slide + 1));
$("#prev-testimonial").addEventListener("click", () => goTo(slide - 1));

const carouselArea = carousel.parentElement.parentElement;
carouselArea.addEventListener("mouseenter", stopAuto);
carouselArea.addEventListener("mouseleave", startAuto);
let touchX = 0;
carousel.addEventListener("touchstart", (e) => {
  touchX = e.touches[0].clientX;
  stopAuto();
}, { passive: true });
carousel.addEventListener("touchend", (e) => {
  const diff = e.changedTouches[0].clientX - touchX;
  if (Math.abs(diff) > 50) goTo(diff < 0 ? slide - 1 : slide + 1);
  startAuto();
});

window.addEventListener("resize", buildDots);
buildDots();
startAuto();
const sidebar = $("#settings-sidebar");
const settingsToggle = $("#settings-toggle");
function setSidebar(open) {
  sidebar.classList.toggle("translate-x-full", !open);
  sidebar.setAttribute("aria-hidden", !open);
  sidebar.inert = !open;
  settingsToggle.setAttribute("aria-expanded", open);
  settingsToggle.style.right = open ? "20rem" : "0";
}

settingsToggle.addEventListener("click", () => {
  setSidebar(sidebar.classList.contains("translate-x-full"));
});
$("#close-settings").addEventListener("click", () => setSidebar(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setSidebar(false);
});
document.addEventListener("click", (e) => {
  if (!sidebar.contains(e.target) && !settingsToggle.contains(e.target)) setSidebar(false);
});
setSidebar(false);
const fontButtons = $$(".font-option");
function setFont(font) {
  document.body.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
  document.body.classList.add(`font-${font}`);
  fontButtons.forEach((b) => {
    const isActive = b.dataset.font === font;
    b.classList.toggle("active", isActive);
    b.classList.toggle("border-primary", isActive);
    b.setAttribute("aria-checked", isActive);
  });
  localStorage.setItem("font", font);
}

fontButtons.forEach((b) => b.addEventListener("click", () => setFont(b.dataset.font)));
setFont(localStorage.getItem("font") || "tajawal");
const palettes = [
  ["#6366f1", "#8b5cf6", "#a855f7"],
  ["#ec4899", "#f43f5e", "#fb7185"],
  ["#10b981", "#14b8a6", "#06b6d4"],
  ["#3b82f6", "#0ea5e9", "#22d3ee"],
  ["#f97316", "#f59e0b", "#eab308"],
  ["#ef4444", "#f97316", "#f59e0b"],
  ["#8b5cf6", "#d946ef", "#ec4899"],
  ["#14b8a6", "#22c55e", "#84cc16"],
];
const colorsGrid = $("#theme-colors-grid");
function setColors(index) {
  const [primary, secondary, accent] = palettes[index] || palettes[0];
  root.style.setProperty("--color-primary", primary);
  root.style.setProperty("--color-secondary", secondary);
  root.style.setProperty("--color-accent", accent);
  [...colorsGrid.children].forEach((b, i) => {
    b.classList.toggle("ring-2", i === index);
    b.classList.toggle("ring-primary", i === index);
    b.classList.toggle("ring-offset-2", i === index);
    b.setAttribute("aria-pressed", i === index);
  });
  localStorage.setItem("palette", index);
}
palettes.forEach(([primary, secondary], i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "w-12 h-12 rounded-full cursor-pointer transition-transform hover:scale-110";
  button.style.background = `linear-gradient(135deg, ${primary}, ${secondary})`;
  button.setAttribute("aria-label", `لون ${i + 1}`);
  button.addEventListener("click", () => setColors(i));
  colorsGrid.appendChild(button);
});
setColors(Number(localStorage.getItem("palette")) || 0);

$("#reset-settings").addEventListener("click", () => {
  setFont("tajawal");
  setColors(0);
  setTheme("dark");
});
const topButton = $("#scroll-to-top");
topButton.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
function onScroll() {
  const hidden = window.scrollY < 400;
  topButton.classList.toggle("opacity-0", hidden);
  topButton.classList.toggle("invisible", hidden);
  updateActiveLink();
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
const selects = $$(".custom-select-wrapper").map((wrapper) => ({
  wrapper,
  trigger: wrapper.querySelector(".custom-select"),
  list: wrapper.querySelector(".custom-options"),
  arrow: wrapper.querySelector(".custom-select i"),
  text: wrapper.querySelector(".selected-text"),
}));
function setSelect(select, open) {
  select.list.classList.toggle("hidden", !open);
  select.arrow.style.rotate = open ? "180deg" : "";
  select.trigger.setAttribute("aria-expanded", open);
}
selects.forEach((select) => {
  const toggle = () => {
    const open = select.list.classList.contains("hidden");
    selects.forEach((other) => setSelect(other, false));
    setSelect(select, open);
  };
  select.trigger.addEventListener("click", toggle);
  select.trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  });
  select.wrapper.querySelectorAll(".custom-option").forEach((option) => {
    option.addEventListener("click", () => {
      select.text.textContent = option.dataset.value;
      select.text.classList.remove("text-slate-500", "dark:text-slate-400");
      setSelect(select, false);
    });
  });
});
document.addEventListener("click", (e) => {
  selects.forEach((select) => {
    if (!select.wrapper.contains(e.target)) setSelect(select, false);
  });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") selects.forEach((select) => setSelect(select, false));
});
const form = $("#contact form");
form.addEventListener("reset", () => {
  selects.forEach((select) => {
    select.text.textContent = select.trigger.dataset.name === "budget" ? "اختر الميزانية" : "اختر نوع المشروع";
    select.text.classList.add("text-slate-500", "dark:text-slate-400");
  });
});