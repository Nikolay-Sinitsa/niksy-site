document.addEventListener("DOMContentLoaded", () => {
  const heroSwiperEl = document.querySelector(".hero-swiper");

  if (!heroSwiperEl || typeof Swiper === "undefined") {
    return;
  }

  new Swiper(".hero-swiper", {
    loop: true,
    speed: 650,
    spaceBetween: 0,
    slidesPerView: 1,
    autoHeight: true,
    watchOverflow: true,
    autoplay: {
      delay: 6000,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
    pagination: {
      el: ".hero-swiper__pagination",
      clickable: true,
    },
    navigation: {
      nextEl: ".hero-swiper__next",
      prevEl: ".hero-swiper__prev",
    },
  });
});
