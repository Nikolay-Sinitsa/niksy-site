/// calculator //

const CALC_SERVICES = {
  html: {
    label: "HTML / SCSS / JS",
    base: 110,
    includedPages: 4,
    extraPage: 10,
  },
  elementor: {
    label: "Elementor лендинг",
    base: 75,
    includedPages: 1,
    extraPage: 15,
  },
  wordpress: {
    label: "WordPress + Elementor",
    base: 120,
    includedPages: 3,
    extraPage: 25,
  },
  woocommerce: {
    label: "WooCommerce магазин",
    base: 200,
    includedPages: 1,
    extraPage: 40,
  },
  "clean-wordpress": {
    label: "Чистый код + WordPress",
    base: 420,
    includedPages: 5,
    extraPage: 25,
  },
  react: {
    label: "React / Next.js",
    base: 420,
    includedPages: 5,
    extraPage: 15,
  },
  support: {
    label: "Доработки и поддержка",
    custom: true,
  },
};

const CALC_DESIGN = {
  simple: { label: "Простой сайт", add: 0 },
  reference: { label: "Есть референс", add: 0 },
  figma: { label: "Готовый Figma", add: 0 },
  custom: { label: "Индивидуальный дизайн", add: 80 },
};

const CALC_DEADLINE = {
  normal: { label: "Без срочности", factor: 1 },
  fast: { label: "Быстрее", factor: 1.1 },
  urgent: { label: "Срочный запуск", factor: 1.2 },
};

function formatUsd(amount) {
  return `от ${amount}$`;
}

function getPagesLabel(count) {
  if (count >= 12) return "более 10 страниц";
  if (count === 1) return "1 страница";
  if (count >= 2 && count <= 4) return `${count} страницы`;
  return `${count} страниц`;
}

function calculateProject({ service, pages, design, deadline }) {
  const serviceCfg = CALC_SERVICES[service];

  if (!serviceCfg) {
    return null;
  }

  if (serviceCfg.custom) {
    return {
      format: serviceCfg.label,
      volume: "По объёму задачи",
      price: "от 30$ / час",
      note: "Точную сумму уточним после описания задачи.",
    };
  }

  const pagesCount = Number(pages) || 1;
  const extraPages = Math.max(0, pagesCount - serviceCfg.includedPages);
  let total = serviceCfg.base + extraPages * serviceCfg.extraPage;

  total += CALC_DESIGN[design]?.add ?? 0;
  total *= CALC_DEADLINE[deadline]?.factor ?? 1;

  total = Math.round(total);

  let note = "";
  if (service === "woocommerce" && total <= 220) {
    note = "Сложные магазины часто в диапазоне 200–300$.";
  }
  if (service === "html" && pagesCount <= 4) {
    note = "До 4 страниц входит в базовый пакет 110$.";
  }
  if (service === "clean-wordpress" && pagesCount <= 5) {
    note = "До 5 страниц — базовый пакет. Дальше +25$ за страницу.";
  }
  if (service === "react" && pagesCount <= 5) {
    note = "До 5 страниц — базовый пакет. Дальше +15$ за страницу.";
  }
  if (service === "elementor" && pagesCount > 1) {
    note = "Для нескольких страниц часто выгоднее HTML или WordPress + Elementor.";
  }

  return {
    format: serviceCfg.label,
    volume: getPagesLabel(pagesCount),
    price: formatUsd(total),
    note,
  };
}

function initCalculator() {
  const form = document.querySelector(".calculation__form");
  if (!form) return;

  const serviceSelect = form.querySelector("#service-type");
  const pagesSelect = form.querySelector("#pages-count");
  const designSelect = form.querySelector("#design");
  const deadlineSelect = form.querySelector("#deadline");
  const contactInput = form.querySelector("#contact");

  const resultText = document.querySelector(".calculation__result-text");
  const resultFormat = document.querySelector("#calc-result-format");
  const resultVolume = document.querySelector("#calc-result-volume");
  const resultPrice = document.querySelector("#calc-result-price");
  const resultContact = document.querySelector("#calc-result-contact");

  if (
    !serviceSelect ||
    !pagesSelect ||
    !designSelect ||
    !deadlineSelect ||
    !resultFormat ||
    !resultVolume ||
    !resultPrice ||
    !resultContact
  ) {
    return;
  }

  function renderResult(fromSubmit = false) {
    const result = calculateProject({
      service: serviceSelect.value,
      pages: pagesSelect.value,
      design: designSelect.value,
      deadline: deadlineSelect.value,
    });

    if (!result) return;

    resultFormat.textContent = result.format;
    resultVolume.textContent = result.volume;
    resultPrice.textContent = result.price;
    resultContact.textContent = contactInput?.value.trim() || "—";

    if (resultText) {
      resultText.textContent = result.note
        ? result.note
        : fromSubmit
          ? "Оценка готова. Откроется форма заявки — проверьте данные и отправьте."
          : "Оценка обновляется при изменении параметров.";
    }
  }

  [serviceSelect, pagesSelect, designSelect, deadlineSelect].forEach((field) => {
    field.addEventListener("change", () => renderResult(false));
  });

  contactInput?.addEventListener("input", () => renderResult(false));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    renderResult(true);

    const businessInput = form.querySelector("#business-type");
    const messageInput = form.querySelector("#message");
    const nameInput = form.querySelector("#client-name");
    const result = calculateProject({
      service: serviceSelect.value,
      pages: pagesSelect.value,
      design: designSelect.value,
      deadline: deadlineSelect.value,
    });

    if (!result) return;

    const summaryLines = [
      "Данные из калькулятора:",
      `Услуга: ${result.format}`,
      `Страниц: ${result.volume}`,
      `Дизайн: ${CALC_DESIGN[designSelect.value]?.label || "—"}`,
      `Срок: ${CALC_DEADLINE[deadlineSelect.value]?.label || "—"}`,
      `Оценка: ${result.price}`,
    ];

    const business = businessInput?.value.trim();
    const userMessage = messageInput?.value.trim();

    if (business) {
      summaryLines.push(`Тип бизнеса: ${business}`);
    }

    if (userMessage) {
      summaryLines.push("", "Описание проекта:", userMessage);
    }

    if (result.note) {
      summaryLines.push("", result.note);
    }

    window.NiksyOrderForm?.open({
      service: serviceSelect.value,
      name: nameInput?.value.trim() || "",
      contact: contactInput?.value.trim() || "",
      message: summaryLines.join("\n"),
      source: "calculator",
      calculator: {
        service: serviceSelect.value,
        pages: pagesSelect.value,
        design: designSelect.value,
        deadline: deadlineSelect.value,
        estimatedPrice: result.price,
        business: business || "",
      },
    });
  });

  renderResult(false);
}

document.addEventListener("DOMContentLoaded", initCalculator);
