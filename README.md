# Task & Project Management System
**Stack:** Laravel 10 (PHP) + Django (Python) + React.js

---

## Test Credentials
| Role   | Email                       | Password    |
|--------|-----------------------------|-------------|
| Admin  | admin@taskmanager.com       | password123 |
| Member | member@taskmanager.com      | password123 |

---

## STEP 1 — MySQL Setup
Run in MySQL:
```sql
CREATE DATABASE task_manager;
```

---

## STEP 2 — Laravel Backend

### Prerequisites
- PHP 8.1+
- Composer
- MySQL

### Setup
```bash
cd laravel-backend

# 1. Install dependencies
composer install

# 2. Copy env file
cp .env.example .env

# 3. Edit .env — set your DB credentials:
#    DB_DATABASE=task_manager
#    DB_USERNAME=root
#    DB_PASSWORD=your_password

# 4. Generate app key
php artisan key:generate

# 5. Run migrations + seed
php artisan migrate --seed

# 6. Start server
php artisan serve
# Runs on http://localhost:8000
```

### API Endpoints
| Method | URL                                        | Auth    | Role   |
|--------|--------------------------------------------|---------|--------|
| POST   | /api/register                              | No      | -      |
| POST   | /api/login                                 | No      | -      |
| POST   | /api/logout                                | Token   | -      |
| GET    | /api/me                                    | Token   | -      |
| GET    | /api/projects                              | Token   | All    |
| POST   | /api/projects                              | Token   | Admin  |
| GET    | /api/projects/{id}                         | Token   | All    |
| PUT    | /api/projects/{id}                         | Token   | Admin  |
| DELETE | /api/projects/{id}                         | Token   | Admin  |
| GET    | /api/projects/{id}/tasks                   | Token   | All    |
| POST   | /api/projects/{id}/tasks                   | Token   | Admin  |
| PATCH  | /api/projects/{id}/tasks/{id}/status       | Token   | All*   |
| DELETE | /api/projects/{id}/tasks/{id}              | Token   | Admin  |
| GET    | /api/users                                 | Token   | Admin  |

*Members can only update tasks assigned to them. Overdue rules apply.

---

## STEP 3 — Django Overdue Service

### Prerequisites
- Python 3.9+
- pip

### Setup
```bash
cd django-overdue

# 1. Create virtual environment
python -m venv venv

# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Copy and edit env
cp .env.example .env
# Set DB_DATABASE, DB_USERNAME, DB_PASSWORD same as Laravel

# 4. Start Django server
python manage.py runserver 8001
# Runs on http://localhost:8001
```

### Manually mark overdue tasks (CLI)
```bash
python manage.py mark_overdue
```

### Django API Endpoints
| Method | URL                              | Purpose                          |
|--------|----------------------------------|----------------------------------|
| POST   | /api/overdue/mark                | Mark past-due tasks as OVERDUE   |
| GET    | /api/overdue/list                | List all overdue tasks           |
| POST   | /api/overdue/validate-status     | Validate a status transition     |

Note: Django reads the SAME MySQL database as Laravel (shared DB).
No Django migrations needed — it uses Laravel's tables with `managed = False`.

---

## STEP 4 — React Frontend

### Prerequisites
- Node.js 16+
- npm

### Setup
```bash
cd react-frontend

# 1. Install dependencies
npm install

# 2. Create .env
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env

# 3. Start dev server
npm start
# Runs on http://localhost:3000
```

---

## STEP 5 — Laravel CORS Config
Edit `config/cors.php` in Laravel:
```php
'allowed_origins' => ['http://localhost:3000'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'supports_credentials' => false,
```

---

## Business Logic Summary

### Task Status Rules
- Tasks past `due_date` not marked DONE → auto-set to **OVERDUE** (via Django)
- **OVERDUE → IN_PROGRESS** transition is **BLOCKED** for everyone
- **OVERDUE → DONE** is only allowed for **Admin**
- Members can only update tasks **assigned to them**

### Role Permissions
| Action                  | Admin | Member |
|-------------------------|-------|--------|
| Create projects         | ✅    | ❌     |
| View all tasks          | ✅    | ❌     |
| View own tasks only     | ✅    | ✅     |
| Create/assign tasks     | ✅    | ❌     |
| Update task status      | ✅    | own only |
| Close overdue tasks     | ✅    | ❌     |

---

## Common Errors & Fixes

### Laravel: "No application encryption key has been specified"
```bash
php artisan key:generate
```

### Laravel: "SQLSTATE[HY000] [1045] Access denied"
Check `.env` DB credentials. Make sure MySQL is running.

### React: CORS error
Make sure Laravel is running on port 8000 and React on 3000.
Check `config/cors.php` has `http://localhost:3000` allowed.

### Django: "django.db.utils.OperationalError: (2003, Can't connect to MySQL)"
Make sure MySQL is running and `.env` credentials match Laravel's.

### React: Blank page / 404 on refresh
Add this to your server config or use `npm start` for development.

---

## Deployment Notes
- Laravel: Deploy to [Railway](https://railway.app) or [Render](https://render.com)
- Django: Deploy to [Render](https://render.com) (free tier)
- React: Deploy to [Vercel](https://vercel.com) or [Netlify](https://netlify.com)
- Set `REACT_APP_API_URL` to your deployed Laravel URL
