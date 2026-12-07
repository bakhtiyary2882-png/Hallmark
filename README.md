# Зерно — демо-сайт обжарочной

Статический лендинг в одном файле `index.html` (HTML + CSS + JS без зависимостей), сделанный по правилам скилла
`web-design-guidelines` (`.agents/skills/web-design-guidelines`).

Открыть локально: просто откройте `index.html` в браузере.

Что реализовано по гайдлайнам:
- skip link, семантическая разметка, иерархия заголовков, `scroll-margin-top`;
- видимый фокус через `:focus-visible`, `:focus-within` для радио-кнопок;
- форма: `label`, `autocomplete`, правильные `type`/`inputmode`, ошибки рядом с полями,
  фокус на первую ошибку, `aria-live`, спиннер во время отправки, предупреждение о несохранённых данных;
- фильтр каталога и выбранный сорт синхронизируются с URL (`?type=…&coffee=…`);
- цены и даты через `Intl.NumberFormat` / `Intl.DateTimeFormat`, `tabular-nums`;
- тёмная тема (`color-scheme`, `theme-color`), `prefers-reduced-motion`, safe areas;
- без `transition: all`, анимируются только `transform`/`opacity`.
