# DIFC Dubai Shares — Investment Platform

## Overview
A full-stack Arabic RTL investment platform simulating the DIFC (Dubai International Financial Centre) environment. Built with React + Vite (frontend) and Express + PostgreSQL (backend).

## Architecture

### Artifacts
- **dubai-shares** (port 24489): React + Vite frontend — main investment platform
- **api-server** (port 8080): Express + PostgreSQL backend — all data APIs

### Tech Stack
- Frontend: React 19, TypeScript, Vite, Tailwind CSS v4, react-router-dom v7, Recharts
- Backend: Express 5, TypeScript, pg (PostgreSQL client), pino logger
- Database: PostgreSQL (Replit managed)
- Fonts: Cairo (Google Fonts) — Arabic RTL

## Database Tables
- `investors` — investor accounts (username, password, capital, daily_profit, fee_paid, etc.)
- `site_settings` — key/value admin settings (globalFeeAmount, telegramLink, etc.)
- `packages` — investment packages
- `offers` — market offers/announcements
- `notifications` — system notifications including withdrawal requests

## Default Credentials
- **Investor login**: `investor1` / `pass123`
- **Admin login**: `admin` / `admin123`

## Key Features
1. **Real bank/wallet logos** via clearbit API (with initials fallback)
2. **Official withdrawal steps** per institution (11 banks + 4 wallets)
3. **Fee rejection screen** shows `settings.globalFeeAmount` from DB when `feePaid = false`
4. **Gulf markets** — 8 markets: UAE (DFM/ADX), Saudi (TASI), Kuwait (KSE), Qatar (QSE), Oman (MSM), Bahrain (BAH), Egypt (EGX30), Jordan (ASE)
5. **Live price simulation** — prices update every second with realistic variance
6. **Google translation prevention** — `translate="no"` on `<html>`, `notranslate` meta tag
7. **Real PostgreSQL database** — all data persisted via API
8. **Currency converter** — USD, SAR, AED, KWD, QAR with live rates

## API Routes
- `GET/POST/PATCH/DELETE /api/investors` — investor management
- `POST /api/investors/login` — investor authentication
- `GET/PATCH /api/settings` — site settings
- `GET /api/rates` — exchange rates
- `GET/POST/PATCH/DELETE /api/packages` — investment packages
- `GET/POST/PATCH/DELETE /api/offers` — offers/announcements
- `GET/POST/PATCH/DELETE /api/notifications` — notifications
- `POST /api/withdraw` — withdrawal request submission

## File Structure
```
artifacts/
  dubai-shares/src/
    pages/
      HomePage.tsx        — Main landing with live market data
      MarketsPage.tsx     — 8 Gulf markets with live stock tables
      InvestorPage.tsx    — Investor dashboard + withdrawal flow
      AdminPage.tsx       — Admin panel
      OffersPage.tsx
      PackagesPage.tsx
      SubscribePage.tsx
      ContactPage.tsx
    components/
      Header.tsx
      Footer.tsx
      FloatingChat.tsx
      StockTicker.tsx
    context/
      SettingsContext.tsx  — Global settings + currency conversion
  api-server/src/
    routes/
      investors.ts
      settings.ts
      packages.ts
      offers.ts
      notifications.ts
      withdraw.ts
    lib/
      pgPool.ts           — PostgreSQL connection pool
```
