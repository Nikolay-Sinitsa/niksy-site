/// order form //

const ORDER_SERVICES = [
  { value: "html", label: "Чистый код HTML / SCSS / JS" },
  { value: "elementor", label: "Elementor лендинг" },
  { value: "wordpress", label: "WordPress + Elementor" },
  { value: "woocommerce", label: "WooCommerce магазин" },
  { value: "clean-wordpress", label: "Чистый код + WordPress" },
  { value: "react", label: "React / Next.js проект" },
  { value: "support", label: "Доработки и поддержка" },
  { value: "budget", label: "Сайт под ваш бюджет" },
];

const SUCCESS_TITLE = "Заявка отправлена";
const SUCCESS_TEXT =
  "Спасибо! Я получу вашу заявку и свяжусь с вами в ближайшее время по указанному способу связи.";

let modalRoot = null;
let modalForm = null;
let modalServiceSelect = null;
let modalStatus = null;
let modalFormView = null;
let modalSuccessView = null;
let lastFocusElement = null;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildServiceOptions(selectedValue = "") {
  return ORDER_SERVICES.map(({ value, label }) => {
    const selected = value === selectedValue ? " selected" : "";
    return `<option value="${value}"${selected}>${escapeHtml(label)}</option>`;
  }).join("");
}

function isValidService(value) {
  return ORDER_SERVICES.some((item) => item.value === value);
}

function getServiceLabel(value) {
  return ORDER_SERVICES.find((item) => item.value === value)?.label || value;
}

function closeMobileMenu() {
  document.querySelector(".header")?.classList.remove("menu-open");
  document.querySelector(".header__burger")?.classList.remove("active");
  document.body.classList.remove("menu-open");
  document.querySelector(".header__overlay")?.setAttribute("aria-hidden", "true");
}

function createModal() {
  if (document.getElementById("order-modal")) {
    modalRoot = document.getElementById("order-modal");
    modalForm = modalRoot.querySelector(".order-modal__form");
    modalServiceSelect = modalRoot.querySelector("#order-service");
    modalStatus = modalRoot.querySelector(".order-modal__status");
    modalFormView = modalRoot.querySelector(".order-modal__form-view");
    modalSuccessView = modalRoot.querySelector(".order-modal__success-view");
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <div class="order-modal" id="order-modal" aria-hidden="true">
      <div class="order-modal__overlay" data-order-modal-close></div>
      <div
        class="order-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-modal-title">
        <button
          class="order-modal__close"
          type="button"
          aria-label="Закрыть"
          data-order-modal-close>
          ×
        </button>

        <div class="order-modal__form-view">
          <form class="order-modal__form about__form" novalidate>
            <h2 class="order-modal__title" id="order-modal-title">Оставить заявку</h2>

            <div class="about__form-row">
              <div class="about__form-field">
                <label class="about__form-label" for="order-name">Имя</label>
                <input
                  class="about__form-input"
                  id="order-name"
                  type="text"
                  name="name"
                  placeholder="Иван"
                  autocomplete="name" />
              </div>

              <div class="about__form-field">
                <label class="about__form-label" for="order-contact">
                  Предпочтительный вид связи
                </label>
                <input
                  class="about__form-input"
                  id="order-contact"
                  type="text"
                  name="contact"
                  placeholder="Telegram или email"
                  autocomplete="email" />
              </div>
            </div>

            <div class="about__form-field">
              <label class="about__form-label" for="order-service">Какой сайт нужен</label>
              <select class="about__form-select" id="order-service" name="service">
                ${buildServiceOptions()}
              </select>
            </div>

            <div class="about__form-field">
              <label class="about__form-label" for="order-message">Сообщение</label>
              <textarea
                class="about__form-textarea"
                id="order-message"
                name="message"
                placeholder="Опишите задачу и пожелания"></textarea>
            </div>

            <button class="about__form-btn" type="submit">Отправить заявку</button>
            <p class="about__form-status order-modal__status" hidden></p>
          </form>
        </div>

        <div class="order-modal__success-view is-hidden">
          <div class="order-modal__success-icon" aria-hidden="true">✓</div>
          <h2 class="order-modal__success-title">${SUCCESS_TITLE}</h2>
          <p class="order-modal__success-text">${SUCCESS_TEXT}</p>
          <button class="about__form-btn" type="button" data-order-modal-close>
            Закрыть
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(wrapper.firstElementChild);

  modalRoot = document.getElementById("order-modal");
  modalForm = modalRoot.querySelector(".order-modal__form");
  modalServiceSelect = modalRoot.querySelector("#order-service");
  modalStatus = modalRoot.querySelector(".order-modal__status");
  modalFormView = modalRoot.querySelector(".order-modal__form-view");
  modalSuccessView = modalRoot.querySelector(".order-modal__success-view");

  modalRoot.querySelectorAll("[data-order-modal-close]").forEach((element) => {
    element.addEventListener("click", closeOrderModal);
  });

  modalForm.addEventListener("submit", handleModalSubmit);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalRoot?.classList.contains("is-open")) {
      closeOrderModal();
    }
  });
}

function showModalStatus(text, type) {
  if (!modalStatus) return;

  modalStatus.textContent = text;
  modalStatus.hidden = !text;
  modalStatus.classList.remove("about__form-status--success", "about__form-status--error");

  if (type) {
    modalStatus.classList.add(`about__form-status--${type}`);
  }
}

