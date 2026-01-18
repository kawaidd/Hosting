# Руководство по настройке и развертыванию

## Быстрый старт (Локальная разработка)

### 1. Установка PostgreSQL

#### macOS (через Homebrew)
```bash
brew install postgresql@15
brew services start postgresql@15
```

#### Ubuntu/Debian
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

#### Windows
Скачайте установщик с https://www.postgresql.org/download/windows/

### 2. Создание базы данных

```bash
# Войдите в PostgreSQL
psql postgres

# Создайте базу данных и пользователя
CREATE DATABASE hosting_platform;
CREATE USER hosting_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE hosting_platform TO hosting_user;
\q
```

### 3. Настройка Backend

```bash
cd backend

# Установите зависимости
npm install

# Скопируйте .env файл
cp .env.example .env

# Отредактируйте .env файл
nano .env
```

Обновите следующие переменные в `.env`:
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=hosting_platform
DATABASE_USER=hosting_user
DATABASE_PASSWORD=your_secure_password
JWT_SECRET=ваш_секретный_ключ_минимум_32_символа
```

```bash
# Выполните миграцию базы данных
npm run migrate

# Запустите сервер разработки
npm run dev
```

Backend будет доступен на http://localhost:5000

### 4. Настройка Frontend

```bash
cd ../frontend

# Установите зависимости
npm install

# Скопируйте .env файл
cp .env.local.example .env.local

# Запустите сервер разработки
npm run dev
```

Frontend будет доступен на http://localhost:3000

## Настройка Stripe

### 1. Создайте аккаунт Stripe
- Зарегистрируйтесь на https://stripe.com
- Перейдите в Dashboard

### 2. Получите API ключи
- В Dashboard перейдите в Developers > API keys
- Скопируйте "Publishable key" и "Secret key"

### 3. Создайте продукты и цены
```bash
# Используйте Stripe CLI или Dashboard
stripe products create --name="Minecraft Basic" --description="Basic Minecraft hosting"
stripe prices create --product=prod_xxx --unit-amount=999 --currency=usd --recurring[interval]=month
```

### 4. Настройте Webhooks
- В Dashboard: Developers > Webhooks > Add endpoint
- URL: `https://yourdomain.com/api/payments/webhook`
- События:
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`
  - `customer.subscription.deleted`
  - `customer.subscription.updated`

### 5. Обновите .env файлы
Backend `.env`:
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

Frontend `.env.local`:
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Настройка Pterodactyl

### 1. Установите Pterodactyl Panel
Следуйте официальной документации: https://pterodactyl.io/panel/1.0/getting_started.html

### 2. Создайте Application API Key
- В админ-панели: Account Settings > API Credentials
- Create New > Application API Key
- Права: Read & Write для всех разделов

### 3. Настройте Nodes
- Создайте Node для серверов
- Настройте allocations (порты)

### 4. Настройте Eggs
- Minecraft: используйте стандартный Vanilla egg
- CS:GO: импортируйте egg из egg репозитория
- Другие игры: найдите eggs на https://github.com/parkervcp/eggs

### 5. Обновите backend .env
```env
PTERODACTYL_URL=https://panel.yourdomain.com
PTERODACTYL_API_KEY=ptlc_...
```

## Развертывание с Docker

### 1. Установите Docker и Docker Compose
```bash
# Ubuntu
sudo apt install docker.io docker-compose

# macOS
brew install docker docker-compose
```

### 2. Настройте .env файл
```bash
cp .env.example .env
nano .env
```

### 3. Запустите контейнеры
```bash
docker-compose up -d
```

### 4. Выполните миграцию
```bash
docker-compose exec backend npm run migrate
```

### 5. Проверьте логи
```bash
docker-compose logs -f
```

## Развертывание в продакшн (VPS/Dedicated Server)

### 1. Подготовка сервера

```bash
# Обновите систему
sudo apt update && sudo apt upgrade -y

# Установите необходимые пакеты
sudo apt install nginx postgresql redis-server certbot python3-certbot-nginx

# Установите Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Установите PM2
sudo npm install -g pm2
```

### 2. Настройка PostgreSQL

```bash
sudo -u postgres psql
CREATE DATABASE hosting_platform;
CREATE USER hosting_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE hosting_platform TO hosting_user;
\q
```

### 3. Клонирование и настройка приложения

```bash
# Клонируйте репозиторий
git clone <your-repo-url> /var/www/hosting-platform
cd /var/www/hosting-platform

# Backend
cd backend
npm install --production
cp .env.example .env
nano .env  # Настройте переменные окружения
npm run migrate

# Frontend
cd ../frontend
npm install
cp .env.local.example .env.local
nano .env.local  # Настройте переменные
npm run build
```

### 4. Настройка PM2

```bash
# Backend
cd /var/www/hosting-platform/backend
pm2 start src/server.js --name hosting-backend

# Frontend
cd /var/www/hosting-platform/frontend
pm2 start npm --name hosting-frontend -- start

# Сохраните PM2 процессы
pm2 save
pm2 startup
```

### 5. Настройка Nginx

Создайте файл `/etc/nginx/sites-available/hosting-platform`:

```nginx
# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Включите сайт
sudo ln -s /etc/nginx/sites-available/hosting-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6. Настройка SSL (Let's Encrypt)

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com
```

### 7. Настройка Firewall

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## Мониторинг и обслуживание

### Логи PM2
```bash
pm2 logs hosting-backend
pm2 logs hosting-frontend
```

### Мониторинг PM2
```bash
pm2 monit
```

### Обновление приложения
```bash
cd /var/www/hosting-platform
git pull

# Backend
cd backend
npm install --production
pm2 restart hosting-backend

# Frontend
cd ../frontend
npm install
npm run build
pm2 restart hosting-frontend
```

### Резервное копирование базы данных
```bash
# Создание бэкапа
pg_dump -U hosting_user hosting_platform > backup_$(date +%Y%m%d).sql

# Восстановление
psql -U hosting_user hosting_platform < backup_20240101.sql
```

## Troubleshooting

### Backend не запускается
- Проверьте переменные окружения в `.env`
- Проверьте подключение к базе данных
- Проверьте логи: `pm2 logs hosting-backend`

### Frontend не подключается к API
- Убедитесь, что `NEXT_PUBLIC_API_URL` указывает на правильный URL
- Проверьте CORS настройки в backend
- Проверьте Nginx конфигурацию

### Stripe webhook не работает
- Проверьте URL webhook в Stripe Dashboard
- Убедитесь, что `STRIPE_WEBHOOK_SECRET` правильный
- Проверьте логи backend на ошибки

### Pterodactyl интеграция не работает
- Проверьте API ключ
- Убедитесь, что URL правильный (без слэша в конце)
- Проверьте права API ключа
- Проверьте egg_id для типов серверов

## Безопасность

### Обязательные меры безопасности:
1. Используйте сложные пароли для PostgreSQL
2. Меняйте JWT_SECRET на случайную строку
3. Включите SSL/TLS (HTTPS)
4. Настройте firewall
5. Регулярно обновляйте зависимости: `npm audit fix`
6. Используйте environment variables, не храните секреты в коде
7. Настройте rate limiting для API
8. Регулярно делайте резервные копии

### Дополнительные рекомендации:
- Используйте fail2ban для защиты от брутфорса
- Настройте monitoring (Grafana, Prometheus)
- Используйте CDN для статических файлов
- Настройте логирование и алерты
