"use strict";

const LOCALE = document.documentElement.lang || "ru";

const PRODUCTS = [
  { id: "yirgacheffe", type: "filter", origin: "Эфиопия", name: "Иргачефф", notes: "Жасмин, бергамот, лимонная цедра. Лёгкое чайное тело.", price: 1290 },
  { id: "huila", type: "espresso", origin: "Колумбия", name: "Уила", notes: "Карамель, красное яблоко, молочный шоколад.", price: 1090 },
  { id: "nyeri", type: "filter", origin: "Кения", name: "Ньери AA", notes: "Чёрная смородина, томат, грейпфрут. Яркая сочная кислотность.", price: 1490 },
  { id: "cerrado", type: "espresso", origin: "Бразилия", name: "Серрадо", notes: "Фундук, какао, тростниковый сахар. Плотное тело для молочных напитков.", price: 890 },
  { id: "guji", type: "filter", origin: "Эфиопия", name: "Гуджи натуральная", notes: "Клубника, черника, тёмный шоколад.", price: 1390 },
  { id: "blend", type: "espresso", origin: "Бленд", name: "Утренний бленд", notes: "Бразилия и Колумбия. Орехи, карамель, мягкая сладость.", price: 990 },
  { id: "decaf-colombia", type: "decaf", origin: "Колумбия", name: "Декаф Сахарный тростник", notes: "Декофеинизация этилацетатом из сахарного тростника. Ирис, слива.", price: 1190 },
  { id: "decaf-blend", type: "decaf", origin: "Бленд", name: "Вечерний декаф", notes: "Молочный шоколад, печенье. Без горечи даже в эспрессо.", price: 1090 },
];

const FILTER_LABELS = { all: "Все", espresso: "Эспрессо", filter: "Фильтр", decaf: "Без кофеина" };

const priceFormat = new Intl.NumberFormat(LOCALE, { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" });
const countFormat = new Intl.PluralRules(LOCALE);

/* ---------- Catalog ---------- */

const list = document.getElementById("product-list");
const emptyState = document.getElementById("empty-state");
const catalogStatus = document.getElementById("catalog-status");
const chips = Array.from(document.querySelectorAll(".chip"));

function pluralizePositions(n) {
  const forms = { one: "позиция", few: "позиции", many: "позиций", other: "позиции" };
  return `${n} ${forms[countFormat.select(n)]}`;
}

function renderProducts(filter) {
  const items = filter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.type === filter);
  const fragment = document.createDocumentFragment();

  for (const p of items) {
    const li = document.createElement("li");
    li.className = "card";
    li.innerHTML = `
      <p class="card-origin"></p>
      <h3></h3>
      <p class="card-notes"></p>
      <div class="card-footer">
        <span class="price"></span>
        <a class="button button-small button-ghost" href="#subscribe" data-coffee="${p.id}">Выбрать</a>
      </div>`;
    li.querySelector(".card-origin").textContent = p.origin;
    li.querySelector("h3").textContent = p.name;
    li.querySelector(".card-notes").textContent = p.notes;
    li.querySelector(".price").textContent = priceFormat.format(p.price);
    li.querySelector("a").setAttribute("aria-label", `Выбрать «${p.name}» для подписки`);
    fragment.append(li);
  }

  list.replaceChildren(fragment);
  emptyState.hidden = items.length > 0;
  catalogStatus.textContent = `${FILTER_LABELS[filter]}: ${pluralizePositions(items.length)}`;
}

function setFilter(filter, { updateUrl = true } = {}) {
  if (!(filter in FILTER_LABELS)) filter = "all";
  for (const chip of chips) {
    chip.setAttribute("aria-pressed", String(chip.dataset.filter === filter));
  }
  renderProducts(filter);

  if (updateUrl) {
    const url = new URL(location.href);
    if (filter === "all") url.searchParams.delete("type");
    else url.searchParams.set("type", filter);
    history.replaceState(null, "", url);
  }
}

for (const chip of chips) {
  chip.addEventListener("click", () => setFilter(chip.dataset.filter));
}

/* ---------- Next roast date ---------- */

function nextTuesday(from = new Date()) {
  const d = new Date(from);
  const TUESDAY = 2;
  const diff = (TUESDAY - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  return d;
}

document.getElementById("next-roast-date").textContent = dateFormat.format(nextTuesday());
document.getElementById("year").textContent = new Intl.DateTimeFormat(LOCALE, { year: "numeric" }).format(new Date());

/* ---------- Subscription form ---------- */

const form = document.getElementById("subscribe-form");
const submitButton = document.getElementById("submit-button");
const submitLabel = submitButton.querySelector(".button-label");
const formStatus = document.getElementById("form-status");

// Coffee select, filled from the catalog
const coffeeField = document.createElement("div");
coffeeField.className = "field";
coffeeField.innerHTML = `
  <label for="coffee">Сорт</label>
  <select id="coffee" name="coffee" autocomplete="off"></select>`;
const coffeeSelect = coffeeField.querySelector("select");
for (const p of PRODUCTS) {
  coffeeSelect.add(new Option(`${p.name} — ${priceFormat.format(p.price)}`, p.id));
}
form.querySelector("#frequency").closest(".field").before(coffeeField);

function selectCoffee(id, { updateUrl = true } = {}) {
  if (!PRODUCTS.some((p) => p.id === id)) return;
  coffeeSelect.value = id;
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set("coffee", id);
    history.replaceState(null, "", url);
  }
}

list.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-coffee]");
  if (link) selectCoffee(link.dataset.coffee);
});

