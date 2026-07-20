document.addEventListener("DOMContentLoaded", () => {
  const STAR_COUNT = 80; // при желании увеличь/уменьши для баланса красоты и производительности

  let banner = document.querySelector(".banner");
  if (!banner) {
    banner = document.createElement("div");
    banner.className = "banner";
    document.body.prepend(banner);
  }

  Object.assign(banner.style, {
    position: "fixed",
    inset: "0",
    zIndex: "-1",
    overflow: "hidden",
    pointerEvents: "none",
  });

  const colors = [
    "#F5F5F5", // Белый дым
    "#FAFAFA", // Снежный
    "#F8F8FF", // Призрачный белый
    "#FFF5EE", // Морская раковина
    "#FFFAF0", // Цвет слоновой кости
    "#FFFFF0", // Молочный белый
    "#FDF5E6", // Старое кружево
    "#FFF8DC", // Кукурузный шелк
    "#F0FFF0", // Медовый роса
    "#F0FFFF", // Лазурный
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const star = createStar(colors);
    banner.appendChild(star);
    animateStar(star);
  }

  function createStar(colors) {
    const star = document.createElement("div");
    const size = Math.random() * 4 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];

    Object.assign(star.style, {
      position: "absolute",
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "50%",
      backgroundColor: color,
      boxShadow: `0 0 ${size * 2}px ${size / 2}px ${color}`,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      willChange: "transform",
    });

    const blink = () => {
      star.style.opacity = Math.random() * 0.7 + 0.3;
      setTimeout(blink, Math.random() * 2000 + 500);
    };
    blink();

    return star;
  }

  function animateStar(star) {
    const speed = Math.random() * 0.8 + 0.3;
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.random() * 50 + 20;

    const centerX = parseFloat(star.style.left);
    const centerY = parseFloat(star.style.top);

    (function move(time = 0) {
      const x = centerX + Math.cos(angle + time * speed) * distance;
      const y = centerY + Math.sin(angle + time * speed) * distance * 0.5;

      star.style.transform = `translate(${x}px, ${y}px) scale(${1 + Math.sin(time * 2) * 0.2})`;

      requestAnimationFrame((t) => move(t / 1400));
    })();
  }
});

/// burger//

const header = document.querySelector(".header");
const headerBurger = document.querySelector(".header__burger");
const headerOverlay = document.querySelector(".header__overlay");
const headerNavLinks = document.querySelectorAll(".header__nav-link");

function closeMenu() {
  header?.classList.remove("menu-open");
  headerBurger?.classList.remove("active");
  document.body.classList.remove("menu-open");
  headerOverlay?.setAttribute("aria-hidden", "true");
}

headerBurger?.addEventListener("click", () => {
  const isOpen = header?.classList.toggle("menu-open");
  headerBurger.classList.toggle("active");
  document.body.classList.toggle("menu-open", Boolean(isOpen));
  headerOverlay?.setAttribute("aria-hidden", isOpen ? "false" : "true");
});

headerOverlay?.addEventListener("click", closeMenu);

headerNavLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

/// faq //

document.querySelectorAll(".faq__question").forEach((question) => {
  const header = question.querySelector(".faq__question-header");
  if (!header) return;

  header.setAttribute("aria-expanded", "false");

  header.addEventListener("click", () => {
    const isOpen = question.classList.toggle("is-open");
    header.setAttribute("aria-expanded", String(isOpen));
  });
});
