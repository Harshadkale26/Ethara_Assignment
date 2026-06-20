# Inventory & Order Management System

Production-ready full-stack application for managing products, customers, orders, and inventory tracking.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Python, FastAPI, SQLAlchemy |
| Frontend | React (Vite) |
| Database | PostgreSQL |
| Containerization | Docker, Docker Compose |

## Features

- **Product Management** – CRUD with unique SKU validation and non-negative stock
- **Customer Management** – Create, list, view, delete with unique email validation
- **Order Management** – Multi-item orders with automatic total calculation and stock deduction
- **Dashboard** – Summary stats and low stock alerts (threshold: 10 units)
- **Business Rules**
  - SKU must be unique
  - Customer email must be unique
  - Orders blocked when inventory is insufficient
  - Stock restored when orders are deleted/cancelled

## Project Structure

```
Ethara_Assignment/
├── backend/           # FastAPI application
├── frontend/          # React application
├── docker-compose.yml
├── .env.example
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST/GET/PUT/DELETE | `/products` | Product management |
| POST/GET/DELETE | `/customers` | Customer management |
| POST/GET/DELETE | `/orders` | Order management |
| GET | `/dashboard/summary` | Dashboard statistics |

Interactive API docs: `http://localhost:8000/docs`

## Local Development (Docker Compose)

### Prerequisites

- Docker Desktop
- Git

### Steps

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd Ethara_Assignment
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```

3. Start all services:
   ```bash
   docker compose up --build
   ```

4. Access the application:
   - **Frontend:** http://localhost
   - **Backend API:** http://localhost:8000
   - **API Docs:** http://localhost:8000/docs

### Stop services

```bash
docker compose down
```

To remove persisted database data:
```bash
docker compose down -v
```

## Local Development (Without Docker)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
set DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
set VITE_API_URL=http://localhost:8000
npm run dev
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `CORS_ORIGINS` | Allowed frontend origins (comma-separated) | `http://localhost:5173` |
| `VITE_API_URL` | Backend URL for frontend (build-time) | `http://localhost:8000` |
| `POSTGRES_USER` | DB user (Docker Compose) | `postgres` |
| `POSTGRES_PASSWORD` | DB password (Docker Compose) | `postgres` |
| `POSTGRES_DB` | Database name | `inventory_db` |

## Testing the API

Example requests using curl:

```bash
# Create product
curl -X POST http://localhost:8000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Laptop","sku":"LAP-001","price":999.99,"quantity_in_stock":50}'

# Create customer
curl -X POST http://localhost:8000/customers \
  -H "Content-Type: application/json" \
  -d '{"full_name":"John Doe","email":"john@example.com","phone":"1234567890"}'

# Create order
curl -X POST http://localhost:8000/orders \
  -H "Content-Type: application/json" \
  -d '{"customer_id":1,"items":[{"product_id":1,"quantity":2}]}'

# Dashboard
curl http://localhost:8000/dashboard/summary
```

## License

MIT
