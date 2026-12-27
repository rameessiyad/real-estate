# Homely

A property marketplace: browse and search listings, save them, contact owners, publish your own, and moderate from an admin area.

| Part | Stack |
| --- | --- |
| `frontend/` | Next.js 16 (App Router), React 19, Tailwind 4, TanStack Query |
| `backend/` | Express 4, Prisma 7, PostgreSQL, Cloudinary |

## Requirements

- Node.js 20.19 or newer
- PostgreSQL 14 or newer
- A Cloudinary account (photo storage)
- A Google OAuth client ID of type "Web application"

## Local setup

```bash
cd backend
npm install
cp .env.example .env          # then fill it in
npm run prisma:generate
npm run prisma:deploy         # creates/updates tables
npm run prisma:seed           # optional sample listings, development only
npm run dev                   # http://localhost:5000

cd ../frontend
npm install
cp .env.example .env.local    # then fill it in
npm run dev                   # http://localhost:3000
```

In the Google Cloud console add `http://localhost:3000` (and later your live address) to the client's **Authorised JavaScript origins**.

To make an account an administrator, sign up on the site, then:

```bash
cd backend && npm run admin:promote -- you@example.com
```

## Environment variables

Every variable is described in [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example). Never commit real values.

`NEXT_PUBLIC_*` values are fixed into the frontend when it is **built**, so rebuild after changing them.

## Deploying

### Domains

Sign-in uses cookies, so put the site and the API on the same parent domain, for example `www.example.com` and `api.example.com`, and keep `COOKIE_SAMESITE="lax"`.

With unrelated domains (such as two free hosting subdomains) you would need `COOKIE_SAMESITE="none"`, and browsers that block third-party cookies (Safari, among others) **will not stay signed in**.

### 1. Database

Create a PostgreSQL database. Use a connection string with TLS (`?sslmode=require`). Back it up before every migration.

### 2. Backend

Production variables:

- `NODE_ENV=production`
- `DATABASE_URL`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`: two different random values of 32+ characters (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `FRONTEND_URL`: the exact site origin, e.g. `https://www.example.com`
- `TRUST_PROXY=1` behind one reverse proxy (most hosts). Too low and all visitors share one rate limit.
- `GOOGLE_CLIENT_ID`, `CLOUDINARY_*`
- `INTERNAL_API_KEY`: random, 16+ characters, same as the frontend

On a Node host (root directory `backend`):

| Step | Command |
| --- | --- |
| Build | `npm ci && npm run build` |
| Release (before start) | `npm run prisma:deploy` |
| Start | `npm start` |
| Health check | `GET /health/ready` (`/health` only shows the process is up) |

Or with the container image:

```bash
docker build -t homely-api backend
docker run --env-file backend/.env.production homely-api npm run prisma:deploy
docker run --env-file backend/.env.production -p 5000:5000 homely-api
```

### 3. Frontend

On Vercel, set the project root to `frontend`; no other configuration is needed. Anywhere else: `npm ci && npm run build && npm start`.

Variables: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL` (ending in `/api`), `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `INTERNAL_API_KEY`.

### 4. After the first deploy

1. Check `https://api.example.com/health/ready`.
2. Sign up, sign in with Google, publish a listing with photos.
3. Promote your administrator account.
4. Submit `https://www.example.com/sitemap.xml` in Google Search Console.

Do not run `prisma:seed` against production: the sample listings are fictional and use third-party stock photos.

Never run `prisma migrate reset` or `prisma migrate dev` against a production database.

## Logs and monitoring

The API logs each request and every unexpected error to stdout/stderr; point your host's log drain or error tracker at those. Unexpected errors are handled in `backend/src/middleware/error.middleware.ts` and `frontend/app/error.tsx`, which is where an SDK such as Sentry would hook in. Monitor `/health/ready`.

## Checks

```bash
cd backend  && npm run lint && npm run build
cd frontend && npm run lint && npm run build
```

### Tests

`npm run test:api` is an end-to-end API test. It writes to the database and uploads (then removes) tiny images in Cloudinary, so it only accepts a **local, disposable** database.

```bash
cd backend
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/homely_test
npm run prisma:deploy && npm run build
PORT=5099 NODE_ENV=test RATE_LIMIT_MAX=5000 node dist/server.js &
TEST_DATABASE_URL=$DATABASE_URL npm run test:api
```
