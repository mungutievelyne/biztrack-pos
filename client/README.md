# BizTrack POS Frontend

React, TypeScript, and Vite frontend for the BizTrack POS application.

See the [root README](../README.md) for the complete project documentation and setup instructions.

## Local Development

```bash
npm install
npm run dev
```

The frontend development server normally runs at `http://localhost:5173`.

The Vite development proxy forwards `/api` requests to the local NestJS backend at `http://localhost:3000`.

## Production Build

```bash
npm run build
```

The production assets are generated in `dist/`.
