# CalorieAI

CalorieAI is a full-stack calorie tracker that parses natural-language meals, enriches them with nutrition data, stores daily logs, and presents progress dashboards.

## Stack

- Frontend: Next.js 15 App Router, React, TypeScript, Tailwind CSS, shadcn-style local components, Recharts
- Backend: FastAPI, Pydantic, SQLAlchemy, Alembic, PostgreSQL
- Auth: JWT, bcrypt password hashing
- AI and nutrition: OpenAI structured JSON parsing, Nutritionix lookup, local Indian-food cache, Redis response cache

## Quick Start

1. Copy environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

2. Set secrets in `backend/.env`:

```bash
JWT_SECRET_KEY=replace-with-a-long-random-secret
OPENAI_API_KEY=
NUTRITIONIX_APP_ID=
NUTRITIONIX_API_KEY=
```

3. Start the stack:

```bash
docker compose up --build
```

4. Open:

- Frontend: [http://localhost:3000](http://localhost:3000)
- API docs: [http://localhost:8000/docs](http://localhost:8000/docs)
- Health check: [http://localhost:8000/health](http://localhost:8000/health)

## Local Development

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `GET /api/profile`
- `PUT /api/profile`
- `POST /api/food/parse`
- `POST /api/food/log`
- `GET /api/dashboard`
- `GET /api/history`
- `PUT /api/history/{id}`
- `DELETE /api/history/{id}`

FastAPI generates complete OpenAPI documentation at `/docs` and `/openapi.json`.

## AI Food Parsing Flow

1. Check Redis for a cached parse result.
2. Use OpenAI structured JSON responses when `OPENAI_API_KEY` is configured.
3. Fall back to a deterministic local parser.
4. Check PostgreSQL `food_items` cache.
5. Check seeded local Indian-food nutrition values.
6. Query Nutritionix when credentials are configured.
7. Store reusable nutrition values in PostgreSQL and parsed responses in Redis.

## Production Deployment

- Use managed PostgreSQL and Redis.
- Set `ENVIRONMENT=production` and a strong `JWT_SECRET_KEY`.
- Restrict `CORS_ORIGINS` to the deployed frontend origin.
- Run `alembic upgrade head` during release.
- Serve the FastAPI app behind HTTPS using a platform load balancer or reverse proxy.
- Deploy the Next.js app to Vercel, Docker, or any Node 22 runtime.
- Store OpenAI and Nutritionix credentials in the deployment platform secret manager.

## Notes

- Google OAuth, barcode scanning, image-based food recognition, and AI meal recommendations are represented as integration-ready placeholders.
- The app works without OpenAI or Nutritionix credentials by using local parsing and seeded nutrition estimates for common Indian foods.
