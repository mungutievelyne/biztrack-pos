# BizTrack POS API

NestJS backend for the BizTrack POS application.

See the [root README](../README.md) for the complete project overview, architecture, API endpoint list, and local setup instructions.

See [DEPLOYMENT.md](../DEPLOYMENT.md) for deployment configuration.

## Local Development

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

Configure `DATABASE_URL` in `.env` before starting the application.

## Build and Tests

```bash
npm run build
npm test
npm run test:e2e
```
