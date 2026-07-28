document.addEventListener("DOMContentLoaded", () => {
  const heroSwiperEl = document.querySelector(".hero-swiper");

  if (!heroSwiperEl || typeof Swiper === "undefined") {
    return;
  }

  const paginationEl = heroSwiperEl.querySelector(".hero-swiper__pagination");
  const mobileMq = window.matchMedia("(max-width: 560px)");

  const placePagination = (swiper) => {
    if (!paginationEl) {
      return;
    }

    if (!mobileMq.matches) {
      if (paginationEl.parentElement !== heroSwiperEl) {
        heroSwiperEl.appendChild(paginationEl);
      }
      return;
    }

    const activeSlide =
      swiper?.slides?.[swiper.activeIndex] ||
      heroSwiperEl.querySelector(".swiper-slide-active");
    const slot = activeSlide?.querySelector(".hero__pagination-slot");

    if (slot && paginationEl.parentElement !== slot) {
      slot.appendChild(paginationEl);
    }
  };

  const swiper = new Swiper(".hero-swiper", {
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
    on: {
      init(instance) {
        placePagination(instance);
      },
      slideChange(instance) {
        placePagination(instance);
      },
      resize(instance) {
        placePagination(instance);
      },
    },
  });

  const onViewportChange = () => placePagination(swiper);
  if (typeof mobileMq.addEventListener === "function") {
    mobileMq.addEventListener("change", onViewportChange);
  } else if (typeof mobileMq.addListener === "function") {
    mobileMq.addListener(onViewportChange);
  }
});
