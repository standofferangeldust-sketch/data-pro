const BRAND_NAME = "ByteForge";
const TG_USERNAME = "YOUR_TG_USERNAME";
const VK_USERNAME = "byteforge.data";
const MAX_LINK = "https://max.ru/u/f9LHodD0cOLlF0GzXOOisOX6-LLFrUQWC8q8B1xYIGfZq8qxcqHbObueumQ";
const CONTACT_EMAIL = "byteforgedata@gmail.com";

/* ===== Страницы и услуги ===== */
const PAGES = [
  { file: "index.html", title: "Главная", short: "Главная" },
  { file: "excel.html", title: "Excel и Таблицы", short: "Таблицы" },
  { file: "marketplaces.html", title: "Ozon и WB", short: "Маркетплейсы" },
  { file: "audio.html", title: "Транскрибация", short: "Аудио" },
  { file: "portfolio.html", title: "Кейсы и FAQ", short: "Кейсы" },
];

// Тарифы: [верхняя граница объёма, ставка за единицу]. Меняйте вместе с таблицами на страницах
const MIN_ORDER = 700;
const SERVICES = {
  excel: { title: "Данные в Excel / Google Таблицы", unit: "строк", tiers: [[100, 0], [500, 5], [3000, 4.5], [10000, 4], [Infinity, 3]], from: 10, to: 20000, step: 10, def: 500, perDay: 1500 },
  marketplaces: { title: "Карточки Ozon / Wildberries", unit: "карточек", tiers: [[5, 0], [10, 130], [50, 120], [200, 110], [Infinity, 95]], from: 5, to: 300, step: 1, def: 10, perDay: 15 },
  audio: { title: "Расшифровка аудио и видео", unit: "минут записи", tiers: [[40, 0], [100, 17], [300, 15], [700, 14], [Infinity, 13]], from: 1, to: 1000, step: 1, def: 60, perDay: 120 },
};
const URGENT_RATE = 1.3;
// false: строго по сетке. true: больший объём не бывает дешевле меньшего
const NO_PRICE_DROPS = false;

function priceFor(service, count) {
  const index = service.tiers.findIndex(([upTo]) => count <= upTo);
  let total = Math.max(count * service.tiers[index][1], MIN_ORDER);
  if (NO_PRICE_DROPS) {
    service.tiers.slice(0, index).forEach(([upTo, rate]) => (total = Math.max(total, upTo * rate)));
  }
  return { total, isFrom: index === service.tiers.length - 1 };
}

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const tgUrl = (text) =>
  `https://t.me/${TG_USERNAME}` + (text ? `?text=${encodeURIComponent(text)}` : "");

/* ===== Контакты ===== */
// Нейтральные значки. Официальные SVG из брендбуков сервисов можно вставить в icon
const svg = (body) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const mailUrl = (text) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Заказ ${BRAND_NAME}`)}` +
  (text ? `&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}` : "");

