# Проектная работа «Mesto. Валидация форм и сборка кода»

Проект выполнен на основе стартовой заготовки
[`yandex-praktikum/mesto-ad-org`](https://github.com/yandex-praktikum/mesto-ad-org).

## Что сделано

- Подключён сборщик **Vite**: созданы `package.json` и `vite.config.js`
  (`server.open: true`, `base: './'`).
- Команды в `package.json`:
  - `npm run dev` — запуск локального сервера разработки;
  - `npm run build` — сборка проекта в папку `dist`;
  - `npm run preview` — предпросмотр собранного проекта.
- В разметке форм отключена встроенная валидация (`novalidate`), кнопкам
  добавлен класс `popup__button_disabled` и атрибут `disabled`, полям —
  атрибуты `required`, `minlength`, `maxlength`, `pattern`, `type="url"`,
  `data-error-message`, после полей — элементы `.popup__error`.
- В `src/scripts/components/validation.js` написан универсальный модуль
  валидации: `enableValidation`, `clearValidation`, а также внутренние
  `showInputError`, `hideInputError`, `checkInputValidity`, `hasInvalidInput`,
  `disableSubmitButton`, `enableSubmitButton`, `toggleButtonState`,
  `setEventListeners`. Селекторы берутся только из объекта настроек.
- Валидация подключена в `src/scripts/index.js`, ошибки очищаются при каждом
  открытии форм, кнопка отправки неактивна до ввода валидных данных.

## Запуск

```bash
npm install
npm run dev
```

Сборка:

```bash
npm run build
```
