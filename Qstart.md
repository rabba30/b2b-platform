# Qstart.md — راهنمای راه‌اندازی روی ویندوز با XAMPP

**پروژه:** B2B Commerce & Sales Platform  
**سیستم عامل:** Windows 10/11  
**ابزار وب سرور:** XAMPP  
**آخرین بروزرسانی:** 2026-07-25

---

## � مهم: نکته درباره XAMPP

```text
XAMPP شامل MySQL است اما پروژه ما از PostgreSQL استفاده می‌کند.
باید PostgreSQL را جداگانه نصب کنید.
XAMPP فقط برای مدیریت Apache و PHP مفید است.
```

---

## فهرست مطالب

1. [پیش‌نیازها](#۱-پیش‌نیازها)
2. [نصب XAMPP](#۲-نصب-xampp)
3. [نصب Node.js و pnpm](#۳-نصب-nodejs-و-pnpm)
4. [نصب PostgreSQL](#۴-نصب-postgresql)
5. [نصب Redis](#۵-نصب-redis)
6. [نصب MinIO](#۶-نصب-minio)
7. [نصب Git و اتصال به GitHub](#۷-نصب-git-و-اتصال-به-github)
8. [کلون و راه‌اندازی پروژه](#۸-کلون-و-راه‌اندازی-پروژه)
9. [تست کامل](#۹-تست-کامل)
10. [عیب‌یابی](#۱۰-عیب‌یابی)

---

## ۱. پیش‌نیازها

```text
سیستم عامل: Windows 10 یا 11 (64-bit)
رم: حداقل 4 گیگابایت
فضای دیسک: حداقل 20 گیگابایت
اینترنت: برای دانلود ابزارها
```

---

## ۲. نصب XAMPP

### گام ۲.۱: دانلود XAMPP

```text
۱. برو به: https://www.apachefriends.org/
۲. دانلود XAMPP for Windows (نسخه PHP 8.x)
۳. فایل exe را اجرا کن
```

### گام ۲.۲: نصب XAMPP

```text
۱. مسیر نصب: C:\xampp (پیش‌فرض)
۲. فقط گزینه Apache را تیک بزن
۳. MySQL را تیک نزن (ما PostgreSQL نصب می‌کنیم)
۴. نصب را کامل کن
```

### گام ۲.۳: تست Apache

```text
۱. XAMPP Control Panel را باز کن
۲. روی Start کنار Apache کلیک کن
۳. مرورگر باز کن: http://localhost
۴. باید صفحه XAMPP باز شود
```

### گام ۲.۴: تنظیم پورت Apache (اختیاری)

اگر پورت 80 اشغال است:

```text
۱. XAMPP Control Panel → Config → Apache (httpd.conf)
۲. پیدا کن: Listen 80
۳. تغییر بده به: Listen 8080
۴. ذخیره کن و Apache را ریستارت کن
۵. مرورگر: http://localhost:8080
```

---

## ۳. نصب Node.js و pnpm

### گام ۳.۱: نصب Node.js

```text
۱. برو به: https://nodejs.org/
۲. دانلود نسخه LTS (ویندوز)
۳. فایل exe را اجرا کن
۴. مراحل نصب را کامل کن (Next → Next → Finish)
```

### گام ۳.۲: نصب pnpm

```text
۱. PowerShell را باز کن (Run as Administrator)
۲. دستور زیر را اجرا کن:
```

```powershell
npm install -g pnpm
```

### گام ۳.۳: بررسی نصب

```powershell
node --version
# خروجی: v20.x.x

pnpm --version
# خروجی: 9.x.x
```

---

## ۴. نصب PostgreSQL

### گام ۴.۱: دانلود PostgreSQL

```text
۱. برو به: https://www.postgresql.org/download/windows/
۲. دانلود نسخه 16 (یا بالاتر)
۳. فایل exe را اجرا کن
```

### گام ۴.۲: نصب PostgreSQL

```text
۱. مسیر نصب: C:\PostgreSQL\16 (پیش‌فرض)
۲. Password برای کاربر postgres تنظیم کن:
   → postgres123  (یا رمز دلخواه)
۳. پورت: 5432 (پیش‌فرض)
۴. Locale: Persian/Iran یا Default
۵. نصب را کامل کن
```

### گام ۴.۳: نصب pgAdmin

```text
در مراحل نصب PostgreSQL، گزینه pgAdmin را تیک بزن.
pgAdmin ابزار گرافیکی مدیریت PostgreSQL است.
```

### گام ۴.۴: ساخت دیتابیس

**روش ۱: با pgAdmin**

```text
۱. pgAdmin را باز کن
۲. رمز عبور postgres را وارد کن
۳. روی Databases راست کلیک → Create → Database
۴. نام دیتابیس: b2b_platform
۵. Owner: postgres
۶. Save را بزن
```

**روش ۲: با SQL**

```text
۱. pgAdmin → Query Tool را باز کن
۲. دستورات زیر را اجرا کن:
```

```sql
-- ساخت کاربر
CREATE USER b2b_user WITH PASSWORD 'your_secure_password';

-- ساخت دیتابیس
CREATE DATABASE b2b_platform OWNER b2b_user;

-- دسترسی‌ها
GRANT ALL PRIVILEGES ON DATABASE b2b_platform TO b2b_user;
```

### گام ۴.۵: تست اتصال

```powershell
# در PowerShell
psql -h localhost -U b2b_user -d b2b_platform
# رمز عبور: your_secure_password
```

---

## ۵. نصب Redis

### گام ۵.۱: دانلود Redis

```text
۱. برو به: https://github.com/microsoftarchive/redis/releases
۲. دانلود آخرین نسخه (Redis-x.x.x-win32-with-Sysmon.zip)
۳. یا از Memurai استفاده کن: https://www.memurai.com/
```

### گام ۵.۲: نصب Redis

```text
۱. فایل zip را از حالت فشرده خارج کن
۲. مسیر: C:\Redis
۳. redis-server.exe را اجرا کن
۴. یا به عنوان سرویس ویندوز نصب کن:
```

```powershell
# در مسیر C:\Redis
redis-server --service-install redis.windows-service.conf --loglevel verbose
redis-server --service-start
```

### گام ۵.۳: تست Redis

```powershell
# پنجره جدید PowerShell
cd C:\Redis
redis-cli.exe
```

```text
# در redis-cli:
PING
# خروجی: PONG
```

---

## ۶. نصب MinIO

### گام ۶.۱: دانلود MinIO

```text
۱. برو به: https://min.io/download#/windows
۲. دانلود minio.exe
۳. در مسیر C:\MinIO قرار بده
```

### گام ۶.۲: اجرای MinIO

```powershell
# در PowerShell
mkdir C:\minio-data
C:\MinIO\minio.exe server C:\minio-data --console-address ":9001"
```

### گام ۶.۳: تست MinIO

```text
مرورگر: http://localhost:9001
Username: minioadmin
Password: minioadmin123
```

---

## ۷. نصب Git و اتصال به GitHub

### گام ۷.۱: نصب Git

**دانلود و نصب:**
```text
۱. برو به: https://git-scm.com/download/win
۲. دانلود Git for Windows
۳. فایل exe را اجرا کن
۴. تمام گزینه‌های پیش‌فرض را قبول کن → Next → Finish
```

**بررسی نصب:**
```powershell
git --version
# خروجی: git version 2.45.x
```

**تنظیم نام و ایمیل:**
```powershell
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

### گام ۷.۲: ساخت حساب GitHub

```text
۱. برو به: https://github.com
۲. Sign up کن (اگر حساب نداری)
۳. ایمیل خود را تأیید کن
```

### گام ۷.۳: ساخت Repository جدید

```text
۱. روی + بالا سمت راست کلیک کن → New repository
۲. نام: b2b-platform
۳. توضیحات: B2B Commerce & Sales Platform
۴. گزینه: Private (توصیه شده) یا Public
۵. تیک Add a README file را بزن
۶. Create repository را بزن
۷. آدرس ریپازیتوری را کپی کن:
   https://github.com/YOUR-USERNAME/b2b-platform.git
```

### گام ۷.۴: ساخت فایل .gitignore

```powershell
# در مسیر پروژه
notepad .gitignore
```

**محتوای .gitignore:**
```text
# Dependencies
node_modules/
.pnpm-store/

# Environment variables
.env
.env.local
.env.production

# Build outputs
dist/
build/
.next/

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
Thumbs.db
Desktop.ini
.DS_Store

# Logs
*.log
npm-debug.log*

# Uploads
uploads/
*.tmp

# Docker
docker-compose.override.yml
```

### گام ۷.۵: آپلود پروژه در GitHub

```powershell
# رفتن به مسیر پروژه
cd C:\Projects\b2b-platform

# مقداردهی اولیه Git
git init

# اضافه کردن تمام فایل‌ها
git add .

# بررسی فایل‌های اضافه شده
git status

# اولین commit
git commit -m "Initial commit: B2B Platform"

# اتصال به GitHub
git remote add origin https://github.com/YOUR-USERNAME/b2b-platform.git

# ارسال به GitHub
git branch -M main
git push -u origin main
```

### ⚠️ نکات امنیتی مهم

**هرگز این فایل‌ها را کامیت نکن:**
```text
❌ .env                    (رمزهای عبور)
❌ .env.local              (تنظیمات محلی)
❌ node_modules/           (وابستگی‌ها)
❌ *.log                   (لاگ‌ها)
```

**همیشه این فایل‌ها را کامیت کن:**
```text
✅ .env.example            (نمونه تنظیمات)
✅ .gitignore              (لیست نادیده‌ها)
✅ AGENTS.md               (قانون پروژه)
✅ DESIGN.md               (طراحی)
✅ ARCHITECTURE.md         (معماری)
✅ backend/src/            (کد بک‌اند)
✅ frontend/src/           (کد فرانت‌اند)
✅ backend/prisma/schema.prisma
```

### دستورات مفید GitHub

```powershell
# مشاهده تاریخچه
git log --oneline

# مشاهده تغییرات
git status

# ذخیره تغییرات
git add .
git commit -m "توضیح تغییر"
git push

# دریافت از GitHub
git pull

# ساخت branch جدید
git checkout -b feature/new-feature
```

---

## ۸. کلون و راه‌اندازی پروژه

### گام ۸.۱: کلون پروژه

```powershell
# انتخاب مسیر
cd C:\Projects

# کلون پروژه
git clone https://github.com/your-org/b2b-platform.git
cd b2b-platform
```

### گام ۸.۲: نصب وابستگی‌های Backend

```powershell
cd backend
pnpm install
```

### گام ۸.۳: تنظیم .env

```powershell
# کپی فایل نمونه
copy .env.example .env
```

**ویرایش فایل .env:**

```text
۱. فایل .env را با Notepad یا VS Code باز کن
۲. مقادیر زیر را تنظیم کن:
```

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
REDIS_PASSWORD=

# JWT
JWT_SECRET=my_super_secret_jwt_key_change_this_123456789!
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=my_refresh_token_secret_change_this_123!
JWT_REFRESH_EXPIPTION=7d

# File Storage (MinIO)
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin123
S3_BUCKET=b2b-uploads
S3_REGION=us-east-1
```

### گام ۸.۴: اجرای Migration

```powershell
# ساخت دیتابیس و جداول
pnpm prisma migrate dev

# تولید Prisma Client
pnpm prisma generate
```

### گام ۸.۵: Seed کردن دیتابیس

```powershell
pnpm seed
```

### گام ۸.۶: اجرای Backend

```powershell
pnpm run start:dev
```

**خروجی مورد انتظار:**
```text
Application is running on: http://localhost:3000
```

### گام ۸.۷: نصب وابستگی‌های Frontend

```powershell
# پنجره جدید PowerShell
cd C:\Projects\b2b-platform\frontend
pnpm install
```

### گام ۸.۸: تنظیم .env.local

```powershell
copy .env.example .env.local
```

**ویرایش فایل .env.local:**

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_APP_NAME=B2B Platform
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_LOCALE=fa
NEXT_PUBLIC_SUPPORTED_LOCALES=fa,en
```

### گام ۸.۹: اجرای Frontend

```powershell
pnpm run dev
```

**خروجی مورد انتظار:**
```text
▲ Next.js 14.x
- Local: http://localhost:3000
```

---

## ۹. تست کامل

### تست ۱: بررسی سرویس‌ها

```text
Apache:  http://localhost        → صفحه XAMPP
Backend: http://localhost:3000   → API سرور
Frontend: http://localhost:3000  → وب اپلیکیشن
MinIO:   http://localhost:9001   → کنسول MinIO
pgAdmin: از منوی Start → pgAdmin 4
```

### تست ۲: تست API Backend

```powershell
# در PowerShell
curl http://localhost:3000/health
```

### تست ۳: تست ثبت‌نام

```powershell
curl -X POST http://localhost:3000/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"Password123!\",\"firstName\":\"Test\",\"lastName\":\"User\"}"
```

### تست ۴: تست لاگین

```powershell
curl -X POST http://localhost:3000/api/v1/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"Password123!\"}"
```

### تست ۵: تست Frontend

```text
مرورگر را باز کن: http://localhost:3000
صفحه اصلی باید باز شود
روی لاگین کلیک کن
با ایمیل test@example.com و رمز Password123! لاگین کن
```

---

## ۱۰. عیب‌یابی

### مشکل: پورت 3000 اشغال است

```powershell
# پیدا کردن پروسه
netstat -ano | findstr :3000

# کشتن پروسه (PID عددی که نشان داده شد)
taskkill /PID <PID> /F
```

### مشکل: PostgreSQL متصل نمی‌شود

```text
۱. سرویس PostgreSQL را بررسی کن:
   services.msc → PostgreSQL → Start

۲. یا از PowerShell:
net start postgresql-x64-16
```

### مشکل: Redis متصل نمی‌شود

```text
۱. redis-server.exe را اجرا کن
۲. یا سرویس را استارت کن:
net start Redis
```

### مشکل: Migration خطا دارد

```powershell
# ریست دیتابیس (احتیاط!)
pnpm prisma migrate reset

# اجرای مجدد
pnpm prisma migrate dev
pnpm prisma generate
```

### مشکل: pnpm شناسایی نمی‌شود

```powershell
# نصب مجدد
npm install -g pnpm

# بررسی مسیر
Get-Command pnpm
```

### مشکل: خطای Permission

```text
۱. PowerShell را با Run as Administrator اجرا کن
۲. یا مسیر پروژه را به Git Bash بده
```

---

## خلاصه مراحل

```text
مرحله ۱: نصب XAMPP (فقط Apache)
مرحله ۲: نصب Node.js و pnpm
مرحله ۳: نصب PostgreSQL و pgAdmin
مرحله ۴: نصب Redis
مرحله ۵: نصب MinIO
مرحله ۶: نصب Git و اتصال به GitHub
مرحله ۷: کلون پروژه
مرحله ۸: تنظیم .env
مرحله ۹: اجرای Migration و Seed
مرحله ۱۰: اجرای Backend
مرحله ۱۱: اجرای Frontend
مرحله ۱۲: تست کامل
مرحله ۱۳: آپلود در GitHub
```

---

## آدرس‌های مهم

```text
XAMPP:     http://localhost (یا :8080)
Backend:   http://localhost:3000
Frontend:  http://localhost:3000
MinIO:     http://localhost:9001
pgAdmin:   از منوی Start
```

---

## رمزهای عبور پیش‌فرض

```text
PostgreSQL: postgres / postgres123
PostgreSQL: b2b_user / your_secure_password
Redis:      بدون رمز (یا رمز دلخواه)
MinIO:      minioadmin / minioadmin123
```

---

*پس از هر تغییر، این راهنما را بروزرسانی کنید.*
