# Little Days

Little Days — личный фотодневник. Добавляйте воспоминания с датой, 1–3 фотографиями и необязательной заметкой до 1000 символов. Записи можно просматривать в ленте по месяцам, редактировать и удалять.

**Стек** — React, Vite, Tailwind CSS, shadcn/ui (Radix), Supabase Auth, PostgreSQL и Supabase Storage.

## Установка

Установите Node.js 22.12 или новее и npm. В корне репозитория выполните:

```sh
npm ci
```

## Настройка Supabase

1. Создайте проект Supabase. В SQL Editor один раз выполните [supabase-schema.sql](supabase-schema.sql) целиком. Скрипт создаёт таблицы `memories` и `memory_photos`, приватное хранилище `memory-photos` и правила доступа к записям и файлам по владельцу.
2. Скопируйте [.env.example](.env.example) в `.env.local` рядом с `package.json`. Заполните `VITE_SUPABASE_URL` адресом проекта и `VITE_SUPABASE_PUBLISHABLE_KEY` ключом Publishable. Переменные с префиксом `VITE_` видны в браузере. Используйте только клиентский ключ Publishable и храните `.env.local` локально.
3. В Authentication включите провайдер Email и регистрацию по email и паролю. Чтобы проверять письма подтверждения при регистрации, включите Confirm email.
4. В Authentication → URL Configuration укажите `http://127.0.0.1:5173/` как Site URL для локального проекта. Добавьте в Redirect URLs оба адреса: `http://127.0.0.1:5173/` и `http://127.0.0.1:5173/?auth=recovery`. Для размещённого приложения укажите его адрес как Site URL и добавьте соответствующие адреса для подтверждения и восстановления. [Настройка перенаправлений](https://supabase.com/docs/guides/auth/redirect-urls).
5. Для локальной проверки писем со встроенной отправкой используйте email участника команды Supabase. Для отправки писем внешним пользователям настройте свой SMTP. [Настройка SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

## Запуск и проверка

```sh
npm run dev -- --port 5173 --strictPort
```

Откройте [http://127.0.0.1:5173/](http://127.0.0.1:5173/) и зарегистрируйте тестовый аккаунт. Если вы изменили `.env.local`, перезапустите сервер. Для остановки нажмите Ctrl+C.

```sh
npm test
npm run build
```

Тесты проверяют логику воспоминаний локально. Сборка создаёт папку `dist/`. Чтобы проверить Supabase, пройдите в браузере регистрацию, подтверждение email, вход и сброс пароля, затем создайте, отредактируйте и удалите запись с фотографиями.

## Smoke-тест опубликованного сайта

Подготовьте отдельный подтверждённый тестовый аккаунт Supabase. Передайте логин и пароль в переменных окружения `SMOKE_TEST_EMAIL` и `SMOKE_TEST_PASSWORD` текущего терминала, например через менеджер секретов. В PowerShell можно ввести их без записи значений в историю команд:

```powershell
$env:SMOKE_TEST_EMAIL = Read-Host 'Email тестового аккаунта'
$secret = Read-Host 'Пароль тестового аккаунта' -AsSecureString
$env:SMOKE_TEST_PASSWORD = [System.Net.NetworkCredential]::new('', $secret).Password
Remove-Variable secret
```

После `npm ci` установите браузер и запустите проверку:

```sh
npx playwright install chromium --only-shell
npm run test:smoke
```

Тест открывает опубликованный Little Days, входит в аккаунт и проверяет галерею и её основные кнопки. Записи аккаунта остаются без изменений. После запуска в PowerShell очистите переменные командой `Remove-Item Env:SMOKE_TEST_EMAIL,Env:SMOKE_TEST_PASSWORD`.
