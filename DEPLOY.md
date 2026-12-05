# Gigar Trading & Technical Center — Deployment Guide

This package contains everything needed to deploy the full application (**React 18 SPA + Laravel 11 REST API + MySQL Database + Uploaded Media**) on **any** environment (Plesk, cPanel, Apache, Nginx, Ubuntu/Linux VPS, or separate frontend/backend hosting).

> **Security notice:** All `.env` secrets, local database passwords, SMTP passwords, API tokens, logs, and personal emails have been stripped from this package. Follow the setup steps below to configure your target environment.

---

## Package Contents

- **`backend/`** — Complete Laravel 11 API + `vendor/` dependencies + compiled React frontend already placed inside `backend/public/` (configured with relative `/api` and `/storage` URLs so it runs on **any** domain or IP without rebuilding).
- **`frontend/`** — React + Vite source code (needed only if you host the frontend separately from the Laravel backend or customize UI code).
- **`database/gigar_database.sql`** — Full schema and sanitized production content (`posts`, `carousel_slides`, `customers`, `products`, `services`, `email_settings`, `migrations`, plus an admin user placeholder).
- **`DEPLOY.md`** — This deployment guide.

---

## Server Requirements

- **PHP:** `8.2+`
- **Required PHP extensions:** `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`
- **Database:** MySQL `8.0+` or MariaDB `10.6+`
- **Web Server:** Apache (with `mod_rewrite` + `AllowOverride All`) **or** Nginx
- **Recommended PHP upload limits:** `upload_max_filesize = 64M`, `post_max_size = 70M`, `max_execution_time = 120` (already set in `backend/public/.user.ini` for PHP-FPM/CGI)

---

## Option A — Recommended: Single-Domain Deployment (Backend + Frontend Together)

`backend/public/` already serves both the compiled React website and `/api/*` endpoints from the same domain.

### 1. Upload & Set Document Root
1. Extract `backend/` to your server (e.g. `/var/www/gigar/backend` or `~/httpdocs/backend`).
2. Point your domain's **Document Root** directly to **`backend/public`** (not `backend/`).

#### Nginx Server Block Example
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/gigar/backend/public;
    index index.php index.html;

    client_max_body_size 70M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```
*(Apache hosts automatically use the included `backend/public/.htaccess`.)*

### 2. Import the Database
1. Create a MySQL database (UTF-8: `utf8mb4_unicode_ci`) and database user.
2. Import **`database/gigar_database.sql`** via phpMyAdmin or CLI:
   ```bash
   mysql -u YOUR_DB_USER -p YOUR_DB_NAME < database/gigar_database.sql
   ```
   *(Alternatively, on a blank database you can run `php artisan migrate --seed --force` inside `backend/`.)*

### 3. Configure Environment (`backend/.env`)
1. Copy `backend/.env.example` to `backend/.env`:
   ```bash
   cd backend
   cp .env.example .env
   ```
2. Edit `backend/.env` and set your target domain and database credentials:
   ```dotenv
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://yourdomain.com
   FRONTEND_URL=https://yourdomain.com
   SANCTUM_STATEFUL_DOMAINS=yourdomain.com,www.yourdomain.com

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=your_database
   DB_USERNAME=your_db_user
   DB_PASSWORD=your_db_password
   ```
3. Generate a new application key:
   ```bash
   php artisan key:generate --force
   ```

### 4. Set Permissions & Link Uploaded Media
```bash
chmod -R 775 storage bootstrap/cache
php artisan storage:link
```
*(If `symlink()` is disabled on shared hosting, copy everything inside `backend/storage/app/public/` into `backend/public/storage/` instead.)*

### 5. Set Your Admin Password
`database/gigar_database.sql` ships with a locked placeholder for `admin@gigartrading.com` (no default password is stored in the package). Set your own strong password using **either** method:

- **Via SSH / CLI (recommended):**
  ```bash
  ADMIN_PASSWORD="YourStrongPasswordHere!" php artisan db:seed --class=AdminUserSeeder --force
  ```
- **Or via phpMyAdmin (if no SSH):** Once you configure SMTP or know how to generate a Bcrypt hash in PHP, update `users.password` for `email = 'admin@gigartrading.com'`.

### 6. Warm Caches & Verify
```bash
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
```
Visit:
- `https://yourdomain.com/api/health` -> should return `{"status":"ok","service":"Gigar API"}`
- `https://yourdomain.com/` -> public website
- `https://yourdomain.com/login` -> Admin portal

### 7. Configure Corporate Email & Contact Form Receivers
1. Sign in at `/login` and open **Messages & Email** (`/admin/messages`).
2. Switch to the **Email & Corporate SMTP** tab.
3. Enter your **Primary Recipients (`To`)** (e.g., `info@gigartrading.com`), optional **CC/BCC**, and your corporate SMTP server details (or pick one of the presets: Plesk/cPanel SMTP, Microsoft 365, Google Workspace).
4. Click **Save Email Settings**, then **Send Test Email** to confirm delivery.

---

## Option B — Separate Frontend & Backend Hosting (Optional)

If you prefer hosting `frontend/` on a CDN/static host (e.g., `https://www.yourdomain.com`) and Laravel on a separate API subdomain (`https://api.yourdomain.com`):

1. Deploy `backend/` as above and set `FRONTEND_URL=https://www.yourdomain.com` in `backend/.env` (Laravel CORS automatically allows `FRONTEND_URL`).
2. In `frontend/`:
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   ```
   Edit `frontend/.env`:
   ```dotenv
   VITE_API_BASE_URL=https://api.yourdomain.com/api
   VITE_PUBLIC_BASE_URL=https://api.yourdomain.com
   ```
   Build and deploy `frontend/dist/` with SPA fallback routing (`/* -> /index.html`).
