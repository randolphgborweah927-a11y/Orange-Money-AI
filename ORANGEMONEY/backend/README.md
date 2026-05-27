# Orange Money AI Shield - Backend

Express.js backend for Orange Money AI Shield.

## Setup

1. Install dependencies:

```bash
cd backend
npm install
```

2. Create a `.env` file from `.env.example` and set your PostgreSQL connection and `JWT_SECRET`.

3. Create the database and run the SQL schema in `database/schema.sql`.

4. Start server:

```bash
npm run dev
# or
npm start
```

## API Endpoints (basic)

- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/transactions` — List transactions (protected)
- `POST /api/transactions` — Create transaction (protected)
- `POST /api/fraud-detection/score` — Compute fraud risk score
- `POST /api/screenshot-check` — Upload screenshot for verification (protected)
- `POST /api/reports` — Submit scam report
- `GET /api/admin/users` — Admin: list users (admin-only)

This backend provides stubs and initial logic for authentication, transaction ingestion, and fraud scoring. Integrate OCR/AI services in the `screenshot` route controller.
