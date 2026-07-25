# Qstart.md — راهنمای پیش‌نیاز و راه‌اندازی سرور

**پروژه:** B2B Commerce & Sales Platform  
**نوع:** راهنمای گام‌به‌گام راه‌اندازی  
**آخرین بروزرسانی:** 2026-07-25

---

## فهرست مطالب

1. [پیش‌نیازهای سخت‌افزاری](#۱-پیش‌نیازهای-سخت‌افزاری)
2. [پیش‌نیازهای نرم‌افزاری](#۲-پیش‌نیازهای-نرم‌افزاری)
3. [نصب ابزارهای پایه](#۳-نصب-ابزارهای-پایه)
4. [راه‌اندازی دیتابیس](#۴-راه‌اندازی-دیتابیس)
5. [راه‌اندازی Redis](#۵-راه‌اندازی-redis)
6. [راه‌اندازی MinIO](#۶-راه‌اندازی-minio)
7. [راه‌اندازی Backend](#۷-راه‌اندازی-backend)
8. [راه‌اندازی Frontend](#۸-راه‌اندازی-frontend)
9. [راه‌اندازی با Docker](#۹-راه‌اندازی-با-docker)
10. [تست کامل سیستم](#۱۰-تست-کامل-سیستم)
11. [عیب‌یابی](#۱۱-عیب‌یابی)

---

## ۱. پیش‌نیازهای سخت‌افزاری

### حداقل سرور

```text
CPU: 2 هسته
RAM: 4 گیگابایت
Disk: 40 گیگابایت SSD
Bandwidth: 100 Mbps
```

### سرور پیشنهادی برای تولید

```text
CPU: 4 هسته
RAM: 8 گیگابایت
Disk: 100 گیگابایت SSD
Bandwidth: 1 Gbps
```

---

## ۲. پیش‌نیازهای نرم‌افزاری

### سیستم عامل‌های پشتیبانی شده

| سیستم عامل | نسخه | وضعیت |
|------------|-------|--------|
| **Ubuntu Server** | 22.04 LTS / 24.04 LTS | توصیه شده |
| **Debian** | 12 (Bookworm) | پشتیبانی کامل |
| **Rocky Linux** | 9.x | پشتیبانی کامل |
| **AlmaLinux** | 9.x | پشتیبانی کامل |
| **CentOS Stream** | 9 | پشتیبانی کامل |
| **Windows Server** | 2022 / 2025 | پشتیبانی محدود |
| **macOS** | 14+ (Sonoma) | فقط برای توسعه |

### ابزارهای مورد نیاز

```text
Node.js 20+ LTS
pnpm 9+
Git 2.40+
PostgreSQL 16+
Redis 7+
MinIO (S3-compatible)
Docker 24+ (اختیاری)
Docker Compose v2+ (اختیاری)
```

---

## ۳. نصب ابزارهای پایه

### گام ۳.۱: بروزرسانی سیستم

**Ubuntu / Debian:**
```bash
sudo apt update && sudo apt upgrade -y
```

**Rocky / Alma / CentOS:**
```bash
sudo dnf update -y
```

**Windows:**
```powershell
# اجرا از PowerShell با دسترسی Administrator
choco upgrade --all
```

### گام ۳.۲: نصب Git

**Ubuntu / Debian:**
```bash
sudo apt install git -y
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

**Rocky / Alma / CentOS:**
```bash
sudo dnf install git -y
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

**Windows:**
```powershell
choco install Git.Git
# بعد از نصب، PowerShell را مجدداً باز کنید
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

**بررسی نصب:**
```bash
git --version
# خروجی مورد انتظار: git version 2.40+
```

### گام ۳.۳: نصب Node.js

**روش ۱: با nvm (توصیه شده برای Linux/macOS)**
```bash
# نصب nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# ریلود shell
source ~/.bashrc  # یا source ~/.zshrc

# نصب Node.js
nvm install 20
nvm use 20
nvm alias default 20
```

**روش ۲: با apt (Ubuntu/Debian)**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

**روش ۳: با choco (Windows)**
```powershell
choco install OpenJS.NodeJS.LTS
```

**بررسی نصب:**
```bash
node --version
# خروجی مورد انتظار: v20.x.x

npm --version
# خروجی مورد انتظار: 10.x.x
```

### گام ۳.۴: نصب pnpm

```bash
npm install -g pnpm
```

**بررسی نصب:**
```bash
pnpm --version
# خروجی مورد انتظار: 9.x.x
```

---

## ۴. راه‌اندازی دیتابیس

### روش ۴.۱: نصب مستقیم PostgreSQL

**Ubuntu / Debian:**
```bash
sudo apt install postgresql postgresql-contrib -y
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Rocky / Alma / CentOS:**
```bash
sudo dnf install postgresql-server postgresql-contrib -y
sudo postgresql-setup --initdb
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Windows:**
```powershell
# دانلود از: https://www.postgresql.org/download/windows/
# یا با choco:
choco install PostgreSQL.PostgreSQL.16
```

### ساخت دیتابیس و کاربر

```bash
# ورود به PostgreSQL
sudo -u postgres psql
```  password "oneminute_secret"

```sql
-- ساخت دیتابیس
CREATE DATABASE b2b_platform;

-- ساخت کاربر
CREATE USER b2b_user WITH PASSWORD 'your_secure_password';

-- دسترسی‌ها
GRANT ALL PRIVILEGES ON DATABASE b2b_platform TO b2b_user;
ALTER USER b2b_user CREATEDB;

-- تنظیمات Schema
\c b2b_platform
GRANT ALL ON SCHEMA public TO b2b_user;

-- خروج
\q
```

### تنظیمات PostgreSQL

**Ubuntu / Debian:**
```bash
sudo nano /etc/postgresql/16/main/pg_hba.conf
```

**Rocky / Alma / CentOS:**
```bash
sudo nano /var/lib/pgsql/data/pg_hba.conf
```

```text
# تغییر method به md5 یا scram-sha-256
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

```bash
sudo systemctl restart postgresql
```

### روش ۴.۲: نصب با Docker

```bash
docker run -d \
  --name b2b-postgres \
  -e POSTGRES_DB=b2b_platform \
  -e POSTGRES_USER=b2b_user \
  -e POSTGRES_PASSWORD=your_secure_password \
  -p 5432:5432 \
  -v b2b-postgres-data:/var/lib/postgresql/data \
  --restart unless-stopped \
  postgres:16-alpine
```

### تست اتصال

```bash
psql -h localhost -U b2b_user -d b2b_platform
# اگر رمز عبور خواست: your_secure_password
# خروجی: b2b_platform=>
```

---

## ۵. راه‌اندازی Redis

### روش ۵.۱: نصب مستقیم Redis

**Ubuntu / Debian:**
```bash
sudo apt install redis-server -y
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

**Rocky / Alma / CentOS:**
```bash
sudo dnf install redis -y
sudo systemctl start redis
sudo systemctl enable redis
```

**Windows:**
```powershell
# دانلود از: https://github.com/microsoftarchive/redis/releases
# یا با choco:
choco install Redis.Redis
```

### تنظیمات Redis

**Linux:**
```bash
sudo nano /etc/redis/redis.conf
```

```text
# تغییر رمز عبور
requirepass your_redis_password

# تغییر حافظه
maxmemory 256mb
maxmemory-policy allkeys-lru
```

```bash
sudo systemctl restart redis-server
```

### روش ۵.۲: نصب با Docker

```bash
docker run -d \
  --name b2b-redis \
  -p 6379:6379 \
  -v b2b-redis-data:/data \
  --restart unless-stopped \
  redis:7-alpine redis-server --requirepass your_redis_password
```

### تست اتصال

```bash
redis-cli -a your_redis_password ping
# خروجی مورد انتظار: PONG
```

---

## ۶. راه‌اندازی MinIO

### روش ۶.۱: نصب مستقیم MinIO

**Linux:**
```bash
wget https://dl.min.io/server/minio/release/linux-amd64/minio
chmod +x minio
sudo mv minio /usr/local/bin/

mkdir -p ~/minio-data

# شروع MinIO
MINIO_ROOT_USER=minioadmin \
MINIO_ROOT_PASSWORD=minioadmin123 \
minio server ~/minio-data --console-address ":9001"
```

**Windows:**
```powershell
# دانلود از: https://min.io/download#/windows
# اجرا:
minio.exe server C:\minio-data --console-address ":9001"
```

### روش ۶.۲: نصب با Docker

```bash
docker run -d \
  --name b2b-minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin123 \
  -v b2b-minio-data:/data \
  --restart unless-stopped \
  minio/minio server /data --console-address ":9001"
```

### ایجاد Bucket

```bash
# نصب mc (MinIO Client)
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/

# تنظیم alias
mc alias set b2b http://localhost:9000 minioadmin minioadmin123

# ساخت bucket
mc mb b2b/b2b-uploads
mc mb b2b/b2b-avatars
mc mb b2b/b2b-documents
```

### تست MinIO

```bash
# مرورگر: http://localhost:9001
# Username: minioadmin
# Password: minioadmin123
```

---

## ۷. راه‌اندازی Backend

### گام ۷.۱: کلون کردن پروژه

```bash
cd /var/www  # یا هر مسیر دلخواه
git clone https://github.com/your-org/b2b-platform.git
cd b2b-platform/backend
```

### گام ۷.۲: نصب وابستگی‌ها

```bash
pnpm install
```

### گام ۷.۳: تنظیم متغیرهای محیطی

```bash
cp .env.example .env
nano .env
```

### محتوای فایل .env

```env
# Application
APP_NAME=B2B Platform
APP_PORT=3000
APP_ENV=development
APP_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://b2b_user:your_secure_password@localhost:5432/b2b_platform?schema=public

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long!
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=your_refresh_token_secret_min_32_chars!
JWT_REFRESH_EXPIRATION=7d

# File Storage (MinIO)
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin123
S3_BUCKET=b2b-uploads
S3_REGION=us-east-1
```

### گام ۷.۴: اجرای Migration

```bash
# ساخت Migration
pnpm prisma migrate dev

# تولید Prisma Client
pnpm prisma generate
```

### گام ۷.۵: Seed کردن دیتابیس

```bash
pnpm seed
```

### گام ۷.۶: اجرای Backend

```bash
# حالت توسعه
pnpm run start:dev

# حالت تولید
pnpm run build
pnpm run start:prod
```

### تست Backend

```bash
curl http://localhost:3000/health
```

```json
{
  "status": "ok",
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

---

## ۸. راه‌اندازی Frontend

### گام ۸.۱: رفتن به دایرکتوری Frontend

```bash
cd ../frontend
```

### گام ۸.۲: نصب وابستگی‌ها

```bash
pnpm install
```

### گام ۸.۳: تنظیم متغیرهای محیطی

```bash
cp .env.example .env.local
nano .env.local
```

### محتوای فایل .env.local

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_APP_NAME=B2B Platform
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=fa
NEXT_PUBLIC_SUPPORTED_LOCALES=fa,en
```

### گام ۸.۴: اجرای Frontend

```bash
# حالت توسعه
pnpm run dev

# حالت تولید
pnpm run build
pnpm run start
```

### تست Frontend

```bash
# مرورگر: http://localhost:3000
```

---

## ۹. راه‌اندازی با Docker

### گام ۹.۱: اجرا با Docker Compose

```bash
cd b2b-platform

# ساخت و اجرای تمام سرویس‌ها
docker compose up -d

# مشاهده لاگ‌ها
docker compose logs -f

# مشاهده سرویس‌های فعال
docker compose ps
```

### گام ۹.۲: مدیریت Docker

```bash
# توقف تمام سرویس‌ها
docker compose down

# ریستارت یک سرویس
docker compose restart backend

# مشاهده لاگ‌های یک سرویس
docker compose logs -f backend

# ورود به کانتینر
docker exec -it b2b-backend sh
```

---

## ۱۰. تست کامل سیستم

### مرحله ۱: تست اتصال دیتابیس

```bash
psql -h localhost -U b2b_user -d b2b_platform -c "SELECT version();"
```

**خروجی مورد انتظار:**
```text
PostgreSQL 16.x ...
```

### مرحله ۲: تست اتصال Redis

```bash
redis-cli -a your_redis_password ping
```

**خروجی مورد انتظار:**
```text
PONG
```

### مرحله ۳: تست MinIO

```bash
# مرورگر: http://localhost:9001
# لاگین با minioadmin / minioadmin123
# بررسی وجود bucketها
mc ls b2b/
```

### مرحله ۴: تست Backend API

```bash
# تست سلامت
curl -s http://localhost:3000/health | jq

# تست ثبت‌نام کاربر
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!",
    "firstName": "Test",
    "lastName": "User"
  }' | jq

# تست لاگین
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Password123!"
  }' | jq
```

**خروجی مورد انتظار لاگین:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "test@example.com" },
    "accessToken": "eyJ...",
    "refreshToken": "..."
  }
}
```

### مرحله ۵: تست با Token

```bash
# ذخیره token
TOKEN="eyJ..."  # token دریافتی از مرحله قبل

# تست دریافت پروفایل
curl -s http://localhost:3000/api/v1/auth/profile \
  -H "Authorization: Bearer $TOKEN" | jq

# تست لیست کاربران
curl -s http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer $TOKEN" | jq

# تست لیست سازمان‌ها
curl -s http://localhost:3000/api/v1/organizations \
  -H "Authorization: Bearer $TOKEN" | jq
```

### مرحله ۶: تست Frontend

```bash
# مرورگر: http://localhost:3000

# بررسی صفحات:
# http://localhost:3000          → صفحه اصلی
# http://localhost:3000/fa/login → صفحه لاگین
# http://localhost:3000/fa/register → صفحه ثبت‌نام
```

### مرحله ۷: تست امنیتی پایه

```bash
# تست CORS
curl -I -X OPTIONS http://localhost:3000/api/v1/auth/login \
  -H "Origin: http://evil.com" \
  -H "Access-Control-Request-Method: POST"

# تست دسترسی بدون Token
curl -s http://localhost:3000/api/v1/users
# باید خطای 401 برگرداند

# تست دسترسی با Token نامعتبر
curl -s http://localhost:3000/api/v1/users \
  -H "Authorization: Bearer invalid_token"
# باید خطای 401 برگرداند
```

### مرحله ۸: تست عملکرد پایه

```bash
# نصب hey (ابزار تست بار)
go install github.com/rakyll/hey@latest

# یا با Docker
docker run --rm williamyeh/hey -n 100 -c 10 http://localhost:3000/health
```

---

## ۱۱. عیب‌یابی

### مشکل: دیتابیس متصل نمی‌شود

```bash
# بررسی وضعیت
sudo systemctl status postgresql

# بررسی لاگ‌ها
sudo journalctl -u postgresql -f

# تست اتصال
psql -h localhost -U b2b_user -d b2b_platform
```

### مشکل: Redis متصل نمی‌شود

```bash
sudo systemctl status redis-server
redis-cli ping
```

### مشکل: MinIO متصل نمی‌شود

```bash
docker ps | grep minio
docker logs b2b-minio
```

### مشکل: Backend شروع نمی‌شود

```bash
# بررسی لاگ‌ها
pnpm run start:dev

# بررسی پورت
lsof -i :3000  # Linux/Mac
netstat -ano | findstr :3000  # Windows
```

### مشکل: Migration خطا دارد

```bash
# ریست دیتابیس (احتیاط!)
pnpm prisma migrate reset

# اجرای مجدد
pnpm prisma migrate dev
pnpm prisma generate
```

### مشکل: پورت در حال استفاده است

```bash
# پیدا کردن پروسه
lsof -i :3000  # Linux/Mac
netstat -ano | findstr :3000  # Windows

# کشتن پروسه
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

---

## خلاصه مراحل راه‌اندازی

```text
مرحله ۱: نصب Git
مرحله ۲: نصب Node.js 20+ و pnpm
مرحله ۳: نصب و راه‌اندازی PostgreSQL 16
مرحله ۴: نصب و راه‌اندازی Redis 7
مرحله ۵: نصب و راه‌اندازی MinIO
مرحله ۶: کلون پروژه و نصب وابستگی‌ها
مرحله ۷: تنظیم .env
مرحله ۸: اجرای Migration و Seed
مرحله ۹: اجرای Backend
مرحله ۱۰: اجرای Frontend
مرحله ۱۱: تست کامل سیستم
```

---

## نکات امنیتی

```text
✅ رمزهای عبور قوی استفاده کنید (حداقل ۱۲ کاراکتر)
✅ متغیرهای محیطی را در .gitignore قرار دهید
✅ در تولید از HTTPS استفاده کنید
✅ دسترسی PostgreSQL و Redis را محدود کنید
✅ فایل .env را هرگز کامیت نکنید
✅ backup منظم از دیتابیس بگیرید
✅ بروزرسانی‌های امنیتی را نصب کنید
✅ فایروال را فعال کنید (فقط پورت‌های لازم)
```

---

## فایروال (اختیاری)

**Ubuntu / Debian (ufw):**
```bash
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 3000/tcp  # Backend (فقط در توسعه)
sudo ufw allow 3001/tcp  # Frontend (فقط در توسعه)
sudo ufw enable
```

**Rocky / Alma / CentOS (firewalld):**
```bash
sudo firewall-cmd --permanent --add-port=22/tcp
sudo firewall-cmd --permanent --add-port=80/tcp
sudo firewall-cmd --permanent --add-port=443/tcp
sudo firewall-cmd --reload
```

---

## دستورات مفید

```bash
# مشاهده تمام سرویس‌ها
docker compose ps

# مشاهده لاگ‌ها
docker compose logs -f [service_name]

# ریستارت یک سرویس
docker compose restart [service_name]

# ورود به کانتینر
docker exec -it [container_name] sh

# پاکسازی کش
pnpm store prune
rm -rf node_modules
pnpm install

# بررسی وضعیت سرویس‌ها
curl http://localhost:3000/health
```

---

*این راهنما را پس از هر تغییر بروزرسانی کنید.*
