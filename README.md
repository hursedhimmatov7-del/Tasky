# Tasky

Трекер задач для команды: пространства, проекты, доска, список, циклы, модули, комментарии и уведомления. Это фронтенд для бэкенда `task-management-backend`, сам бэкенд не изменён.

## Запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Сайт откроется на http://localhost:5173. Порт фиксированный: этот адрес бэкенд ждёт в `FRONTEND_URL`.

| Переменная | Что это |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | адрес API, по умолчанию `http://localhost:3000/api/v1` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | ID для входа через Google, без него кнопки не будет |

`npm run build` собирает проект, `npm run lint` проверяет код.

## Структура

```
app/                 страницы Next.js, папка (app) доступна только после входа
  (app)/w/[slug]     пространство: проекты, участники, уведомления, настройки
  .../p/[projectId]  проект: доска, список, циклы, модули, настройки
components/          общие части страниц
tanstack/            запросы к API и сессия
types/               типы
utils/               контексты, даты, фильтры, переводы
```

В `utils/translations.ts` лежат английский и таджикский, ключом служит русский текст.

## Запросы

Каждый запрос в `tanstack` это обычная функция, которая получает токен первым аргументом. Перехватчиков axios нет. Страницы вызывают запросы через `authorizedRequest`:

```ts
const cycles = useQuery({
  queryKey: ['cycles', slug, project.id],
  queryFn: () => authorizedRequest((token) => getCycles(token, slug, project.id)),
})
```

Если сервер ответил 401, `authorizedRequest` один раз обновит токен и повторит запрос.