function resetModalViews() {
  modalFormView?.classList.remove("is-hidden");
  modalSuccessView?.classList.add("is-hidden");
  showModalStatus("", "");
}

function collectModalData() {
  return {
    name: document.getElementById("order-name")?.value.trim() || "",
    contact: document.getElementById("order-contact")?.value.trim() || "",
    service: modalServiceSelect?.value || "",
    message: document.getElementById("order-message")?.value.trim() || "",
    source: modalForm?.dataset.source || "modal",
    calculator: modalForm?.dataset.calculator
      ? JSON.parse(modalForm.dataset.calculator)
      : null,
  };
}

function validateOrderData(data) {
  if (!data.name) {
    return { ok: false, message: "Укажите имя", field: "order-name" };
  }

  if (!data.contact) {
    return {
      ok: false,
      message: "Укажите Telegram или email для связи",
      field: "order-contact",
    };
  }

  return { ok: true };
}

async function submitOrder(data) {
  // TODO: POST /api/order on Node.js backend when ready.
  void data;
  return { ok: true };
}

function showModalSuccess() {
  modalFormView?.classList.add("is-hidden");
  modalSuccessView?.classList.remove("is-hidden");
}

function showInlineSuccess(form) {
  const formView = form.querySelector(".about__form-fields");
  const successView = form.querySelector(".about__success");

  formView?.classList.add("is-hidden");
  successView?.classList.add("is-visible");
}

function fillModalForm({ service = "", name = "", contact = "", message = "", source = "modal", calculator = null }) {
  const nameInput = document.getElementById("order-name");
  const contactInput = document.getElementById("order-contact");
  const messageInput = document.getElementById("order-message");

  if (modalServiceSelect) {
    modalServiceSelect.innerHTML = buildServiceOptions(isValidService(service) ? service : "html");
    if (isValidService(service)) {
      modalServiceSelect.value = service;
    }
  }

  if (nameInput) nameInput.value = name;
  if (contactInput) contactInput.value = contact;
  if (messageInput) messageInput.value = message;

  modalForm.dataset.source = source;
  modalForm.dataset.calculator = calculator ? JSON.stringify(calculator) : "";
}

function openOrderModal(options = {}) {
  createModal();
  closeMobileMenu();
  resetModalViews();
  fillModalForm(options);

  lastFocusElement = document.activeElement;
  modalRoot.classList.add("is-open");
  modalRoot.setAttribute("aria-hidden", "false");
  document.body.classList.add("order-modal-open");

  window.setTimeout(() => {
    const focusTarget = options.name
      ? document.getElementById("order-contact")
      : document.getElementById("order-name");
    focusTarget?.focus();
  }, 120);
}

function closeOrderModal() {
  if (!modalRoot) return;

  modalRoot.classList.remove("is-open");
  modalRoot.setAttribute("aria-hidden", "true");
  document.body.classList.remove("order-modal-open");
  resetModalViews();
  modalForm?.reset();
  lastFocusElement?.focus?.();
}

async function handleModalSubmit(event) {
  event.preventDefault();

  const data = collectModalData();
  const validation = validateOrderData(data);

  if (!validation.ok) {
    showModalStatus(validation.message, "error");
    document.getElementById(validation.field)?.focus();
    return;
  }

  showModalStatus("Отправляем заявку...", "");

  try {
    await submitOrder(data);
    modalForm.reset();
    showModalSuccess();
  } catch {
    showModalStatus("Не удалось отправить заявку. Попробуйте ещё раз.", "error");
  }
}

async function handleInlineFormSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const data = {
    name: form.querySelector("#about-name")?.value.trim() || "",
    contact: form.querySelector("#about-contact")?.value.trim() || "",
    service: form.querySelector("#about-service")?.value || "",
    message: form.querySelector("#about-message")?.value.trim() || "",
    source: "about",
    calculator: null,
  };

  const validation = validateOrderData({
    ...data,
    name: data.name,
    contact: data.contact,
  });

  const status = form.querySelector(".about__form-status");

  if (!validation.ok) {
    if (status) {
      status.hidden = false;
      status.textContent = validation.message;
      status.classList.remove("about__form-status--success");
      status.classList.add("about__form-status--error");
    }

    const fieldId = validation.field === "order-name" ? "about-name" : "about-contact";
    document.getElementById(fieldId)?.focus();
    return;
  }

  try {
    await submitOrder(data);
    form.reset();
    showInlineSuccess(form);
  } catch {
    if (status) {
      status.hidden = false;
      status.textContent = "Не удалось отправить заявку. Попробуйте ещё раз.";
      status.classList.remove("about__form-status--success");
      status.classList.add("about__form-status--error");
    }
  }
}

function handleOrderTriggerClick(event) {
  event.preventDefault();
  openOrderModal({ service: event.currentTarget.dataset.service || "" });
}

function initOrderTriggers() {
  document.querySelectorAll(".order-trigger").forEach((trigger) => {
    if (trigger.tagName === "BUTTON" && !trigger.type) {
      trigger.type = "button";
    }

    trigger.addEventListener("click", handleOrderTriggerClick);
  });
}

function initInlineAboutForm() {
  const aboutForm = document.querySelector(".about__form");

  if (!aboutForm || aboutForm.classList.contains("order-modal__form")) return;

  aboutForm.addEventListener("submit", handleInlineFormSubmit);
}

createModal();
initOrderTriggers();
initInlineAboutForm();

window.NiksyOrderForm = {
  open: openOrderModal,
  close: closeOrderModal,
  getServiceLabel,
};
