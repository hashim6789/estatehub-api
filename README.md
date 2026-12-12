# EstateHub — Backend API

> Real-estate listing platform API (IndiaDits technical assignment): authentication,
> property listings with image uploads, search/filtering, similar-property
> recommendations, and lead inquiries — with Swagger/OpenAPI documentation.

**Base URL (local):** `http://localhost:5000`
**API prefix:** `/api` · **Swagger UI:** `/api-docs` · **OpenAPI JSON:** `/api-docs.json`

---

## Table of Contents

1. [Tech stack](#1-tech-stack)
2. [Prerequisites](#2-prerequisites)
3. [Setup — step by step](#3-setup--step-by-step)
4. [Available scripts](#4-available-scripts)
5. [Architecture](#5-architecture)
6. [Project structure](#6-project-structure)
7. [Database schema](#7-database-schema)
8. [Authentication](#8-authentication)
9. [API reference](#9-api-reference)
10. [Validation rules](#10-validation-rules)
11. [Image uploads](#11-image-uploads)
12. [Similar properties algorithm](#12-similar-properties-algorithm)
13. [Security & anti-spam](#13-security--anti-spam)
14. [Errors & HTTP status codes](#14-errors--http-status-codes)
15. [Swagger / OpenAPI](#15-swagger--openapi)
16. [Troubleshooting](#16-troubleshooting)
17. [Known limitations](#17-known-limitations)
18. [Environment variables](#18-environment-variables)

---

## 1. Tech stack

Versions below are taken from `package.json` of this project.

| Layer | Technology | Version |
|---|---|---|
| Runtime | Node.js (ESM, `"type": "module"`) | 20 LTS+ recommended |
| Language | TypeScript (strict) | `^7.0.2` |
| Web framework | Express | `^5.3.0` |
| Database | PostgreSQL (via Prisma) | 15+ recommended |
| ORM | Prisma (`@prisma/client`, `@prisma/adapter-pg`, `pg`) | `^7.10.1` |
| Validation | Zod | `^4.6.7` |
| Auth | `jsonwebtoken` (JWT) + `bcryptjs` | `^9.0.3` / `^3.0.3` |
| Image storage | Cloudinary (`cloudinary` + `multer`, memory storage) | `^2.11.0` / `^2.5.0` |
| API docs | Swagger UI Express (OpenAPI 3.0.3) | `^5.0.1` |
| Security / infra | `cors`, `cookie-parser`, `express-rate-limit`, `morgan`, `dotenv` | see `package.json` |
| Dev runner | `tsx` (watch mode, no compile step needed) | `^4.23.15` |

Architecture pattern: **layered** — Router → Controller → Service → Repository → Prisma → PostgreSQL, wired together by Composer factories (manual dependency injection, no DI framework).

---

## 2. Prerequisites

Install these before Step 1:

1. **Node.js 20 LTS or newer** and npm — check with `node --version` and `npm --version`.
2. **PostgreSQL** running locally (or a reachable PG instance, e.g. Docker — see Step 3).
3. **A Cloudinary account** (free tier is enough) — you need a cloud name, API key and API secret (see Step 4).
4. **git** (optional, only for cloning).

---

## 3. Setup — step by step

### Step 1 — Clone / open the project and install dependencies

```bash
cd backend
npm install
```

> `npm install` also runs the `postinstall` script (`prisma skills sync || exit 0`). It is harmless if it does nothing on your machine — it is not required to run the app.

### Step 2 — Create the PostgreSQL database

Option A — you already have PostgreSQL installed locally:

```bash
# from a shell where psql is on PATH:
psql -U postgres -c "CREATE DATABASE real_estate_db;"
```

Option B — run PostgreSQL in Docker (no local install needed):

```bash
docker run --name estatehub-pg ^
  -e POSTGRES_PASSWORD=your_password ^
  -e POSTGRES_DB=real_estate_db ^
  -p 5432:5432 -d postgres:16
```

> The line-continuation character above (`^`) is for Windows `cmd`. In PowerShell use a backtick `` ` `` instead, or put the whole command on one line.

### Step 3 — Get your Cloudinary credentials

1. Sign up / log in at [cloudinary.com](https://cloudinary.com).
2. On the Dashboard you will see **Cloud name**, **API Key** and **API Secret**. Copy all three — they go into `.env` in the next step.

### Step 4 — Configure environment variables

Copy the example file, then fill in your real values:

```bash
# Windows (cmd / PowerShell)
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

`.env` must contain **all** of these variables. The server refuses to start and throws `Missing required environment variable: <name>` if any are missing (see `src/configs/env.config.ts`).

```ini
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/real_estate_db?schema=public"
JWT_ACCESS_SECRET="your_access_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
```

Generate strong JWT secrets (run once per secret — copy each output into `.env`):

```bash
# Cross-platform (Node is already required):
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# macOS / Linux alternative:
openssl rand -hex 48
```

| Variable | Purpose | Notes |
|---|---|---|
| `PORT` | Port the API listens on | `5000` in `.env.example` |
| `NODE_ENV` | `development` enables `morgan` request logging and non-secure cookies; anything else makes cookies `Secure` | Defaults to `development` |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma (`prisma.config.ts` + `src/configs/database.config.ts`) | URL-encode the password if it contains `@`, `:`, `/`, etc. |
| `JWT_ACCESS_SECRET` | Signs the short-lived access token (15 min) | Must differ from the refresh secret |
| `JWT_REFRESH_SECRET` | Signs the long-lived refresh token (7 days) | Must differ from the access secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud | From Step 3 |
| `CLOUDINARY_API_KEY` | Cloudinary API key | From Step 3 |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | From Step 3 |

> **Never commit `.env`.** It is already covered by `.gitignore` (`.env` and `.env.*`).

### Step 5 — Generate the Prisma client and apply migrations

The Prisma client is **generated code** (`src/generated/prisma/`, git-ignored), so a fresh clone has no client until you generate it:

```bash
# 1) Generate the TypeScript client from prisma/models/*.prisma into src/generated/prisma
npx prisma generate

# 2) Create all tables from the committed migration (prisma/migrations/20261208110016_init)
npx prisma migrate deploy
```

- Use `npx prisma migrate deploy` for a fresh/production database (applies existing migrations, creates nothing new).
- Use `npx prisma migrate dev` only while developing schema changes (it creates a new migration + applies it).
- Optional: browse the data with `npx prisma studio`.

If `migrate deploy` fails with a connection error, re-check `DATABASE_URL` in `.env` (host, port, password, database name) and that PostgreSQL is actually running.

### Step 6 — Run the backend (development)

```bash
npm run dev
```

This runs `tsx watch src/index.ts` — the server restarts automatically on file changes. On success you should see:

```text
Real Estate API running at http://localhost:5000
API documentation (Swagger) at http://localhost:5000/api-docs
```

### Step 7 — Verify the API is alive

1. Open **http://localhost:5000/api-docs** — Swagger UI should load (Try it out → any `GET` should work without auth, e.g. `GET /properties`).
2. Or with curl (use `curl.exe` on Windows PowerShell — plain `curl` there is an alias for `Invoke-WebRequest`):

```bash
# List published properties (paginated, default limit 6)
curl.exe "http://localhost:5000/api/properties?page=1&limit=6"

# Register a user
curl.exe -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Test User\",\"email\":\"test@example.com\",\"password\":\"password123\"}"

# Login (saves the httpOnly accessToken + refreshToken cookies to cookies.txt)
curl.exe -c cookies.txt -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

> Keep the server running in this terminal. For the full application you also need the frontend — see [`../frontend/README.md`](../frontend/README.md).

### Step 8 — Production build (optional)

```bash
npm run build   # tsc → dist/
npm start       # node dist/index.js
```

For production also set `NODE_ENV=production` in `.env` (cookies become `Secure` — requires HTTPS) and re-check the CORS origin (see [Known limitations](#17-known-limitations)).

---

## 4. Available scripts

| Script | Command | What it does |
|---|---|---|
| `npm run dev` | `tsx watch src/index.ts` | Dev server with hot reload (recommended for development) |
| `npm run build` | `tsc` | Compile TypeScript to `dist/` (`outDir` in `tsconfig.json`) |
| `npm start` | `node dist/index.js` | Run the compiled build |
| `postinstall` | `prisma skills sync \|\| exit 0` | Best-effort Prisma helper sync; safe to ignore |

There is **no test script and no seed script** in this project — create users/properties through the API (or Swagger UI) instead.

---

## 5. Architecture

Every request flows through the same layers (`src/settings/app.ts` is the Express factory):

```text
HTTP request
  → morgan (development only)
  → Swagger UI / OpenAPI JSON          (mounted BEFORE the rate limiter, so
                                        browsing docs never eats API quota)
  → CORS (origin http://localhost:3000, credentials: true)
  → Global rate limiter (100 requests / 15 min / IP)
  → express.json() + urlencoded + cookieParser()
  → /api router
      → auth.router      → AuthController      → AuthService      → UserRepository      ─┐
      → property.router  → PropertyController  → PropertyService  → PropertyRepository ─┼→ Prisma → PostgreSQL
      → inquiry.router   → InquiryController   → InquiryService   → InquiryRepository  ─┘        (+ Cloudinary for images)
  → errorHandler (single central error middleware)
```

Rules of the layers:

- **Routers** (`src/routers/`) only declare paths, middleware (`authenticate`, `uploadPropertyImages`, `inquiryRateLimiter`, …) and bind controller methods.
- **Controllers** (`src/controllers/implementations/`) parse/validate input with Zod (`validateRequestBody` / `validateRequestQuery` in `src/utils/zod.util.ts`), call the service, and shape the HTTP response (`{ data, message }` on success).
- **Services** (`src/services/implementations/`) hold business rules: password hashing, duplicate checks, ownership (`403`), inquiry status-transition rules, similar-property ranking, Cloudinary cleanup.
- **Repositories** (`src/repositories/implementation/`) are the only layer that talks to Prisma (`prisma` singleton from `src/configs/database.config.ts`, using the `pg` driver adapter).
- **Composers** (`src/composers/`) wire Repository → Service → Controller by hand and are called once per router — this is the dependency-injection point.
- **Validators** (`src/validators/`) are Zod schemas (single source of truth for input rules); **DTOs** (`src/dtos/`) map Prisma rows to API responses (e.g. stripping `password`, converting `Decimal` prices to numbers).
- **Middlewares** (`src/middlewares/`): `authenticate` / `optionalAuthenticate` (JWT cookie checks), `uploadPropertyImages` (Multer + magic-byte image sniffing), `apiRateLimiter` / `inquiryRateLimiter`, and `errorHandler` + `AppError`.

Path alias: `@/*` → `src/*` (see `tsconfig.json`).

---

## 6. Project structure

```text
backend/
├── prisma/
│   ├── schema.prisma                # generator + datasource only (client → src/generated/prisma)
│   ├── models/
│   │   ├── user.prisma              # User model
│   │   ├── property.prisma          # Property model (+ indexes)
│   │   ├── property-image.prisma    # PropertyImage model
│   │   ├── inquiry.prisma           # Inquiry model
│   │   └── enums.prisma             # UserRole, PropertyType, ListingType, InquiryStatus
│   └── migrations/
│       └── 20261208110016_init/     # initial migration (apply with `prisma migrate deploy`)
├── prisma.config.ts                 # Prisma 7 config: schema dir, migrations path, DATABASE_URL
├── src/
│   ├── index.ts                     # entry point — listens on env.PORT
│   ├── settings/
│   │   └── app.ts                   # Express app factory (middleware order, swagger, /api mount)
│   ├── configs/
│   │   ├── env.config.ts            # dotenv + fail-fast check of required env vars
│   │   ├── database.config.ts       # PrismaClient via @prisma/adapter-pg
│   │   ├── cloudinary.config.ts     # Cloudinary SDK setup from env
│   │   ├── cors.config.ts           # CORS: localhost:3000, credentials, allowed headers
│   │   ├── cookie.config.ts         # access (15m, path /) + refresh (7d, path /api/auth) cookie options
│   │   ├── ratelLimiter.config.ts   # global limiter: 100 / 15 min
│   │   └── swagger.config.ts        # OpenAPI 3.0.3 spec assembly
│   │       ├── components/          # security schemes, schemas, parameters, shared responses
│   │       └── paths/               # auth.paths.ts, property.paths.ts, inquiry.paths.ts
│   ├── constants/                   # routes, endpoints, messages, token expiry, HTTP codes
│   ├── routers/                     # auth.router.ts, property.router.ts, inquiry.router.ts
│   ├── composers/                   # manual DI wiring (repository → service → controller)
│   ├── controllers/
│   │   ├── interfaces/              # IAuthController, …
│   │   └── implementations/         # AuthController, PropertyController, InquiryController
│   ├── services/
│   │   ├── interfaces/              # IAuthService, IPropertyService, IInquiryService
│   │   └── implementations/         # business rules (see Architecture)
│   ├── repositories/
│   │   ├── interfaces/              # IUserRepository, IPropertyRepository, IInquiryRepository
│   │   └── implementation/          # Prisma queries (filters, pagination, similar candidates)
│   ├── validators/                  # Zod schemas: auth/, property/, inquiry/, shared/ (pagination…)
│   ├── dtos/                        # request/response mappers (password stripping, price → number…)
│   ├── middlewares/                 # auth, upload (Multer + magic bytes), rate limiters, errorHandler/AppError
│   ├── utils/                       # pagination, zod helpers, cloudinary upload/delete, similarity scoring
│   └── generated/prisma/            # GENERATED Prisma client — git-ignored, recreated by `prisma generate`
├── .env.example                     # template (copy to .env)
├── package.json
└── tsconfig.json                    # strict TS, CommonJS emit to dist/, @/* path alias
```

---

## 7. Database schema

PostgreSQL via Prisma. IDs are UUIDs (`@default(uuid()) @db.Uuid`). Split schema files live in `prisma/models/`; `prisma/schema.prisma` only declares the generator (output `../src/generated/prisma`) and the `postgresql` datasource.

### Tables

| Table (`@@map`) | Model | Fields |
|---|---|---|
| `users` | `User` | `id`, `name`, `email` (unique), `password` (bcrypt hash), `phone?`, `role` (`USER` default), `isActive` (default `true`), `createdAt`, `updatedAt` |
| `properties` | `Property` | `id`, `title`, `description` (text), `price` (`Decimal(12,2)`), `city`, `address`, `propertyType`, `listingType`, `bedrooms` (default 0), `bathrooms` (default 0), `area` (float, sqft), `isFeatured` (default false), `isPublished` (default true), `createdAt`, `updatedAt`, `ownerId` → `users.id` (`onDelete: Cascade`) |
| `property_images` | `PropertyImage` | `id`, `url`, `publicId`, `sortOrder` (default 0), `createdAt`, `propertyId` → `properties.id` (`onDelete: Cascade`) |
| `inquiries` | `Inquiry` | `id`, `name`, `email`, `phone?`, `message` (text), `status` (default `PENDING`), `createdAt`, `updatedAt`, `propertyId` → `properties.id` (Cascade), `userId?` → `users.id` (`onDelete: SetNull`, relation name `UserInquiries`) |

### Enums (`prisma/models/enums.prisma`)

| Enum | Values |
|---|---|
| `UserRole` | `USER`, `ADMIN` |
| `PropertyType` | `APARTMENT`, `HOUSE`, `VILLA`, `LAND`, `COMMERCIAL` |
| `ListingType` | `SALE`, `RENT` |
| `InquiryStatus` | `PENDING`, `CONTACTED`, `CLOSED` |

### Relationships

- `User 1—n Property` (owner; cascade delete)
- `Property 1—n PropertyImage` (ordered by `sortOrder`; cascade delete)
- `Property 1—n Inquiry` (cascade delete) and `User 1—n Inquiry` (optional link when the inquirer is logged in; set-null on user delete)

### Indexing & scalability notes (50k+ records)

Indexes are declared in the schema: `properties` on `city`, `propertyType`, `listingType`, `price`, `bedrooms`, `ownerId`, `createdAt`; `property_images` / `inquiries` on their foreign keys (+ `inquiries.email`); `users` on `email` (also unique).

List/search queries stay cheap at scale because:

- every public list is **paginated before the database returns** (`paginate()` runs `findMany` + `count` in parallel with `skip`/`take`; `limit` is clamped to **1–50**, default 6);
- filters map onto indexed columns (`city`/`address` contains-search, `price` range, `propertyType`, `bedrooms ≥`);
- the similar-properties lookup is **bounded** (candidate pool of 100, see §12) instead of scoring the whole table;
- responses only include the needed relations (`propertyInclude` = images ordered by `sortOrder`).

> Honest note: `location` search uses case-insensitive `contains` on `city`/`address`, which does not use a plain B-tree index efficiently at very large scale. For 50k+ rows in production, add a `pg_trgm` GIN index or a full-text index — the indexes above already cover the equality/range filters and sorting.

---

## 8. Authentication

Cookie-based JWT (no tokens in JSON bodies, nothing for the frontend to store in localStorage):

1. **Register** `POST /api/auth/register` — bcrypt-hashes the password (cost 12), rejects duplicate emails with `409`. Returns `201 { data: { user }, message }`. **No cookies are set** — log in afterwards.
2. **Login** `POST /api/auth/login` — verifies credentials, then sets two `httpOnly` cookies and returns `200 { data: { user }, message }` (user DTO never includes `password`):
   - `accessToken` — JWT signed with `JWT_ACCESS_SECRET`, **15 minutes**, cookie `path: /`, `maxAge` 15 min.
   - `refreshToken` — JWT signed with `JWT_REFRESH_SECRET`, **7 days**, cookie `path: /api/auth`, `maxAge` 7 days.
   - Both: `httpOnly: true`, `sameSite: "lax"`, `secure` only when `NODE_ENV=production`.
3. **Protected endpoints** require the `accessToken` cookie. `authenticate` middleware verifies it and attaches `req.user = { userId, role }`; missing/invalid → `401`.
4. **Refresh** `POST /api/auth/refresh` — reads the `refreshToken` cookie, verifies it, re-checks the user still exists and `isActive`, and sets a fresh `accessToken` cookie. Tokens are **stateless**: no rotation and no server-side revocation list, so a refresh token stays valid until it expires (logout only clears the cookies in the browser).
5. **Logout** `POST /api/auth/logout` — clears both cookies, returns `{ data: null, message }`.
6. **Me** `GET /api/auth/me` — returns the current user (used by the frontend to restore the session on load).

Inactive accounts (`isActive = false`) are rejected at login (`403`), at `/me` and at refresh (`401`).

The frontend handles the `401 → POST /auth/refresh → retry once` dance automatically (see `frontend/README.md`), so an expired access token is invisible to users as long as the refresh cookie is alive.

---

## 9. API reference

Conventions:

- Success: `{ "data": { … }, "message": "…" }` with the matching HTTP status.
- Error: `{ "error": "…" }` (single central `errorHandler`, §14).
- Paginated responses embed `pagination: { page, limit, total, totalPages }` inside `data`.
- `:id` path params are property/inquiry **UUIDs**.
- Auth column: 🔒 = requires the `accessToken` cookie.

### Auth — `/api/auth`

| Method & path | Auth | Description |
|---|---|---|
| `POST /auth/register` | — | Create account → `201 { data: { user } }` (no cookies) |
| `POST /auth/login` | — | Log in → sets `accessToken` + `refreshToken` cookies, `200 { data: { user } }` |
| `GET /auth/me` | 🔒 | Current user → `200 { data: { user } }` |
| `POST /auth/logout` | — | Clear both cookies → `200 { data: null }` |
| `POST /auth/refresh` | refresh cookie | Issue new `accessToken` cookie → `200 { data: null }` |

### Properties — `/api/properties`

| Method & path | Auth | Description |
|---|---|---|
| `GET /properties` | — | List **published** properties, paginated + filterable (below) |
| `GET /properties/featured?limit=3` | — | Featured published properties (newest first; `limit` default 3, max 12) |
| `GET /properties/mine` | 🔒 | The authenticated user's own properties (published or not) |
| `GET /properties/:id` | — | Property details incl. ordered images → `404` if missing |
| `GET /properties/:id/similar?limit=3` | — | Similar published properties (§12; `limit` default 3, max 12) |
| `POST /properties` | 🔒 | Create property — `multipart/form-data`, **≥1 image required** → `201` |
| `PUT /properties/:id` | 🔒 owner | Update own property — multipart; new images appended, `removeImageIds` removed; must keep ≥1 image |
| `DELETE /properties/:id` | 🔒 owner | Delete own property (Cloudinary images cleaned up best-effort) → `200 { data: null }` |

Ownership: updating/deleting someone else's property returns `403 Forbidden`; unknown id returns `404`.

**List query parameters** (`GET /properties`, validated by `listPropertyQuerySchema`):

| Param | Type | Default | Meaning |
|---|---|---|---|
| `page` | int ≥ 1 | `1` | Page number |
| `limit` | int 1–50 | `6` | Items per page |
| `location` | string | — | Case-insensitive substring match on `city` **or** `address` |
| `minPrice` / `maxPrice` | number ≥ 0 | — | Price range (`gte` / `lte`) |
| `propertyType` | enum | — | `APARTMENT \| HOUSE \| VILLA \| LAND \| COMMERCIAL` |
| `bedrooms` | int ≥ 0 | — | Minimum bedrooms (`gte`) |
| `sort` | enum | `newest` | `newest` (createdAt desc) \| `low-to-high` (price asc) \| `high-to-low` (price desc) |

Example:

```bash
curl.exe "http://localhost:5000/api/properties?location=Thrissur&minPrice=5000000&maxPrice=9000000&propertyType=VILLA&bedrooms=3&sort=low-to-high&page=1&limit=6"
```

**Create/update fields** (`multipart/form-data`; text fields are strings — numbers/booleans are coerced, see §10). Field name for files is **`images`** (repeat the field per file, max 6):

```bash
curl.exe -b cookies.txt -X POST http://localhost:5000/api/properties ^
  -F "title=Modern family villa" ^
  -F "description=A spacious villa near the city centre." ^
  -F "price=8500000" -F "city=Thrissur" -F "address=12 MG Road, Thrissur" ^
  -F "propertyType=VILLA" -F "listingType=SALE" ^
  -F "bedrooms=4" -F "bathrooms=3" -F "area=2400" ^
  -F "isPublished=true" -F "isFeatured=false" ^
  -F "images=@villa-front.jpg" -F "images=@villa-hall.jpg"
```

On update (`PUT /properties/:id`) all fields are optional (partial), and you may additionally send `removeImageIds` (repeated field, JSON array string, or single id — all accepted): existing images minus removals plus newly uploaded files must still total ≥ 1, otherwise `400`.

### Inquiries — `/api/inquiries`

| Method & path | Auth | Description |
|---|---|---|
| `POST /inquiries` | optional* | Submit an inquiry for a **published** property → `201 { data: { inquiry: { id, status, createdAt } } }` |
| `GET /inquiries/mine` | 🔒 owner | Paginated inquiries received on your properties (`?page&limit&propertyId?&status?`) |
| `PATCH /inquiries/:id/status` | 🔒 owner | Move an inquiry's status forward (see transitions below) |

\* `optionalAuthenticate`: a valid `accessToken` cookie links the inquiry to that user (`userId`); guests may still inquire with name/email.

Status transitions are forward-only (`src/constants/inquiry.constant.ts`):

```text
PENDING ──► CONTACTED ──► CLOSED
   └─────────────────────► CLOSED        (CLOSED is terminal)
```

Backwards, same-status, or out-of-`CLOSED` transitions → `400`
`"Invalid status transition. Status can only move pending to contacted or closed, and contacted to closed."`

Example:

```bash
curl.exe -X POST http://localhost:5000/api/inquiries ^
  -H "Content-Type: application/json" ^
  -d "{\"propertyId\":\"<property-uuid>\",\"name\":\"Asha Nair\",\"email\":\"asha@example.com\",\"phone\":\"9876543210\",\"message\":\"I am interested in this property. Please share details.\"}"
```

---

## 10. Validation rules

All inputs are validated with Zod (`src/validators/`). The frontend mirrors these rules (see `frontend/README.md` §Validation) — the backend is always the authority. On failure the first Zod issue message is returned as `400 { "error": "…" }`.

### Auth

| Schema | Rules |
|---|---|
| `registerSchema` | `name` trimmed, ≥ 2 chars · `email` valid email · `password` ≥ 8 chars · `phone` optional trimmed string |
| `loginSchema` | `email` valid email · `password` required (≥ 1 char; strength is only enforced at registration) |

### Property (`multipart/form-data` — everything arrives as strings, hence coercion)

| Field | Rule |
|---|---|
| `title` | trimmed string, ≥ 3 chars |
| `description` | trimmed string, ≥ 10 chars |
| `price` | coerced number, **> 0** |
| `city` | trimmed string, ≥ 2 chars |
| `address` | trimmed string, ≥ 5 chars |
| `propertyType` | enum `APARTMENT \| HOUSE \| VILLA \| LAND \| COMMERCIAL` |
| `listingType` | enum `SALE \| RENT` |
| `bedrooms` / `bathrooms` | coerced integer, ≥ 0 |
| `area` | coerced number, > 0 |
| `isFeatured` / `isPublished` | optional form-boolean (`true`/`"true"`/`"on"` → true) |
| `removeImageIds` (update only) | array of strings (repeated field / JSON array / single id) |
| `images` (files) | **create: ≥ 1 required**; update: kept + new ≥ 1; ≤ 6 files, ≤ 5 MB each, real images only (§11) |

`updatePropertySchema` is the create schema made `.partial()`.

### Inquiry

| Field | Rule |
|---|---|
| `propertyId` | UUID string |
| `name` | trimmed, ≥ 2 chars |
| `email` | valid email |
| `phone` | optional (empty string → omitted), ≤ 20 chars |
| `message` | trimmed, 10–2000 chars |
| `status` (PATCH only) | enum `PENDING \| CONTACTED \| CLOSED`, then transition rules (§9) |

### Shared query helpers

Pagination (`page` default 1, `limit` default 6, max 50), empty-string-to-undefined coercion for optional filters, and sort enums are defined once in `src/validators/shared/list-query.schema.ts` and reused by the property/inquiry list endpoints.

---

## 11. Image uploads

- Transport: `multer` with **memory storage**, field name `images`, **max 6 files**, **5 MB per file**, declared mimetype must start with `image/`.
- **Magic-byte verification** (`isImageBuffer` in `src/middlewares/upload.middleware.ts`): the actual file signature must be JPEG, PNG, GIF, WebP, BMP, or AVIF/HEIC. A PDF/DOCX renamed to `.png` (or sent with a spoofed mimetype) is rejected with `400 "Only image files are allowed"`. SVG is intentionally **not** accepted (it is XML and can carry scripts).
- Files are streamed to **Cloudinary** (`uploadImageToCloudinary`, folder `india-dits/properties`); `{ url, publicId, sortOrder }` rows are stored in `property_images`. `sortOrder` follows upload order and the API always returns images ordered by it.
- On property update, removed images are deleted from Cloudinary too; on property delete, all its images are cleaned up. Cleanup is **best-effort** (failures are logged as `[Cloudinary] delete failed: …`, never fail the request).
- A property must always keep **≥ 1 image**: enforced on create, and on update as *kept existing + newly uploaded ≥ 1* (in both controller and service).

---

## 12. Similar properties algorithm

`GET /properties/:id/similar?limit=3` (default limit 3, max 12):

1. Load the source property (`404` if missing).
2. Fetch a **bounded candidate pool of 100** published properties sharing the same `city` (case-insensitive) **or** `propertyType`, ordered featured-first then newest (`findSimilarCandidates`) — the full table is never scanned in memory.
3. Score each candidate (max **110**) in `src/utils/property-similarity.util.ts`:

   | Signal | Points |
   |---|---|
   | Same city | 40 |
   | Same property type | 25 |
   | Same listing type | 15 |
   | Bedrooms exact / off-by-one | 10 / 5 |
   | Price within ±20% / ±50% | 10 / 5 |
   | Area within ±30% | 5 |
   | Featured | 5 |

4. Rank by score ↓, then featured, then newest, then id (deterministic). The source property itself is excluded; unpublished properties never appear.
5. If fewer than `limit` candidates ranked, top up with the newest featured published properties (`findFallbackProperties`).

---

## 13. Security & anti-spam

| Mechanism | Where | Detail |
|---|---|---|
| Password hashing | `AuthService.register` | `bcryptjs`, cost **12**; hash never leaves the API (DTO strips `password`) |
| JWT cookies | `cookie.config.ts` | `httpOnly`, `sameSite: lax`, `Secure` in production; access 15 min, refresh 7 days |
| CORS | `cors.config.ts` | Single origin `http://localhost:3000` with `credentials: true`, methods GET/POST/PUT/PATCH/DELETE/OPTIONS, headers `Content-Type`, `Authorization` |
| Global rate limit | `ratelLimiter.config.ts` | **100 requests / 15 min / IP** on `/api` (Swagger is mounted before it and is not counted) |
| Inquiry rate limit | `rateLimiter.middleware.ts` | **5 submissions / 15 min / IP** → `429` |
| Inquiry de-duplication | `InquiryService.create` | Same `propertyId` + same email (case-insensitive) within **24 h** → `409 "You have already submitted an inquiry for this property recently."` |
| Ownership checks | Property/Inquiry services | Update/delete/status changes on others' resources → `403` |
| Input validation | Zod schemas | Trimming, length/range/enum/UUID checks on every body & query (§10) |
| Upload safety | Multer limits + magic bytes | ≤ 6 files, ≤ 5 MB, signature-verified images only (§11) |
| Env fail-fast | `env.config.ts` | Server throws on startup if any required env var is missing |

Status codes used: `200` OK, `201` created, `400` validation/transition, `401` unauthenticated, `403` forbidden/inactive account, `404` not found, `409` conflict (duplicate email/inquiry), `429` rate limited, `500` server error.

---

## 14. Errors & HTTP status codes

Every error goes through the central `errorHandler` (`src/middlewares/errorHandler.middliware.ts`) and is returned as:

```json
{ "error": "Human-readable message" }
```

`AppError(message, statusCode)` is thrown anywhere in controllers/services; unexpected errors fall back to `500 "Something went wrong. Please try again later."` (the real message is logged server-side as `[Error] …`). In development, `morgan('dev')` logs each request.

---

## 15. Swagger / OpenAPI

- **UI:** `http://localhost:5000/api-docs` (served by `swagger-ui-express`, authorization persisted in the UI)
- **Raw spec:** `http://localhost:5000/api-docs.json` (OpenAPI 3.0.3)

The spec in `src/configs/swagger.config.ts` is assembled from modular parts: `components/securitySchemes.ts` (cookie auth schemes `cookieAuth` / `refreshCookieAuth`), `components/schemas/*.schemas.ts` (shared/auth/property/inquiry), `components/parameters.ts` + `responses.ts` (reusable pieces), and `paths/{auth,property,inquiry}.paths.ts` (one file per resource, with request/response examples). Paths in the spec are relative to the `/api` server base, e.g. `POST /auth/login` means `POST /api/auth/login`.

To try protected endpoints in Swagger: log in via `POST /auth/login` in the UI (or in the frontend app) so the browser holds the cookies, then use **Authorize** / *Try it out* — cookies are sent automatically.

---

## 16. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `Missing required environment variable: …` on start | `.env` missing a key (Step 4) | Copy `.env.example` → `.env` and fill **every** variable |
| `ECONNREFUSED` / PrismaClientInitializationError | PostgreSQL not running, or wrong `DATABASE_URL` | Start PG (Step 2), re-check host/port/password/db name in `.env`; URL-encode special chars in the password |
| `Cannot find module '../generated/prisma/client'` / type errors about the client | Prisma client not generated | Run `npx prisma generate` (Step 5) |
| Tables missing / `relation "users" does not exist` | Migrations not applied | Run `npx prisma migrate deploy` |
| `EADDRINUSE: address already in use :::5000` | Another process on port 5000 | Stop it, or change `PORT` in `.env` (and update the frontend `NEXT_PUBLIC_API_URL` to match) |
| `401 Unauthorized` right after login from the frontend | CORS/cookie mismatch — frontend not on `http://localhost:3000`, or API on a different host/port than `NEXT_PUBLIC_API_URL` | Serve the frontend on `localhost:3000` and align both env files (cookies are `SameSite=Lax` and CORS-allowlisted to that origin) |
| Image upload → `400 "Only image files are allowed"` | Non-image file, spoofed mimetype, or SVG | Upload a real JPEG/PNG/GIF/WebP/BMP/AVIF ≤ 5 MB (§11) |
| Image upload → `400 "At least one image is required"` | No `images` field sent, or update removed all images | Attach ≥ 1 file on create; on update keep/add at least one |
| `400` on property create despite valid-looking data | A coerced field failed (price ≤ 0, bad enum, short title/description…) | Check the `error` message — it is the first Zod issue; compare against §10 |
| Inquiry → `409` | Same email already inquired about this property within 24 h | Wait 24 h or use a different email (§13) |
| Inquiry → `429` | More than 5 submissions / 15 min from your IP | Wait 15 minutes (§13) |
| Patch status → `400` invalid transition | Backwards/same/terminal transition requested | Follow `PENDING → CONTACTED/CLOSED`, `CONTACTED → CLOSED` only (§9) |
| Swagger reachable but `GET /properties` returns `500` | Database/Prisma issue (see above) or server logs | Check terminal output (`[Error] …` lines), then DB connection + `prisma generate` |

---

## 17. Known limitations

- **CORS origin is hardcoded** to `http://localhost:3000` (`src/configs/cors.config.ts`). For any other frontend origin (staging/production domain, different port) you must change this — cookies + credentials will not work otherwise.
- **Refresh tokens are stateless** (no rotation, no revocation/blacklist): logout only clears the browser cookies; a copied refresh token remains valid until its 7-day expiry.
- **No tests and no seed script** — verify behaviour via Swagger UI or the frontend.
- **`location` search** is a case-insensitive substring match; add a trigram/full-text index before scaling far beyond 50k rows (§7).
- **`isFeatured` / `isPublished` are owner-controlled** via the create/update form (no admin moderation workflow), and `role` exists in the schema but there is no admin-only endpoint yet.
- **Cloudinary cleanup is best-effort** — failed destroys are logged, orphaned assets may remain in Cloudinary.
- The committed migration (`20261208110016_init`) must be applied with `prisma migrate deploy` on every new environment; schema changes need a new migration via `prisma migrate dev`.

---

## 18. Environment variables

See [Step 4](#step-4--configure-environment-variables) for setup and secret generation. Quick reference (template: `.env.example`):

```ini
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/real_estate_db?schema=public"
JWT_ACCESS_SECRET="your_access_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
```

All seven secrets/URLs (`PORT`, `DATABASE_URL`, both JWT secrets, all three Cloudinary values) are **required** — the app throws at startup if any is empty. `NODE_ENV` is the only optional one (defaults to `development`).

---

*Next: run the frontend against this API — see [`../frontend/README.md`](../frontend/README.md), or the joint quick-start in [`../README.md`](../README.md).*
