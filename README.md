# Employer Contribution Management API

A NestJS-powered API for managing employer contributions. It handles registrations, employee management, and automated monthly declarations for pension, medical, and maternity.

## Requirements

- Docker
- Docker Compose

## Setup Instructions (Docker)

1. Create your environment variables file:

   ```bash
   cp .env.example .env
   ```

2. Start the application and the PostgreSQL database in detached mode:

   ```bash
   docker compose up -d
   ```

3. Run database migrations to set up the schema:

   ```bash
   docker exec -it ecm-app npm run migration:run
   ```

4. Seed the database with demo data:
   ```bash
   docker exec -it ecm-app npm run seed
   ```

Once running, access the interactive API documentation at `http://localhost:3000/api/docs`.

### Test Accounts

- Admin: admin@example.com / admin123
- Employer: hr@techinnovations.rw / employer123

## Running Tests (Docker)

To run the end-to-end tests within the Docker container:

```bash
docker exec -it -e DATABASE_HOST=db ecm-app npm run test:e2e
```

## Architecture

- Framework: NestJS for its modular architecture and built-in Swagger support.
- Database: PostgreSQL with TypeORM for typed queries and migrations.
- Security: JWT-based authentication (Bearer token) with role-based access control, UUID v4 keys to prevent ID enumeration, and global rate limiting on auth.
- Observability: Winston configured for standard NestJS-style console logging.
- Reliability: Database transactions for atomic declaration processing.

## Assumptions

- Integrity: National IDs are unique; each employee is linked to one employer.
- Permissions: Admins can manage all data, while employers are restricted to their own.
- Environment: The system is optimized for containerized Docker deployments.

## Database Query Analysis

I've specifically indexed several columns to prevent the API from slowing down as the data grows:

- **Foreign Keys**: Columns like `employer_id` and `declaration_id` are indexed because they're used in almost every join and filter. Without these, simple listings would eventually require full table scans.
- **Unique Constraints**: Indexed `national_id` for employees and `tin` for employers. This keeps validation checks during registration extremely fast.
- **Reporting**: The `period` and `status` columns in the declarations table are indexed together. This makes the monthly contribution summaries snap, even when filtering through thousands of records.
- **Pagination**: Performance is maintained on list views by ensuring the default sort columns (like `created_at`) are indexed.

## Future Improvements

- Async Processing: Integrate RabbitMQ for background tasks like email notifications.
- Caching: Add Redis to speed up frequent lookups.
- Testing: Increase E2E coverage for the full declaration lifecycle.
- Pagination: Move to cursor-based pagination for larger datasets.
