# Aaranya Atelier — Admin Panel

Standalone React + TypeScript + Tailwind CSS administration dashboard for the Aaranya Atelier Luxury Furniture E-Commerce platform.

## Independence

This directory (`admin-panel/`) has its own `package.json`, `vite.config.ts`, `tsconfig.json`, and `dist/` build output. It does not share dependencies or runtime bundles with the Customer/User Panel.

## Setup

```bash
cd admin-panel
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:3001`.

## Shared Backend Integration

Configure `VITE_API_BASE_URL` in `.env` to point at the shared Node.js + TypeScript backend once deployed. Do not place secret keys (`RAZORPAY_KEY_SECRET`, database credentials, JWT secrets) in `VITE_*` variables.

When `VITE_API_BASE_URL` is empty, the panel uses an interactive local preview store persisted in browser `localStorage`.

## Build & Type Check

```bash
npm run lint
npm run build
```
