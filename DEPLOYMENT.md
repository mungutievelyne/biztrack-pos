# BizTrack POS — Deployment Guide

This document describes how to configure and deploy BizTrack POS.

## Application Components

- Frontend: React, TypeScript, and Vite.
- Backend: NestJS.
- Database: PostgreSQL.
- ORM: Prisma.

## Environment Variables

The backend requires:

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL connection string used by Prisma |

Create `api/.env` locally using `api/.env.example`.

Do not commit secrets or expose database credentials in frontend code.

## Database Setup

1. Create a PostgreSQL database.
2. Obtain its connection string.
3. Configure `DATABASE_URL` in the backend environment.
4. Install backend dependencies.
5. Generate Prisma Client.
6. Apply the committed migrations.

Commands:

```bash
cd api
npm install
npx prisma generate
npx prisma migrate deploy
```

## Backend Deployment

The backend can be deployed to a Node.js-compatible hosting provider.

Build:

```bash
cd api
npm install
npm run build
```

Start:

```bash
npm run start:prod
```

Configure `DATABASE_URL` in the hosting provider's environment settings.

Ensure the deployed service listens on the port supplied by the hosting platform. Configure the platform's health checks and HTTPS settings as appropriate.

## Frontend Deployment

Build the frontend:

```bash
cd client
npm install
npm run build
```

The generated production assets are in `client/dist`.

The current Vite proxy is a development proxy targeting `http://localhost:3000`. It is not a production API proxy.

For production, configure the frontend API requests to use the deployed backend URL and configure the backend to accept requests from the deployed frontend origin.

## Deployment Status

The application was verified locally using production builds and functional tests.

Live deployment information must be added after deployment:

- Frontend URL: To be added.
- Backend URL: To be added.
- Database provider: PostgreSQL / Neon.
- Repository: https://github.com/mungutievelyne/biztrack-pos

Do not describe the application as publicly deployed until the live URLs have been tested.

## Production Readiness Notes

Before production use:

- Implement authentication and authorization.
- Replace test cashier references with authenticated user identities.
- Configure CORS for the actual frontend origin.
- Use secure environment variables.
- Enable HTTPS.
- Add monitoring and error reporting.
- Review database backups and access permissions.