const CHANNELS = [
  { key: "tg", name: "Telegram", url: (text) => tgUrl(text), icon: svg('<path d="M21 4 3 11l6 2.5L11.5 20l3-4.5L19 19zM9 13.5 21 4"/>') },
  { key: "vk", name: "ВКонтакте", url: () => `https://vk.me/${VK_USERNAME}`, copy: true, icon: svg('<text x="12" y="16.5" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="currentColor" stroke="none">VK</text>') },
  { key: "max", name: "MAX", url: () => MAX_LINK, copy: true, icon: svg('<rect x="3" y="4" width="18" height="14" rx="4"/><path d="M8 18v3l4-3M8 14V8l4 4 4-4v6"/>') },
  { key: "mail", name: "E-mail", url: (text) => mailUrl(text), icon: svg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>') },
];

function contacts(modifier = "") {
  const items = CHANNELS.map((c) => {
    const external = c.key === "mail" ? "" : ' target="_blank" rel="noopener"';
    return `<a class="social-icon-btn social-icon-btn--${c.key}" href="${c.url()}"${external} data-channel="${c.key}" data-tip="${c.name}" aria-label="${c.name}">${c.icon}</a>`;
  }).join("");
  return `<div class="social-row ${modifier}">${items}</div>`;
}

/* ===== Логотип и фавикон ===== */
function mark(id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop stop-color="#3B82F6"/><stop offset="1" stop-color="#10B981"/>
    </linearGradient></defs>
    <rect width="64" height="64" rx="15" fill="#0D111A"/>
    <path d="M20 13h15a9.5 9.5 0 0 1 0 19H20zM20 32h18a9.5 9.5 0 0 1 0 19H20z" fill="none" stroke="url(#${id})" stroke-width="6" stroke-linejoin="round"/>
  </svg>`;
}

function injectFavicon() {
  $$('link[rel~="icon"]').forEach((link) => link.remove());
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = `data:image/svg+xml,${encodeURIComponent(mark("fav"))}`;
  document.head.append(link);
}

function logo(id) {
  const [, first, rest] = BRAND_NAME.match(/^(.[a-zа-я]*)(.*)$/);
  return `<a class="logo" href="index.html" aria-label="${BRAND_NAME}, на главную">${mark(id)}<b>${first}<span>${rest}</span></b></a>`;
}

/* ===== Стили элементов, которые создаёт скрипт ===== */
function injectStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .logo { display: inline-flex; align-items: center; gap: 10px; }
    .logo:hover { text-decoration: none; }
    .logo b span { background: linear-gradient(90deg, #3B82F6, #10B981); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .status { display: inline-flex; align-items: center; gap: 8px; margin-left: 10px; font-size: 0.82rem; color: #6ee7b7; white-space: nowrap; }
    .status i { width: 8px; height: 8px; border-radius: 50%; background: #10B981; animation: pulse 2s infinite; }
    @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(16,185,129,.6); } 70%, 100% { box-shadow: 0 0 0 9px rgba(16,185,129,0); } }
    .toast { left: auto; right: 16px; transform: translateY(12px); }
    .toast.is-visible { transform: none; }
    @media (min-width: 961px) and (max-width: 1180px) { .status span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
    @media (max-width: 960px) { .status { margin: 0; padding: 12px 16px; } }
    @media (prefers-reduced-motion: reduce) { .status i { animation: none; } }
  `;
  document.head.append(style);
}

/* ===== Шапка и футер ===== */
function currentPage() {
  // GitHub Pages открывает и /excel.html, и /excel
  const last = location.pathname.split("/").pop();
  const name = last.endsWith(".html") ? last : `${last}.html`;
  return PAGES.some((page) => page.file === name) ? name : "index.html";
}

function mount(id, position) {
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement("div");
    element.id = id;
    document.body[position](element);
  }
  return element;
}

function renderHeader() {
  const active = currentPage();
  const links = PAGES.map((page) =>
    `<a class="nav__link" href="${page.file}"${page.file === active ? ' aria-current="page"' : ""}>${page.title}</a>`
  ).join("");

  const root = mount("site-header", "prepend");
  root.style.display = "contents"; // иначе не сработает position: sticky
  root.innerHTML = `
    <header class="header">
      <div class="container header__inner">
        ${logo("logo-header")}
        <button class="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="nav"><span></span></button>
        <nav class="nav" id="nav" aria-label="Основное меню">
          ${links}
          <span class="status"><i></i><span>Принимаю заказы</span></span>
          ${contacts("social-row--header")}
        </nav>
      </div>
    </header>`;
}

function renderFooter() {
  const links = PAGES.map((page) => `<a href="${page.file}">${page.short}</a>`).join("");

  mount("site-footer", "append").innerHTML = `
    <footer class="compact-footer">
      <div class="container compact-footer__row">
        <div class="compact-footer__brand">
          ${logo("logo-footer")}
          <span>© ${new Date().getFullYear()} ${BRAND_NAME} • Официально по НПД (чек ФНС)</span>
        </div>
        <nav class="compact-footer__nav" aria-label="Разделы сайта">${links}</nav>
        <div class="compact-footer__contacts">
          ${contacts()}
          <button class="copy-badge" type="button" data-copy-email>Скопировать E-mail</button>
        </div>
      </div>
    </footer>`;
}

/* ===== Мобильное меню ===== */
function initBurger() {
  const burger = $(".burger");
  const nav = $("#nav");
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

/* ===== Telegram и Toast ===== */
let toastTimer;
function showToast(message, duration = 2500) {
  const toast = $(".toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), duration);
}

async function copyText(text, success, failure, duration) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(success, duration);
  } catch {
    showToast(failure, duration);
  }
}

