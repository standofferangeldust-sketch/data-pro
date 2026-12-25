"use strict";

/* ===== Настройки: меняйте здесь ===== */
const TG_USERNAME = "YOUR_USERNAME"; // без символа @
const SITE_NAME = "Data<span>Desk</span>";

const PAGES = [
  { file: "index.html", title: "Главная" },
  { file: "excel.html", title: "Excel и Таблицы" },
  { file: "marketplaces.html", title: "Ozon и WB" },
  { file: "audio.html", title: "Транскрибация" },
  { file: "portfolio.html", title: "Кейсы и FAQ" },
];

// Цены, объёмы и скорость примерные: замените на свои
const SERVICES = {
  excel: { title: "Данные в Excel / Google Таблицы", unit: "строк", price: 2.8, min: 500, from: 100, to: 10000, step: 100, def: 500, perDay: 1500 },
  marketplaces: { title: "Карточки Ozon / Wildberries", unit: "карточек", price: 100, bulk: { from: 20, price: 90 }, min: 500, from: 1, to: 100, step: 1, def: 10, perDay: 15 },
  audio: { title: "Расшифровка аудио и видео", unit: "минут записи", price: 700 / 60, bulk: { from: 180, price: 630 / 60 }, min: 500, from: 10, to: 600, step: 10, def: 60, perDay: 120 },
};
const URGENT_RATE = 1.3;

const tgUrl = (text) =>
  `https://t.me/${TG_USERNAME}` + (text ? `?text=${encodeURIComponent(text)}` : "");

/* ===== Текущая страница ===== */
function currentPage() {
  // GitHub Pages открывает и /excel.html, и /excel
  const last = location.pathname.split("/").pop();
  const name = last && last.endsWith(".html") ? last : `${last}.html`;
  return PAGES.some((p) => p.file === name) ? name : "index.html";
}

/* ===== Шапка и футер ===== */
function mount(id, position) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    document.body[position](el);
  }
  return el;
}

function navLinks(className) {
  const active = currentPage();
  return PAGES.map((p) => {
    const current = p.file === active ? ' aria-current="page"' : "";
    return `<a class="${className}" href="${p.file}"${current}>${p.title}</a>`;
  }).join("");
}

function renderHeader() {
  const root = mount("site-header", "prepend");
  // display: contents, чтобы position: sticky работал относительно body
  root.style.display = "contents";
  root.innerHTML = `
    <header class="header">
      <div class="container header__inner">
        <a class="logo" href="index.html">${SITE_NAME}</a>
        <button class="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="nav"><span></span></button>
        <nav class="nav" id="nav" aria-label="Основное меню">
          ${navLinks("nav__link")}
          <a class="btn btn--primary" data-tg-link>Написать в Telegram</a>
        </nav>
      </div>
    </header>`;
}

function renderFooter() {
  const services = Object.entries(SERVICES)
    .map(([key, s]) => `<li><a href="${key}.html">${s.title}</a></li>`)
    .join("");

  mount("site-footer", "append").innerHTML = `
    <footer class="footer">
      <div class="container">
        <div class="footer__grid">
          <div>
            <p class="logo">${SITE_NAME}</p>
            <p class="muted">Таблицы, карточки товаров и расшифровки. Самозанятый (НПД), чек из ФНС на каждую оплату.</p>
          </div>
          <div><h3>Услуги</h3><ul>${services}</ul></div>
          <div>
            <h3>Связаться</h3>
            <ul>
              <li><a data-tg-link>Telegram: <span data-tg-nick></span></a></li>
              <li><button class="btn" type="button" data-copy-tg>Скопировать ник</button></li>
            </ul>
          </div>
        </div>
        <p class="footer__bottom">© ${new Date().getFullYear()} ${SITE_NAME}. Информация на сайте не является публичной офертой.</p>
      </div>
    </footer>`;
}

/* ===== Мобильное меню ===== */
function initBurger() {
  const burger = document.querySelector(".burger");
  const nav = document.getElementById("nav");
  const toggle = (open) => {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  };

  burger.addEventListener("click", () => toggle(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && toggle(false));
  document.addEventListener("click", (e) => !e.target.closest(".header") && toggle(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      toggle(false);
      burger.focus();
    }
  });
  matchMedia("(min-width: 961px)").addEventListener("change", () => toggle(false));
}

