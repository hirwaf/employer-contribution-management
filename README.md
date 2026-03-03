# Employer Contribution Management API

A robust NestJS backend API for a simplified Employer Contribution Management System. It allows employers to register, manage employees, create declarations, auto-calculate contribution amounts (Pension 6%, Medical 7.5%, Maternity 0.3%), and submit them securely.

## Features

- **Authentication:** JWT-based stateless authentication with bcrypt password hashing.
- **Role-Based Access Control (RBAC):** Distinct `admin` and `employer` roles.
- **Employer Management:** Registration, suspended/active statuses.
- **Employee Management:** Scoped to specific employers, unique national IDs.
- **Declarations:** Auto-calculates Pension, Medical, and Maternity amounts.
- **Immutability:** Submitted and Validated declarations cannot be edited.
- **Summary Reports:** Get contributions grouped by month, filterable by date.
- **API Documentation:** Interactive Swagger UI available at `/api/docs`.
- **Database:** PostgreSQL with TypeORM and automated migrations.
- **Docker Ready:** `Dockerfile` and `docker-compose.yml` for instant setup.

## Technical Decisions & Assumptions

- **Assumption on Maternity Rate:** The description requested a 0.3% rate for Medical? Wait, the spec said "maternity 0.3". We assumed this meant 0.3% (0.003).
- **Primary Keys:** Using `UUID v4` rather than auto-incrementing integers for security (prevents ID enumeration) and distributed readiness.
- **Immutability:** Declarations have statuses (`DRAFT`, `SUBMITTED`, `VALIDATED`, `REJECTED`). Endpoints enforce that only `DRAFT` declarations can be modified or submitted.
- **Transactions:** The auto-calculation of contribution lines runs inside a database transaction to ensure atomicity.

## Getting Started

### Prerequisites

- Node.js (v20 LTS recommended)
- Docker & Docker Compose
- PostgreSQL (if running without Docker)

### 1. Environment Setup

Copy the example environment variables:

```bash
cp .env.example .env
```

### 2. Run with Docker (Recommended)

Start the application and the PostgreSQL database:

```bash
docker compose up -d
```

Apply Database Migrations and Seed initial Demo Data:

```bash
docker exec -it ecm-app npm run migration:run
docker exec -it ecm-app npm run seed
```

## API Documentation

Once the server is running, the interactive Swagger documentation is available at:

[http://localhost:3000/api/docs](http://localhost:3000/api/docs)

### Demo Credentials (from Seed Script)

**Admin Account:**

- **Email:** `admin@example.com`
- **Password:** `admin123`

**Employer Account:**

- **Email:** `hr@techinnovations.rw`
- **Password:** `employer123`

## Running Tests

```bash
# e2e tests
npm run test:e2e
```
