# StockFlow Django — Inventory & Order Management System

Same project as StockFlow but built with **Django + Django REST Framework** instead of FastAPI.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Python 3.12, Django 5, Django REST Framework |
| Database | PostgreSQL 16 |
| Containerization | Docker + Docker Compose |

---

## Project Structure

```
inventory-django/
├── backend/
│   ├── core/
│   │   ├── settings.py      # Django settings
│   │   ├── urls.py          # Root URL config
│   │   └── wsgi.py
│   ├── inventory/
│   │   ├── models.py        # Product, Customer, Order, OrderItem
│   │   ├── serializers.py   # DRF serializers (validation)
│   │   ├── views.py         # API views (business logic)
│   │   ├── urls.py          # App URL patterns
│   │   └── admin.py         # Django admin registration
│   ├── manage.py
│   ├── entrypoint.sh        # Runs migrations then starts gunicorn
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                # Same React app as FastAPI version
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Key Differences vs FastAPI Version

| Feature | FastAPI | Django DRF |
|---------|---------|-----------|
| Routing | Decorators on functions | URLconf + APIView classes |
| Validation | Pydantic schemas | DRF Serializers |
| ORM | SQLAlchemy | Django ORM |
| Migrations | Auto on startup | `python manage.py migrate` |
| Admin panel | None (just /docs) | Built-in at `/admin` |
| Server | Uvicorn | Gunicorn |

---

## Local Development

```bash
# 1. Clone repo
git clone <your-repo-url>
cd inventory-django

# 2. Set up env
cp .env.example .env

# 3. Start everything
docker compose up --build

# Frontend → http://localhost:3000
# Backend API → http://localhost:8000
# Django Admin → http://localhost:8000/admin
```

---

## Django Admin Panel

Django comes with a built-in admin panel. To use it, create a superuser:

```bash
docker compose exec backend python manage.py createsuperuser
```

Then go to `http://localhost:8000/admin` and log in.

---

## API Endpoints

### Products
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/products` | List all |
| POST | `/products` | Create |
| GET | `/products/{id}` | Get one |
| PUT | `/products/{id}` | Update |
| DELETE | `/products/{id}` | Delete |

### Customers
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/customers` | List all |
| POST | `/customers` | Create |
| GET | `/customers/{id}` | Get one |
| DELETE | `/customers/{id}` | Delete |

### Orders
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/orders` | List all |
| POST | `/orders` | Create |
| GET | `/orders/{id}` | Get one |
| DELETE | `/orders/{id}` | Cancel |

### Dashboard
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/dashboard` | Stats + low stock |

---

## Deployment

### Backend → Render
1. New Web Service → connect GitHub repo
2. Root Directory: `backend`
3. Runtime: Docker
4. Environment Variables:
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` → your DB credentials
   - `POSTGRES_HOST` → your Render PostgreSQL internal hostname
   - `SECRET_KEY` → any long random string
   - `DEBUG` → `False`
   - `ALLOWED_HOSTS` → `your-service.onrender.com`

### Frontend → Vercel
1. New Project → connect GitHub repo
2. Root Directory: `frontend`
3. Environment Variable:
   - `REACT_APP_API_URL` → your Render backend URL