function initContacts() {
  // Контейнер уведомления создаём заранее, чтобы его объявляли скринридеры
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.append(toast);

  $$("a[data-tg-link]").forEach((link) => {
    link.href = tgUrl(link.dataset.tgText);
    link.target = "_blank";
    link.rel = "noopener";
  });
  $$("[data-tg-nick]").forEach((el) => (el.textContent = `@${TG_USERNAME}`));

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-copy-tg]")) {
      copyText(`@${TG_USERNAME}`, `Ник @${TG_USERNAME} скопирован`, `Не удалось скопировать. Ник: @${TG_USERNAME}`);
    }
    if (e.target.closest("[data-copy-email]")) {
      copyText(CONTACT_EMAIL, "E-mail скопирован", `Не удалось скопировать. E-mail: ${CONTACT_EMAIL}`);
    }
    // ВК и MAX: ссылка откроется сама, а расчёт кладём в буфер
    const link = e.target.closest("[data-message]");
    if (link && CHANNELS.find((c) => c.key === link.dataset.channel).copy) {
      copyText(link.dataset.message, "Расчёт скопирован — вставьте в открывшийся чат!", "Не удалось скопировать расчёт. Напишите услугу и объём вручную.", 6000);
    }
  });
}

/* ===== Spotlight и появление при скролле ===== */
function initSpotlight() {
  document.addEventListener("mousemove", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${e.clientX - box.left}px`);
    card.style.setProperty("--mouse-y", `${e.clientY - box.top}px`);
  }, { passive: true });
}

function initReveal() {
  // Разделы ниже первого экрана получают эффект автоматически
  $$("main .section").forEach((section) => {
    if (section.getBoundingClientRect().top > innerHeight) section.classList.add("reveal");
  });

  const items = $$(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("active"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("active");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -40px 0px" });
  items.forEach((el) => observer.observe(el));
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
      <strong>Отправить расчёт в один клик:</strong>
      ${contacts()}
      <span class="muted">Для ВКонтакте и MAX расчёт скопируется: вставьте его в чат.</span>
    </div>`;

  const service = $('[name="service"]', root);
  const qty = $('[name="qty"]', root);
  const urgent = $('[name="urgent"]', root);

  function update() {
    const s = SERVICES[service.value];
    const count = Number(qty.value);
    const days = Math.ceil(count / s.perDay);

    urgent.disabled = days > 1; // срочность только для объёма на один день
    if (urgent.disabled) urgent.checked = false;
    const hint = $("[data-hint]", root);
    hint.hidden = !urgent.disabled;
    hint.textContent = `Сегодня успею не больше ${s.perDay} ${s.unit}.`;

    const price = priceFor(s, count);
    const total = Math.round(price.total * (urgent.checked ? URGENT_RATE : 1));
    const money = `${price.isFrom ? "от " : ""}${total.toLocaleString("ru-RU")} ₽`;
    const term = urgent.checked ? "сегодня" : `до ${days} раб. дн.`;
    const volume = `Объём (${s.unit}): ${count.toLocaleString("ru-RU")}`;

    qty.style.setProperty("--fill", `${((count - s.from) / (s.to - s.from)) * 100}%`);
    $("[data-volume]", root).textContent = volume;
    $("output", root).textContent = money;
    $("[data-term]", root).textContent = `Срок: ${term}`;
    const message =
      `Здравствуйте! Заказ с сайта ${BRAND_NAME}.\n` +
      `Услуга: ${s.title}\n${volume}\n` +
      `Срочно: ${urgent.checked ? "да" : "нет"}\nСрок: ${term}\nРасчёт на сайте: ${money}`;
    $$("[data-channel]", root).forEach((link) => {
      link.href = CHANNELS.find((c) => c.key === link.dataset.channel).url(message);
      link.dataset.message = message;
    });
  }

  function selectService() {
    const s = SERVICES[service.value];
    Object.assign(qty, { min: s.from, max: s.to, step: s.step }); // границы до значения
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
  const buttons = $$(".faq__btn", root);
  const set = (button, open) => {
    button.setAttribute("aria-expanded", String(open));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
  };
  buttons.forEach((button) => {
    set(button, false);
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") !== "true";
      buttons.forEach((other) => set(other, false));
      set(button, open);
    });
  });
}

/* ===== Запуск ===== */
function init() {
  injectFavicon();
  injectStyles();
  renderHeader();
  renderFooter();
  initBurger();
  initContacts();
  $$("[data-calculator]").forEach(initCalculator);
  $$("[data-accordion]").forEach(initAccordion);
  initSpotlight();
  initReveal();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