/* ===== Копирование и уведомления ===== */
let toastTimer;
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`Скопировано: ${text}`);
  } catch {
    // Например, при открытии файла без HTTPS
    showToast(`Не удалось скопировать. Ник: ${text}`);
  }
}

/* ===== Калькулятор: <div data-calculator="audio"></div> ===== */
function initCalculator(root) {
  const options = Object.entries(SERVICES)
    .map(([key, s]) => `<option value="${key}">${s.title}</option>`)
    .join("");

  root.classList.add("calc");
  root.innerHTML = `
    <div class="calc__fields">
      <label class="field">Услуга<select class="input" name="service">${options}</select></label>
      <label class="field"><span data-volume></span><input class="range" name="qty" type="range"></label>
      <label class="check"><input type="checkbox" name="urgent"> Срочно сегодня (+30%)</label>
      <p class="muted" data-hint hidden></p>
    </div>
    <div class="calc__result">
      <span class="muted">Предварительная стоимость</span>
      <output class="calc__price" aria-live="polite"></output>
      <span data-term></span>
      <span class="muted">Срок считается с получения всех файлов. Точные цену и срок подтверждаю в чате.</span>
      <a class="btn btn--primary" target="_blank" rel="noopener" data-order>Отправить расчёт в Telegram</a>
    </div>`;

  const find = (selector) => root.querySelector(selector);
  const service = find('[name="service"]');
  const qty = find('[name="qty"]');
  const urgent = find('[name="urgent"]');

  function update() {
    const s = SERVICES[service.value];
    const count = Number(qty.value);
    const days = Math.ceil(count / s.perDay);

    // Срочность доступна, только если объём реально сделать за день
    urgent.disabled = days > 1;
    if (urgent.disabled) urgent.checked = false;
    find("[data-hint]").hidden = !urgent.disabled;
    find("[data-hint]").textContent = `Сегодня успею не больше ${s.perDay} ${s.unit}.`;

    // Оптовая цена; меньший объём не может стоить дороже оптового порога
    let base = count * s.price;
    if (s.bulk) {
      base = count >= s.bulk.from ? count * s.bulk.price : Math.min(base, s.bulk.from * s.bulk.price);
    }
    const total = Math.round(Math.max(base, s.min) * (urgent.checked ? URGENT_RATE : 1));
    const money = `${total.toLocaleString("ru-RU")} ₽`;
    const term = urgent.checked ? "сегодня" : `до ${days} раб. дн.`;
    const volume = `Объём (${s.unit}): ${count.toLocaleString("ru-RU")}`;

    find("[data-volume]").textContent = volume;
    find("output").textContent = money;
    find("[data-term]").textContent = `Срок: ${term}`;
    find("[data-order]").href = tgUrl(
      `Здравствуйте! Услуга: ${s.title}. ${volume}. ` +
      `Срочно: ${urgent.checked ? "да" : "нет"}. Срок: ${term}. Расчёт на сайте: ${money}.`
    );
  }

  function selectService() {
    const s = SERVICES[service.value];
    // Границы задаём до значения, иначе браузер его обрежет
    Object.assign(qty, { min: s.from, max: s.to, step: s.step });
    qty.value = s.def;
    update();
  }

  if (SERVICES[root.dataset.calculator]) service.value = root.dataset.calculator;
  service.addEventListener("change", selectService);
  qty.addEventListener("input", update);
  urgent.addEventListener("change", update);
  selectService();
}

/* ===== Аккордеон FAQ ===== */
function initAccordion(root) {
  const buttons = root.querySelectorAll(".faq__btn");
  const set = (button, open) => {
    button.setAttribute("aria-expanded", String(open));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  };

  buttons.forEach((button) => {
    set(button, false); // без JavaScript все ответы остаются открытыми
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      buttons.forEach((other) => set(other, false));
      set(button, open);
    });
  });
}

/* ===== Запуск ===== */
function init() {
  renderHeader();
  renderFooter();
  initBurger();
  document.querySelectorAll("[data-accordion]").forEach(initAccordion);
  document.querySelectorAll("[data-calculator]").forEach(initCalculator);

  document.querySelectorAll("[data-tg-link]").forEach((a) => {
    a.href = tgUrl(a.dataset.tgText); // data-tg-text: готовое сообщение
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll("[data-tg-nick]").forEach((el) => (el.textContent = `@${TG_USERNAME}`));
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-copy-tg]")) copyText(`@${TG_USERNAME}`);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
