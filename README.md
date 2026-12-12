# Інформаційна система контролю і управління робочим графіком співробітників

Курсовий проєкт на **Next.js 16 (App Router)** з інтерфейсом на **Ant Design 6**.

## Запуск

```bash
npm install
npm run dev
```

Відкрийте http://localhost:3000. Під час першого звернення до API створюється файл
`data/db.json` із тестовими даними (працівники та графік на поточний місяць).
Щоб скинути дані до початкових, видаліть `data/db.json` і перезапустіть сервер.

### Тестові облікові записи

| Роль          | Email               | Пароль        |
| ------------- | ------------------- | ------------- |
| Адміністратор | `admin@company.ua`  | `admin123`    |
| Працівник     | `ivan@company.ua`   | `employee123` |
| Працівник     | `maria@company.ua`  | `employee123` |
| Працівник     | `andrii@company.ua` | `employee123` |
| Працівник     | `sofia@company.ua`  | `employee123` |

Для продакшну задайте змінну середовища `SESSION_SECRET` (ключ підпису cookie сесії).

## Можливості

**Головна сторінка (календар)** — календарний місяць, у кожному дні відображаються працівники
(кольорова іконка з ініціалами, ім'я та кількість годин). Фільтри: «Усі / Мій графік», вибір
працівників, типи днів (робочий / вихідний / відпустка). Клік по дню відкриває панель з деталями.

**Адміністратор**
- додає, редагує та видаляє працівників (сторінка «Працівники»);
- призначає графік кільком працівникам на період з вибором днів тижня: робочі дні (час зміни
  та кількість годин), вихідні, відпустки;
- редагує або видаляє окремий день, вказує відпрацьовані години та примітку;
- бачить звіт годин по всіх працівниках.

**Працівник**
- переглядає свій графік і графік колег;
- бачить суму відпрацьованих годин, робочих днів, вихідних і днів відпустки за місяць.

## Структура

```
app/
  (app)/              група маршрутів після входу (спільний макет AppShell)
    page.tsx          календар
    hours/            відпрацьовані години
    employees/        керування працівниками (лише адміністратор)
  login/              вхід (Formik + Yup)
  api/                обробники маршрутів (Backend for Frontend)
    auth/             login, logout, me
    employees/        GET, POST, PATCH/DELETE [id]
    shifts/           GET за період, POST масове призначення, PATCH/DELETE [id]
    stats/            підсумки за місяць
components/           клієнтські компоненти (календар, модальні вікна, таблиці)
hooks/                власні хуки useMonthSchedule, useMonthStats
lib/
  db.ts               файлове JSON-сховище, хешування паролів (scrypt)
  session.ts          підписаний токен сесії (HMAC) у httpOnly cookie
  auth.ts             перевірка користувача та ролі в API
  validation.ts       спільні схеми Yup (форми + сервер)
  store/              Redux Toolkit: employees, schedule
proxy.ts              перенаправлення неавторизованих і перевірка ролі для сторінок
```

## Відповідність лекційному матеріалу

| Тема лекції                          | Де використано |
| ------------------------------------ | -------------- |
| Hooks: useState, useEffect (зі скиданням), useMemo, useCallback, useRef/useState для сховища | компоненти та `hooks/` |
| Власні хуки                          | `useMonthSchedule`, `useMonthStats`, `useAuth` |
| Context API (поточний користувач)    | `components/AuthContext.tsx` |
| usePathname, useRouter, useSearchParams | `AppShell`, `LoginForm` |
| Стилізація: CSS Modules, inline-стилі, Ant Design (Form, Button, Icon, Modal, Table, Calendar…) | `*.module.css`, усі компоненти |
| Formik + Yup                         | форма входу, спільні схеми валідації |
| Redux (slice, action, reducer, store, dispatch, selectors) | `lib/store/` |
| Server/Client Components, Suspense, route groups, dynamic segments | `app/` |
| Route Handlers, NextRequest/NextResponse, cookies, Proxy, redirect | `app/api/`, `proxy.ts` |