coffeeSelect.addEventListener("change", () => selectCoffee(coffeeSelect.value));

const validators = {
  name(input) {
    if (!input.value.trim()) return "Введите имя — так курьер поймёт, кому отдать заказ.";
    return "";
  },
  email(input) {
    const value = input.value.trim();
    if (!value) return "Введите электронную почту, чтобы получать статус доставки.";
    if (!input.checkValidity()) return "Проверьте адрес: он должен выглядеть как name@example.com.";
    return "";
  },
  phone(input) {
    const digits = input.value.replace(/\D/g, "");
    if (digits && (digits.length < 10 || digits.length > 15)) {
      return "Введите номер полностью, с кодом страны, например +7 900 123-45-67.";
    }
    return "";
  },
  consent(input) {
    if (!input.checked) return "Отметьте согласие — без него не сможем прислать трек-номер.";
    return "";
  },
};

function validateField(input) {
  const validate = validators[input.name];
  if (!validate) return true;
  const message = validate(input);
  const errorEl = document.getElementById(`${input.id}-error`);
  errorEl.textContent = message;
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
  return !message;
}

let isDirty = false;
let isSubmitting = false;

form.addEventListener("input", (event) => {
  isDirty = true;
  // Re-validate a field the user is fixing, so the error disappears as soon as it is resolved
  if (event.target.getAttribute("aria-invalid") === "true") validateField(event.target);
});

form.addEventListener("focusout", (event) => {
  if (event.target.value && validators[event.target.name]) validateField(event.target);
});

window.addEventListener("beforeunload", (event) => {
  if (isDirty && !isSubmitting) {
    event.preventDefault();
    event.returnValue = "";
  }
});

function fakeRequest(data) {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: true, data }), 1200));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isSubmitting) return;

  formStatus.textContent = "";
  formStatus.className = "form-status";

  const fields = Array.from(form.querySelectorAll("input[name]")).filter((el) => validators[el.name]);
  const invalid = fields.filter((el) => !validateField(el));

  if (invalid.length > 0) {
    invalid[0].focus();
    formStatus.classList.add("is-error");
    formStatus.textContent = "Исправьте отмеченные поля и отправьте форму снова.";
    return;
  }

  isSubmitting = true;
  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  submitLabel.textContent = "Оформляем…";

  try {
    const result = await fakeRequest(Object.fromEntries(new FormData(form)));
    if (!result.ok) throw new Error("Request failed");
    const coffee = PRODUCTS.find((p) => p.id === coffeeSelect.value);
    formStatus.classList.add("is-success");
    formStatus.textContent = `Готово! Первая пачка «${coffee.name}» приедет после обжарки — ${dateFormat.format(nextTuesday())}. Письмо с деталями уже у вас в почте.`;
    form.reset();
    isDirty = false;
  } catch {
    formStatus.classList.add("is-error");
    formStatus.textContent = "Не удалось оформить подписку. Проверьте интернет и нажмите «Оформить подписку» ещё раз.";
  } finally {
    isSubmitting = false;
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
    submitLabel.textContent = "Оформить подписку";
  }
});

/* ---------- Initial state from URL ---------- */

const params = new URLSearchParams(location.search);
setFilter(params.get("type") || "all", { updateUrl: false });
if (params.get("coffee")) selectCoffee(params.get("coffee"), { updateUrl: false });
