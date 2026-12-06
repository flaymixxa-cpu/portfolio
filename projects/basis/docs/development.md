# Запуск и сопровождение BASIS

## Запуск

Требуются Node.js 22.23.4+ и npm.

```sh
npm ci
npm start
```

Команда открывает локальную разработку. Для просмотра production-сборки выполните `npm run build` и `npm run preview`.

## Проверки

```sh
npm run check
npm run lint
npm run format:check
npm run unused
npx playwright install chromium
npm test
npm run audit
```

Для Playwright и Lighthouse сначала откройте production-сборку с помощью `npm run release:serve`. По умолчанию тесты используют `http://127.0.0.1:4321`. Переменная `BASIS_TEST_URL` позволяет указать адрес, `BASIS_CHROMIUM` — путь к браузеру Playwright, `CHROME_PATH` — путь к браузеру Lighthouse. Дополнительный прогон WebKit включается через `BASIS_TEST_WEBKIT=1` после установки движка.

## Перенос на хостинг

Укажите целевой домен в `BASIS_SITE_URL` при сборке, чтобы заполнить sitemap и абсолютные Open Graph URL. Разместите содержимое `dist/` на статическом хостинге. Настройте отдачу каталогов через их `index.html`, а неизвестных путей — через `404.html` с HTTP 404. Индексация включается только переменной `BASIS_INDEXABLE=true`. Закрытому превью требуется авторизация на уровне хостинга. Настройка заголовков и веток описана в [руководстве Cloudflare Pages](deploy.md).

- [Архитектура и компоненты](architecture.md)
- [Редактирование контента](content.md)
- [Модель калькулятора](calculator.md)
- [Изображения и лицензии](../assets/README.md)
