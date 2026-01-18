# Game Hosting Platform

Полноценная платформа хостинга игровых серверов с биллинг-системой и интеграцией Pterodactyl.

## Возможности

### Для клиентов:
- 🎮 Автоматическое создание игровых серверов (Minecraft, CS:GO, и др.)
- 💻 VDS хостинг
- 💳 Биллинг система с автоматическим продлением
- 🎫 Система тикетов поддержки
- 📊 Личный кабинет с управлением серверами

### Для администраторов:
- 👥 Управление пользователями
- 📈 Мониторинг подписок и серверов
- 🎫 Система обработки тикетов
- 📊 Статистика и аналитика

## Технологический стек

- **Backend**: Node.js + Express
- **Frontend**: Next.js 14 + React
- **База данных**: PostgreSQL
- **Платежи**: Stripe
- **Панель управления серверами**: Pterodactyl

## Установка

### Требования

- Node.js 18+
- PostgreSQL 15+
- Docker & Docker Compose (опционально)
- Pterodactyl Panel
- Stripe аккаунт

### Быстрый старт с Docker

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd hosting-platform
```

2. Создайте `.env` файл:
```bash
cp .env.example .env
```

3. Заполните переменные окружения в `.env`

4. Запустите проект:
```bash
docker-compose up -d
```

5. Выполните миграцию базы данных:
```bash
docker-compose exec backend npm run migrate
```

6. Откройте приложение:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

### Установка без Docker

#### Backend

1. Перейдите в папку backend:
```bash
cd backend
```

2. Установите зависимости:
```bash
npm install
```

3. Создайте `.env` файл:
```bash
cp .env.example .env
```

4. Настройте PostgreSQL и обновите `.env`

5. Выполните миграцию:
```bash
npm run migrate
```

6. Запустите сервер:
```bash
npm run dev
```

#### Frontend

1. Перейдите в папку frontend:
```bash
cd frontend
```

2. Установите зависимости:
```bash
npm install
```

3. Создайте `.env.local` файл:
```bash
cp .env.local.example .env.local
```

4. Запустите приложение:
```bash
npm run dev
```

## Настройка

### Stripe

1. Создайте аккаунт на https://stripe.com
2. Получите API ключи в Dashboard
3. Настройте Webhook для событий:
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.subscription.deleted`
   - `customer.subscription.updated`
4. Добавьте ключи в `.env`

### Pterodactyl

1. Установите Pterodactyl Panel
2. Создайте Application API Key
3. Добавьте URL панели и API ключ в `.env`
4. Настройте Nodes и Eggs для игровых серверов

### Тарифные планы

Тарифы создаются автоматически при миграции базы данных. Для добавления новых планов:

```sql
INSERT INTO plans (name, description, price, server_type, memory_mb, disk_gb, cpu_cores, egg_id) 
VALUES ('Plan Name', 'Description', 29.99, 'minecraft', 8192, 50, 4, 1);
```

## Структура проекта

```
hosting-platform/
├── backend/
│   ├── src/
│   │   ├── config/          # Конфигурация БД
│   │   ├── controllers/     # Контроллеры API
│   │   ├── middleware/      # Middleware (auth)
│   │   ├── routes/          # API роуты
│   │   ├── services/        # Бизнес-логика
│   │   └── server.js        # Главный файл
│   └── package.json
├── frontend/
│   ├── app/                 # Next.js App Router
│   ├── components/          # React компоненты
│   ├── hooks/              # React hooks
│   └── package.json
├── database/
│   └── schema.sql          # SQL схема
└── docker-compose.yml
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Профиль пользователя

### Billing
- `GET /api/billing/plans` - Список тарифов
- `GET /api/billing/subscriptions` - Подписки пользователя
- `POST /api/billing/subscribe` - Создать подписку
- `DELETE /api/billing/subscriptions/:id` - Отменить подписку

### Servers
- `GET /api/servers` - Серверы пользователя
- `GET /api/servers/:id` - Детали сервера
- `POST /api/servers/create` - Создать сервер
- `POST /api/servers/:id/power` - Управление питанием
- `DELETE /api/servers/:id` - Удалить сервер

### Tickets
- `GET /api/tickets` - Тикеты пользователя
- `GET /api/tickets/:id` - Детали тикета
- `POST /api/tickets` - Создать тикет
- `POST /api/tickets/:id/reply` - Ответить на тикет

### Admin
- `GET /api/admin/users` - Все пользователи
- `GET /api/admin/subscriptions` - Все подписки
- `GET /api/admin/servers` - Все серверы
- `GET /api/admin/tickets` - Все тикеты

## Развертывание в продакшн

### С Docker

1. Обновите переменные окружения для продакшн
2. Используйте SSL сертификаты (Let's Encrypt)
3. Настройте Nginx как reverse proxy
4. Запустите:

```bash
docker-compose -f docker-compose.yml up -d
```

### Без Docker

1. Используйте PM2 для запуска Node.js приложений
2. Настройте Nginx для frontend и backend
3. Используйте systemd для автозапуска

## Безопасность

- ✅ JWT аутентификация
- ✅ Bcrypt хеширование паролей
- ✅ Helmet.js для защиты заголовков
- ✅ CORS настройки
- ✅ Rate limiting (рекомендуется добавить)
- ✅ SQL инъекции защита (параметризованные запросы)

## Поддержка

Для вопросов и поддержки используйте систему тикетов в личном кабинете.

## Лицензия

MIT
