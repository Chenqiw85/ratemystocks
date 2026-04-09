# Chinese A-Share Stock Rating Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a bilingual React + Node.js website where public visitors browse mainland A-share stocks and logged-in users submit one `0.0` to `5.0` rating plus a short comment per stock.

**Architecture:** Use an `npm` workspace monorepo with `apps/web`, `apps/api`, and `packages/contracts`. The Fastify API owns authentication, imported stock data, validation, and aggregate rating logic on top of PostgreSQL; the Vite React frontend renders the public browsing, bilingual UI, and authenticated review flow using shared API contracts.

**Tech Stack:** TypeScript, npm workspaces, Vite, React, React Router, TanStack Query, React Hook Form, i18next, Fastify, Zod, Prisma, PostgreSQL, Vitest, React Testing Library, Playwright, Docker Compose

---

## Planned File Structure

### Root

- `package.json` - workspace scripts for install, build, test, and local development
- `.gitignore` - ignore Node, env, coverage, and future `.worktrees/`
- `tsconfig.base.json` - shared TypeScript settings
- `compose.yml` - local PostgreSQL service for development
- `docs/superpowers/specs/2026-04-09-chinese-a-share-stock-rating-design.md` - approved design
- `docs/superpowers/plans/2026-04-09-chinese-a-share-stock-rating-website.md` - this implementation plan

### Shared Contracts

- `packages/contracts/package.json` - shared package manifest
- `packages/contracts/tsconfig.json` - shared package TypeScript config
- `packages/contracts/src/index.ts` - shared exports
- `packages/contracts/src/auth.ts` - auth request and response schemas
- `packages/contracts/src/stocks.ts` - stock summary, detail, and search schemas
- `packages/contracts/src/reviews.ts` - review request and response schemas

### Backend

- `apps/api/package.json` - API scripts and dependencies
- `apps/api/tsconfig.json` - API TypeScript config
- `apps/api/vitest.config.ts` - API test runner config
- `apps/api/.env.example` - required backend env vars
- `apps/api/prisma/schema.prisma` - PostgreSQL schema for users, stocks, and reviews
- `apps/api/prisma/seed.ts` - seed demo data for local dev and e2e
- `apps/api/data/a-shares.fixture.csv` - small mainland-only import fixture for local development
- `apps/api/scripts/import-a-shares.ts` - CSV import entry point
- `apps/api/src/server.ts` - Fastify boot file
- `apps/api/src/app.ts` - Fastify app factory
- `apps/api/src/lib/env.ts` - zod-based env parsing
- `apps/api/src/lib/prisma.ts` - Prisma client singleton
- `apps/api/src/lib/password.ts` - password hashing helpers
- `apps/api/src/lib/session.ts` - cookie/JWT helpers
- `apps/api/src/lib/repositories.ts` - repository interfaces
- `apps/api/src/lib/memory-repositories.ts` - in-memory repos for fast tests
- `apps/api/src/lib/prisma-repositories.ts` - Prisma-backed repo implementation
- `apps/api/src/modules/auth/auth.routes.ts` - signup, login, logout, me
- `apps/api/src/modules/auth/auth.service.ts` - auth logic
- `apps/api/src/modules/auth/auth.routes.test.ts` - auth route tests
- `apps/api/src/modules/stocks/stock-import.ts` - CSV normalization and parsing
- `apps/api/src/modules/stocks/stock-import.test.ts` - import tests
- `apps/api/src/modules/stocks/stock.routes.ts` - public stock endpoints
- `apps/api/src/modules/stocks/stock.service.ts` - stock search/detail logic
- `apps/api/src/modules/stocks/stock.routes.test.ts` - stock route tests
- `apps/api/src/modules/reviews/review.routes.ts` - review create/update routes
- `apps/api/src/modules/reviews/review.service.ts` - score validation and aggregate updates
- `apps/api/src/modules/reviews/review.routes.test.ts` - review route tests
- `apps/api/src/modules/users/user.routes.ts` - authenticated user profile reviews
- `apps/api/src/modules/users/user.routes.test.ts` - user profile route tests

### Frontend

- `apps/web/package.json` - web scripts and dependencies
- `apps/web/tsconfig.json` - web TypeScript config
- `apps/web/vite.config.ts` - Vite and Vitest config
- `apps/web/index.html` - Vite HTML entry
- `apps/web/src/main.tsx` - React entry point
- `apps/web/src/app/App.tsx` - root app shell
- `apps/web/src/app/router.tsx` - route definitions
- `apps/web/src/app/providers.tsx` - query, auth, and i18n providers
- `apps/web/src/app/i18n.ts` - i18next setup
- `apps/web/src/app/App.test.tsx` - root app smoke test
- `apps/web/src/test/test-utils.tsx` - shared test wrapper
- `apps/web/src/lib/api.ts` - fetch client and typed API helpers
- `apps/web/src/lib/session.ts` - current user query and auth helpers
- `apps/web/src/locales/en.ts` - English UI copy
- `apps/web/src/locales/zh-CN.ts` - Chinese UI copy
- `apps/web/src/components/AppShell.tsx` - layout and navigation
- `apps/web/src/components/LanguageToggle.tsx` - language switcher
- `apps/web/src/components/StockSearchForm.tsx` - shared search UI
- `apps/web/src/components/RatingSummary.tsx` - average score and distribution
- `apps/web/src/features/home/HomePage.tsx` - public landing page
- `apps/web/src/features/stocks/StockSearchPage.tsx` - results page
- `apps/web/src/features/stocks/StockDetailPage.tsx` - stock detail page
- `apps/web/src/features/auth/LoginPage.tsx` - login page
- `apps/web/src/features/auth/SignupPage.tsx` - signup page
- `apps/web/src/features/profile/ProfilePage.tsx` - user review history
- `apps/web/src/features/reviews/ReviewForm.tsx` - create/update review form
- `apps/web/src/features/home/HomePage.test.tsx` - homepage tests
- `apps/web/src/features/stocks/StockPages.test.tsx` - public stock page tests
- `apps/web/src/features/auth/AuthFlow.test.tsx` - login/signup tests
- `apps/web/src/features/reviews/ReviewFlow.test.tsx` - review submission tests
- `apps/web/src/features/profile/ProfilePage.test.tsx` - profile tests
- `apps/web/src/styles/app.css` - global styling
- `apps/web/playwright.config.ts` - Playwright config
- `apps/web/e2e/rating-flow.spec.ts` - critical-path browser test

## Task 1: Workspace Bootstrap and Smoke Tests

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `tsconfig.base.json`
- Create: `compose.yml`
- Create: `packages/contracts/package.json`
- Create: `packages/contracts/tsconfig.json`
- Create: `packages/contracts/src/index.ts`
- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/vitest.config.ts`
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/server.ts`
- Test: `apps/api/src/app.test.ts`
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/app/App.tsx`
- Test: `apps/web/src/app/App.test.tsx`

- [ ] **Step 1: Create workspace manifests and config bootstrap**

```json
// package.json
{
  "name": "ratemystocks",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "build": "npm run build --workspaces --if-present",
    "test": "npm run test --workspaces --if-present",
    "dev:api": "npm run dev --workspace @ratemystocks/api",
    "dev:web": "npm run dev --workspace @ratemystocks/web",
    "db:up": "docker compose up -d postgres",
    "db:down": "docker compose down"
  }
}
```

```gitignore
# .gitignore
node_modules/
dist/
coverage/
.env
.env.local
.DS_Store
.worktrees/
playwright-report/
test-results/
apps/api/generated/
```

```json
// tsconfig.base.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "baseUrl": "."
  }
}
```

```yaml
# compose.yml
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ratemystocks
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  postgres-data:
```

```json
// packages/contracts/package.json
{
  "name": "@ratemystocks/contracts",
  "private": true,
  "type": "module",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc -p tsconfig.json"
  }
}
```

```json
// apps/api/package.json
{
  "name": "@ratemystocks/api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json",
    "test": "vitest run"
  },
  "dependencies": {
    "fastify": "^5.0.0"
  },
  "devDependencies": {
    "tsx": "^4.19.2",
    "typescript": "^5.6.3",
    "vitest": "^2.1.4"
  }
}
```

```json
// apps/web/package.json
{
  "name": "@ratemystocks/web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.10",
    "vitest": "^2.1.4"
  }
}
```

- [ ] **Step 2: Install workspace dependencies**

Run: `npm install`

Expected: `package-lock.json` is created and workspace dependencies install successfully.

- [ ] **Step 3: Write the failing smoke tests**

```ts
// apps/api/src/app.test.ts
import { describe, expect, it } from "vitest";
import { buildApp } from "./app";

describe("buildApp", () => {
  it("responds on /health", async () => {
    const app = buildApp();
    const response = await app.inject({
      method: "GET",
      url: "/health"
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });
});
```

```tsx
// apps/web/src/app/App.test.tsx
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the bilingual product heading", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /Rate My Stocks/i })).toBeInTheDocument();
    expect(screen.getByText("为中国 A 股评分")).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run tests to verify they fail**

Run: `npm run test --workspace @ratemystocks/api -- src/app.test.ts && npm run test --workspace @ratemystocks/web -- src/app/App.test.tsx`

Expected: FAIL because `apps/api/src/app.ts` and `apps/web/src/app/App.tsx` do not exist yet.

- [ ] **Step 5: Write the minimal implementations**

```ts
// apps/api/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "types": [
      "node"
    ]
  },
  "include": [
    "src/**/*.ts"
  ]
}
```

```ts
// apps/api/vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node"
  }
});
```

```ts
// apps/api/src/app.ts
import Fastify from "fastify";

export const buildApp = () => {
  const app = Fastify();

  app.get("/health", async () => ({ status: "ok" }));

  return app;
};
```

```ts
// apps/api/src/server.ts
import { buildApp } from "./app";

const app = buildApp();

app.listen({ host: "0.0.0.0", port: 3000 }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
```

```json
// packages/contracts/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "declaration": true,
    "outDir": "dist"
  },
  "include": [
    "src/**/*.ts"
  ]
}
```

```ts
// packages/contracts/src/index.ts
export type LanguageCode = "en" | "zh-CN";
```

```json
// apps/web/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "types": [
      "vite/client",
      "vitest/globals"
    ]
  },
  "include": [
    "src/**/*.ts",
    "src/**/*.tsx",
    "vite.config.ts"
  ]
}
```

```ts
// apps/web/vite.config.ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom"
  }
});
```

```html
<!-- apps/web/index.html -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Rate My Stocks</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```tsx
// apps/web/src/app/App.tsx
export const App = () => {
  return (
    <main>
      <h1>Rate My Stocks</h1>
      <p>为中国 A 股评分</p>
    </main>
  );
};
```

```tsx
// apps/web/src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm run test --workspace @ratemystocks/api -- src/app.test.ts && npm run test --workspace @ratemystocks/web -- src/app/App.test.tsx`

Expected: PASS for both smoke tests.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json .gitignore tsconfig.base.json compose.yml \
  packages/contracts/package.json packages/contracts/tsconfig.json packages/contracts/src/index.ts \
  apps/api/package.json apps/api/tsconfig.json apps/api/vitest.config.ts apps/api/src/app.ts apps/api/src/app.test.ts apps/api/src/server.ts \
  apps/web/package.json apps/web/tsconfig.json apps/web/vite.config.ts apps/web/index.html apps/web/src/main.tsx apps/web/src/app/App.tsx apps/web/src/app/App.test.tsx
git commit -m "chore: scaffold workspace and smoke tests"
```

## Task 2: Contracts, Database Schema, and Stock Import Foundation

**Files:**
- Modify: `packages/contracts/src/index.ts`
- Create: `packages/contracts/src/stocks.ts`
- Create: `apps/api/.env.example`
- Create: `apps/api/prisma/schema.prisma`
- Create: `apps/api/src/lib/env.ts`
- Create: `apps/api/src/lib/prisma.ts`
- Create: `apps/api/src/lib/repositories.ts`
- Create: `apps/api/src/lib/memory-repositories.ts`
- Create: `apps/api/data/a-shares.fixture.csv`
- Create: `apps/api/scripts/import-a-shares.ts`
- Create: `apps/api/src/modules/stocks/stock-import.ts`
- Test: `apps/api/src/modules/stocks/stock-import.test.ts`
- Modify: `apps/api/package.json`

- [ ] **Step 1: Write the failing stock-import test**

```ts
// apps/api/src/modules/stocks/stock-import.test.ts
import { describe, expect, it } from "vitest";
import { normalizeStockCsvRow } from "./stock-import";

describe("normalizeStockCsvRow", () => {
  it("normalizes mainland stock rows", () => {
    expect(
      normalizeStockCsvRow({
        ticker: " 600519 ",
        exchange: "SSE",
        nameZh: " 贵州茅台 ",
        nameEn: " Kweichow Moutai "
      })
    ).toEqual({
      ticker: "600519",
      exchange: "SSE",
      nameZh: "贵州茅台",
      nameEn: "Kweichow Moutai"
    });
  });

  it("rejects non-mainland exchanges", () => {
    expect(() =>
      normalizeStockCsvRow({
        ticker: "00700",
        exchange: "HKEX",
        nameZh: "腾讯控股",
        nameEn: "Tencent"
      })
    ).toThrow(/SSE or SZSE/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/stocks/stock-import.test.ts`

Expected: FAIL because `src/modules/stocks/stock-import.ts` does not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```json
// apps/api/package.json
{
  "name": "@ratemystocks/api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json",
    "test": "vitest run",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "import:stocks": "tsx scripts/import-a-shares.ts"
  },
  "dependencies": {
    "@prisma/client": "^6.0.0",
    "csv-parse": "^5.5.6",
    "dotenv": "^16.4.5",
    "fastify": "^5.0.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^22.8.7",
    "prisma": "^6.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.6.3",
    "vitest": "^2.1.4"
  }
}
```

```ts
// packages/contracts/src/stocks.ts
import { z } from "zod";

export const exchangeSchema = z.enum(["SSE", "SZSE"]);

export const stockSummarySchema = z.object({
  id: z.string(),
  ticker: z.string().regex(/^\d{6}$/),
  exchange: exchangeSchema,
  nameZh: z.string().min(1),
  nameEn: z.string().optional(),
  averageScore: z.number().min(0).max(5),
  ratingCount: z.number().int().nonnegative()
});

export const reviewPreviewSchema = z.object({
  id: z.string(),
  score: z.number().min(0).max(5),
  comment: z.string().max(280),
  authorName: z.string(),
  createdAt: z.string()
});

export const stockDetailSchema = stockSummarySchema.extend({
  distribution: z.object({
    "1": z.number().int().nonnegative(),
    "2": z.number().int().nonnegative(),
    "3": z.number().int().nonnegative(),
    "4": z.number().int().nonnegative(),
    "5": z.number().int().nonnegative()
  }),
  recentReviews: z.array(reviewPreviewSchema)
});

export const stockSearchQuerySchema = z.object({
  q: z.string().trim().min(1).max(40)
});

export type StockSummary = z.infer<typeof stockSummarySchema>;
export type StockDetail = z.infer<typeof stockDetailSchema>;
```

```ts
// packages/contracts/src/index.ts
export type LanguageCode = "en" | "zh-CN";
export * from "./stocks";
```

```env
# apps/api/.env.example
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ratemystocks"
JWT_SECRET="change-me"
CLIENT_ORIGIN="http://localhost:5173"
PORT="3000"
```

```prisma
// apps/api/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Exchange {
  SSE
  SZSE
}

model User {
  id                String   @id @default(cuid())
  email             String   @unique
  displayName       String
  passwordHash      String
  preferredLanguage String   @default("zh-CN")
  reviews           Review[]
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

model Stock {
  id           String    @id @default(cuid())
  ticker       String    @unique
  exchange     Exchange
  nameZh       String
  nameEn       String?
  averageScore Decimal   @default(0) @db.Decimal(3, 1)
  ratingCount  Int       @default(0)
  isActive     Boolean   @default(true)
  reviews      Review[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}

model Review {
  id        String   @id @default(cuid())
  score     Decimal  @db.Decimal(3, 1)
  comment   String   @db.VarChar(280)
  userId    String
  stockId   String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  stock     Stock    @relation(fields: [stockId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([userId, stockId])
}
```

```ts
// apps/api/src/lib/env.ts
import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1).default("postgresql://postgres:postgres@localhost:5432/ratemystocks"),
  JWT_SECRET: z.string().min(8).default("development-secret"),
  CLIENT_ORIGIN: z.string().url().default("http://localhost:5173"),
  PORT: z.coerce.number().int().positive().default(3000)
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN,
  PORT: process.env.PORT
});
```

```ts
// apps/api/src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
```

```ts
// apps/api/src/lib/repositories.ts
export type UserRecord = {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  preferredLanguage: "en" | "zh-CN";
};

export type StockRecord = {
  id: string;
  ticker: string;
  exchange: "SSE" | "SZSE";
  nameZh: string;
  nameEn?: string;
  averageScore: number;
  ratingCount: number;
};

export type ReviewRecord = {
  id: string;
  stockId: string;
  userId: string;
  score: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type AppRepositories = {
  users: {
    findByEmail(email: string): Promise<UserRecord | null>;
    findById(id: string): Promise<UserRecord | null>;
    create(input: Omit<UserRecord, "id">): Promise<UserRecord>;
  };
  stocks: {
    upsertMany(rows: Array<Omit<StockRecord, "id" | "averageScore" | "ratingCount">>): Promise<void>;
    search(query: string): Promise<StockRecord[]>;
    findByTicker(ticker: string): Promise<StockRecord | null>;
  };
  reviews: {
    listByStock(stockId: string): Promise<ReviewRecord[]>;
  };
};
```

```ts
// apps/api/src/lib/memory-repositories.ts
import { randomUUID } from "node:crypto";
import type { AppRepositories, ReviewRecord, StockRecord, UserRecord } from "./repositories";

export const createMemoryRepositories = (): AppRepositories => {
  const users: UserRecord[] = [];
  const stocks: StockRecord[] = [];
  const reviews: ReviewRecord[] = [];

  return {
    users: {
      async findByEmail(email) {
        return users.find((user) => user.email === email) ?? null;
      },
      async findById(id) {
        return users.find((user) => user.id === id) ?? null;
      },
      async create(input) {
        const user = { id: randomUUID(), ...input };
        users.push(user);
        return user;
      }
    },
    stocks: {
      async upsertMany(rows) {
        for (const row of rows) {
          const existing = stocks.find((stock) => stock.ticker === row.ticker);
          if (existing) {
            existing.exchange = row.exchange;
            existing.nameZh = row.nameZh;
            existing.nameEn = row.nameEn;
            continue;
          }

          stocks.push({
            id: randomUUID(),
            averageScore: 0,
            ratingCount: 0,
            ...row
          });
        }
      },
      async search(query) {
        const lowered = query.toLowerCase();
        return stocks.filter((stock) =>
          stock.ticker.includes(query) ||
          stock.nameZh.includes(query) ||
          stock.nameEn?.toLowerCase().includes(lowered)
        );
      },
      async findByTicker(ticker) {
        return stocks.find((stock) => stock.ticker === ticker) ?? null;
      }
    },
    reviews: {
      async listByStock(stockId) {
        return reviews.filter((review) => review.stockId === stockId);
      }
    }
  };
};
```

```csv
# apps/api/data/a-shares.fixture.csv
ticker,exchange,nameZh,nameEn
600519,SSE,贵州茅台,Kweichow Moutai
000858,SZSE,五粮液,Wuliangye Yibin
601318,SSE,中国平安,Ping An Insurance
300750,SZSE,宁德时代,CATL
600036,SSE,招商银行,China Merchants Bank
```

```ts
// apps/api/src/modules/stocks/stock-import.ts
import { parse } from "csv-parse/sync";
import { exchangeSchema } from "@ratemystocks/contracts";

type StockCsvRow = {
  ticker: string;
  exchange: string;
  nameZh: string;
  nameEn?: string;
};

export const normalizeStockCsvRow = (row: StockCsvRow) => {
  const exchange = exchangeSchema.parse(row.exchange.trim().toUpperCase());
  const ticker = row.ticker.trim();

  if (!/^\d{6}$/.test(ticker)) {
    throw new Error("Ticker must be a 6-digit mainland stock code");
  }

  return {
    ticker,
    exchange,
    nameZh: row.nameZh.trim(),
    nameEn: row.nameEn?.trim() || undefined
  };
};

export const parseStockCsv = (content: string) => {
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true
  }).map(normalizeStockCsvRow);
};
```

```ts
// apps/api/scripts/import-a-shares.ts
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { prisma } from "../src/lib/prisma";
import { parseStockCsv } from "../src/modules/stocks/stock-import";

const filePath = process.argv[2] ?? resolve(process.cwd(), "data/a-shares.fixture.csv");

const run = async () => {
  const content = await readFile(filePath, "utf8");
  const stocks = parseStockCsv(content);

  for (const stock of stocks) {
    await prisma.stock.upsert({
      where: { ticker: stock.ticker },
      update: {
        exchange: stock.exchange,
        nameZh: stock.nameZh,
        nameEn: stock.nameEn
      },
      create: stock
    });
  }
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 4: Create the local backend env file**

Run: `cp apps/api/.env.example apps/api/.env`

Expected: `apps/api/.env` exists so Prisma CLI commands and local API runs use the same defaults.

- [ ] **Step 5: Install the new dependencies**

Run: `npm install`

Expected: `@prisma/client`, `prisma`, `csv-parse`, `dotenv`, `zod`, and `@types/node` are added to `package-lock.json`.

- [ ] **Step 6: Run test and schema checks to verify they pass**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/stocks/stock-import.test.ts && npm run prisma:generate --workspace @ratemystocks/api`

Expected: PASS for the import test and successful Prisma Client generation.

- [ ] **Step 7: Commit**

```bash
git add package-lock.json packages/contracts/src/index.ts packages/contracts/src/stocks.ts \
  apps/api/package.json apps/api/.env.example apps/api/prisma/schema.prisma apps/api/src/lib/env.ts apps/api/src/lib/prisma.ts \
  apps/api/src/lib/repositories.ts apps/api/src/lib/memory-repositories.ts apps/api/data/a-shares.fixture.csv \
  apps/api/scripts/import-a-shares.ts apps/api/src/modules/stocks/stock-import.ts apps/api/src/modules/stocks/stock-import.test.ts
git commit -m "feat: add stock schema and import foundation"
```

## Task 3: Authentication API and Session Handling

**Files:**
- Create: `packages/contracts/src/auth.ts`
- Modify: `packages/contracts/src/index.ts`
- Create: `apps/api/src/lib/password.ts`
- Create: `apps/api/src/lib/session.ts`
- Create: `apps/api/src/lib/prisma-repositories.ts`
- Create: `apps/api/src/modules/auth/auth.service.ts`
- Create: `apps/api/src/modules/auth/auth.routes.ts`
- Test: `apps/api/src/modules/auth/auth.routes.test.ts`
- Modify: `apps/api/src/app.ts`
- Modify: `apps/api/src/server.ts`
- Modify: `apps/api/package.json`

- [ ] **Step 1: Write the failing auth route test**

```ts
// apps/api/src/modules/auth/auth.routes.test.ts
import { describe, expect, it } from "vitest";
import { buildApp } from "../../app";
import { createMemoryRepositories } from "../../lib/memory-repositories";

describe("auth routes", () => {
  it("signs up and returns the current user", async () => {
    const app = buildApp({ repositories: createMemoryRepositories() });

    const signup = await app.inject({
      method: "POST",
      url: "/api/auth/signup",
      payload: {
        email: "li@example.com",
        displayName: "Li Lei",
        password: "StrongPass123",
        preferredLanguage: "zh-CN"
      }
    });

    expect(signup.statusCode).toBe(201);

    const sessionCookie = signup.cookies.find((cookie) => cookie.name === "rms_session");

    expect(sessionCookie?.value).toBeTruthy();

    const me = await app.inject({
      method: "GET",
      url: "/api/auth/me",
      cookies: {
        rms_session: sessionCookie!.value
      }
    });

    expect(me.statusCode).toBe(200);
    expect(me.json()).toMatchObject({
      email: "li@example.com",
      displayName: "Li Lei",
      preferredLanguage: "zh-CN"
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/auth/auth.routes.test.ts`

Expected: FAIL because auth services, routes, cookies, and session handling do not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```json
// apps/api/package.json
{
  "name": "@ratemystocks/api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json",
    "test": "vitest run",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "import:stocks": "tsx scripts/import-a-shares.ts"
  },
  "dependencies": {
    "@fastify/cookie": "^10.0.1",
    "@fastify/cors": "^10.0.1",
    "@fastify/jwt": "^9.0.1",
    "@prisma/client": "^6.0.0",
    "bcryptjs": "^2.4.3",
    "csv-parse": "^5.5.6",
    "dotenv": "^16.4.5",
    "fastify": "^5.0.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^22.8.7",
    "prisma": "^6.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.6.3",
    "vitest": "^2.1.4"
  }
}
```

```ts
// packages/contracts/src/auth.ts
import { z } from "zod";

export const signupInputSchema = z.object({
  email: z.string().email(),
  displayName: z.string().trim().min(2).max(40),
  password: z.string().min(8).max(100),
  preferredLanguage: z.enum(["en", "zh-CN"]).default("zh-CN")
});

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100)
});

export const sessionUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  preferredLanguage: z.enum(["en", "zh-CN"])
});

export type SessionUser = z.infer<typeof sessionUserSchema>;
```

```ts
// packages/contracts/src/index.ts
export type LanguageCode = "en" | "zh-CN";
export * from "./auth";
export * from "./stocks";
```

```ts
// apps/api/src/lib/password.ts
import bcrypt from "bcryptjs";

export const hashPassword = (password: string) => bcrypt.hash(password, 10);
export const verifyPassword = (password: string, passwordHash: string) => bcrypt.compare(password, passwordHash);
```

```ts
// apps/api/src/lib/session.ts
import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import type { FastifyInstance } from "fastify";
import { env } from "./env";

export const registerSession = async (app: FastifyInstance) => {
  await app.register(cookie);
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: {
      cookieName: "rms_session",
      signed: false
    }
  });
};

export const issueSession = (app: FastifyInstance, userId: string) => {
  return app.jwt.sign({ sub: userId });
};
```

```ts
// apps/api/src/lib/prisma-repositories.ts
import type { PrismaClient } from "@prisma/client";
import type { AppRepositories } from "./repositories";

export const createPrismaRepositories = (db: PrismaClient): AppRepositories => ({
  users: {
    async findByEmail(email) {
      return db.user.findUnique({ where: { email } });
    },
    async findById(id) {
      return db.user.findUnique({ where: { id } });
    },
    async create(input) {
      return db.user.create({ data: input });
    }
  },
  stocks: {
    async upsertMany(rows) {
      for (const row of rows) {
        await db.stock.upsert({
          where: { ticker: row.ticker },
          update: row,
          create: row
        });
      }
    },
    async search(query) {
      return db.stock.findMany({
        where: {
          OR: [
            { ticker: { contains: query } },
            { nameZh: { contains: query } },
            { nameEn: { contains: query, mode: "insensitive" } }
          ]
        },
        take: 20
      }).then((stocks) =>
        stocks.map((stock) => ({
          ...stock,
          averageScore: Number(stock.averageScore)
        }))
      );
    },
    async findByTicker(ticker) {
      const stock = await db.stock.findUnique({ where: { ticker } });

      if (!stock) {
        return null;
      }

      return {
        ...stock,
        averageScore: Number(stock.averageScore)
      };
    }
  },
  reviews: {
    async listByStock(stockId) {
      return db.review.findMany({
        where: { stockId },
        orderBy: { createdAt: "desc" }
      }).then((reviews) =>
        reviews.map((review) => ({
          ...review,
          score: Number(review.score),
          createdAt: review.createdAt.toISOString(),
          updatedAt: review.updatedAt.toISOString()
        }))
      );
    }
  }
});
```

```ts
// apps/api/src/modules/auth/auth.service.ts
import { loginInputSchema, signupInputSchema } from "@ratemystocks/contracts";
import type { AppRepositories } from "../../lib/repositories";
import { hashPassword, verifyPassword } from "../../lib/password";

export const createAuthService = (repositories: AppRepositories) => ({
  async signup(input: unknown) {
    const data = signupInputSchema.parse(input);
    const existingUser = await repositories.users.findByEmail(data.email);

    if (existingUser) {
      throw new Error("Email is already registered");
    }

    return repositories.users.create({
      email: data.email,
      displayName: data.displayName,
      passwordHash: await hashPassword(data.password),
      preferredLanguage: data.preferredLanguage
    });
  },

  async login(input: unknown) {
    const data = loginInputSchema.parse(input);
    const user = await repositories.users.findByEmail(data.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const passwordMatches = await verifyPassword(data.password, user.passwordHash);

    if (!passwordMatches) {
      throw new Error("Invalid email or password");
    }

    return user;
  },

  async me(userId: string) {
    return repositories.users.findById(userId);
  }
});
```

```ts
// apps/api/src/modules/auth/auth.routes.ts
import { sessionUserSchema } from "@ratemystocks/contracts";
import type { FastifyInstance } from "fastify";
import { issueSession } from "../../lib/session";
import { createAuthService } from "./auth.service";

export const registerAuthRoutes = async (app: FastifyInstance) => {
  const authService = createAuthService(app.repositories);

  app.post("/api/auth/signup", async (request, reply) => {
    const user = await authService.signup(request.body);
    const token = issueSession(app, user.id);

    reply.setCookie("rms_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/"
    });

    reply.code(201);
    return sessionUserSchema.parse(user);
  });

  app.post("/api/auth/login", async (request, reply) => {
    const user = await authService.login(request.body);
    const token = issueSession(app, user.id);

    reply.setCookie("rms_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/"
    });

    return sessionUserSchema.parse(user);
  });

  app.get("/api/auth/me", async (request, reply) => {
    try {
      const payload = await request.jwtVerify<{ sub: string }>();
      const user = await authService.me(payload.sub);

      if (!user) {
        return reply.code(401).send({ message: "Unauthorized" });
      }

      return sessionUserSchema.parse(user);
    } catch {
      return reply.code(401).send({ message: "Unauthorized" });
    }
  });

  app.post("/api/auth/logout", async (_request, reply) => {
    reply.clearCookie("rms_session", { path: "/" });
    return reply.code(204).send();
  });
};
```

```ts
// apps/api/src/app.ts
import cors from "@fastify/cors";
import Fastify from "fastify";
import type { AppRepositories } from "./lib/repositories";
import { createMemoryRepositories } from "./lib/memory-repositories";
import { registerSession } from "./lib/session";
import { registerAuthRoutes } from "./modules/auth/auth.routes";

declare module "fastify" {
  interface FastifyInstance {
    repositories: AppRepositories;
  }
}

type BuildAppOptions = {
  repositories?: AppRepositories;
};

export const buildApp = ({ repositories = createMemoryRepositories() }: BuildAppOptions = {}) => {
  const app = Fastify();

  app.decorate("repositories", repositories);

  app.register(cors, {
    origin: true,
    credentials: true
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.register(async (scopedApp) => {
    await registerSession(scopedApp);
    await registerAuthRoutes(scopedApp);
  });

  return app;
};
```

```ts
// apps/api/src/server.ts
import { buildApp } from "./app";
import { env } from "./lib/env";
import { prisma } from "./lib/prisma";
import { createPrismaRepositories } from "./lib/prisma-repositories";

const app = buildApp({
  repositories: createPrismaRepositories(prisma)
});

app.listen({ host: "0.0.0.0", port: env.PORT }).catch((error) => {
  app.log.error(error);
  process.exit(1);
});
```

- [ ] **Step 4: Install the new dependencies**

Run: `npm install`

Expected: cookie, CORS, JWT, and password packages are added to the workspace lockfile.

- [ ] **Step 5: Run test to verify it passes**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/auth/auth.routes.test.ts`

Expected: PASS for signup and current-user flow.

- [ ] **Step 6: Commit**

```bash
git add package-lock.json packages/contracts/src/index.ts packages/contracts/src/auth.ts \
  apps/api/package.json apps/api/src/lib/password.ts apps/api/src/lib/session.ts apps/api/src/lib/prisma-repositories.ts \
  apps/api/src/modules/auth/auth.service.ts apps/api/src/modules/auth/auth.routes.ts apps/api/src/modules/auth/auth.routes.test.ts \
  apps/api/src/app.ts apps/api/src/server.ts
git commit -m "feat: add auth api and session handling"
```

## Task 4: Public Stock Search, Homepage, and Detail API

**Files:**
- Modify: `apps/api/src/lib/repositories.ts`
- Modify: `apps/api/src/lib/memory-repositories.ts`
- Modify: `apps/api/src/lib/prisma-repositories.ts`
- Create: `apps/api/src/modules/stocks/stock.service.ts`
- Create: `apps/api/src/modules/stocks/stock.routes.ts`
- Test: `apps/api/src/modules/stocks/stock.routes.test.ts`
- Modify: `apps/api/src/app.ts`

- [ ] **Step 1: Write the failing stock route test**

```ts
// apps/api/src/modules/stocks/stock.routes.test.ts
import { describe, expect, it } from "vitest";
import { buildApp } from "../../app";
import { createMemoryRepositories } from "../../lib/memory-repositories";

describe("stock routes", () => {
  it("returns stock details with aggregates and recent reviews", async () => {
    const repositories = createMemoryRepositories();

    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const stock = await repositories.stocks.findByTicker("600519");
    const user = await repositories.users.create({
      email: "miao@example.com",
      displayName: "Miao",
      passwordHash: "hashed",
      preferredLanguage: "en"
    });

    await repositories.reviews.upsert({
      stockId: stock!.id,
      userId: user.id,
      score: 4.6,
      comment: "Strong moat and pricing power."
    });

    const app = buildApp({ repositories });

    const detail = await app.inject({
      method: "GET",
      url: "/api/stocks/600519"
    });

    expect(detail.statusCode).toBe(200);
    expect(detail.json()).toMatchObject({
      ticker: "600519",
      averageScore: 4.6,
      ratingCount: 1
    });
    expect(detail.json().recentReviews[0].comment).toContain("pricing power");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/stocks/stock.routes.test.ts`

Expected: FAIL because `reviews.upsert`, stock service logic, and stock routes do not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```ts
// apps/api/src/lib/repositories.ts
export type UserRecord = {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  preferredLanguage: "en" | "zh-CN";
};

export type StockRecord = {
  id: string;
  ticker: string;
  exchange: "SSE" | "SZSE";
  nameZh: string;
  nameEn?: string;
  averageScore: number;
  ratingCount: number;
};

export type ReviewRecord = {
  id: string;
  stockId: string;
  userId: string;
  score: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type AppRepositories = {
  users: {
    findByEmail(email: string): Promise<UserRecord | null>;
    findById(id: string): Promise<UserRecord | null>;
    create(input: Omit<UserRecord, "id">): Promise<UserRecord>;
  };
  stocks: {
    upsertMany(rows: Array<Omit<StockRecord, "id" | "averageScore" | "ratingCount">>): Promise<void>;
    search(query: string): Promise<StockRecord[]>;
    findByTicker(ticker: string): Promise<StockRecord | null>;
    listTopRated(): Promise<StockRecord[]>;
    updateAggregate(stockId: string, averageScore: number, ratingCount: number): Promise<void>;
  };
  reviews: {
    listByStock(stockId: string): Promise<ReviewRecord[]>;
    upsert(input: {
      stockId: string;
      userId: string;
      score: number;
      comment: string;
    }): Promise<ReviewRecord>;
  };
};
```

```ts
// apps/api/src/lib/memory-repositories.ts
import { randomUUID } from "node:crypto";
import type { AppRepositories, ReviewRecord, StockRecord, UserRecord } from "./repositories";

export const createMemoryRepositories = (): AppRepositories => {
  const users: UserRecord[] = [];
  const stocks: StockRecord[] = [];
  const reviews: ReviewRecord[] = [];

  const recomputeAggregate = (stockId: string) => {
    const stockReviews = reviews.filter((review) => review.stockId === stockId);
    const stock = stocks.find((item) => item.id === stockId);

    if (!stock) {
      return;
    }

    stock.ratingCount = stockReviews.length;
    stock.averageScore = stockReviews.length
      ? Number((stockReviews.reduce((sum, review) => sum + review.score, 0) / stockReviews.length).toFixed(1))
      : 0;
  };

  return {
    users: {
      async findByEmail(email) {
        return users.find((user) => user.email === email) ?? null;
      },
      async findById(id) {
        return users.find((user) => user.id === id) ?? null;
      },
      async create(input) {
        const user = { id: randomUUID(), ...input };
        users.push(user);
        return user;
      }
    },
    stocks: {
      async upsertMany(rows) {
        for (const row of rows) {
          const existing = stocks.find((stock) => stock.ticker === row.ticker);
          if (existing) {
            existing.exchange = row.exchange;
            existing.nameZh = row.nameZh;
            existing.nameEn = row.nameEn;
            continue;
          }

          stocks.push({
            id: randomUUID(),
            averageScore: 0,
            ratingCount: 0,
            ...row
          });
        }
      },
      async search(query) {
        const lowered = query.toLowerCase();
        return stocks.filter((stock) =>
          stock.ticker.includes(query) ||
          stock.nameZh.includes(query) ||
          stock.nameEn?.toLowerCase().includes(lowered)
        );
      },
      async findByTicker(ticker) {
        return stocks.find((stock) => stock.ticker === ticker) ?? null;
      },
      async listTopRated() {
        return [...stocks].sort((left, right) => right.averageScore - left.averageScore).slice(0, 8);
      },
      async updateAggregate(stockId, averageScore, ratingCount) {
        const stock = stocks.find((item) => item.id === stockId);
        if (!stock) {
          return;
        }

        stock.averageScore = averageScore;
        stock.ratingCount = ratingCount;
      }
    },
    reviews: {
      async listByStock(stockId) {
        return reviews.filter((review) => review.stockId === stockId);
      },
      async upsert(input) {
        const now = new Date().toISOString();
        const existing = reviews.find(
          (review) => review.stockId === input.stockId && review.userId === input.userId
        );

        if (existing) {
          existing.score = input.score;
          existing.comment = input.comment;
          existing.updatedAt = now;
          recomputeAggregate(input.stockId);
          return existing;
        }

        const review: ReviewRecord = {
          id: randomUUID(),
          createdAt: now,
          updatedAt: now,
          ...input
        };

        reviews.push(review);
        recomputeAggregate(input.stockId);
        return review;
      }
    }
  };
};
```

```ts
// apps/api/src/lib/prisma-repositories.ts
import type { PrismaClient } from "@prisma/client";
import type { AppRepositories } from "./repositories";

const toNumber = (value: unknown) => Number(value);

export const createPrismaRepositories = (db: PrismaClient): AppRepositories => ({
  users: {
    async findByEmail(email) {
      return db.user.findUnique({ where: { email } });
    },
    async findById(id) {
      return db.user.findUnique({ where: { id } });
    },
    async create(input) {
      return db.user.create({ data: input });
    }
  },
  stocks: {
    async upsertMany(rows) {
      for (const row of rows) {
        await db.stock.upsert({
          where: { ticker: row.ticker },
          update: row,
          create: row
        });
      }
    },
    async search(query) {
      const stocks = await db.stock.findMany({
        where: {
          OR: [
            { ticker: { contains: query } },
            { nameZh: { contains: query } },
            { nameEn: { contains: query, mode: "insensitive" } }
          ]
        },
        orderBy: [{ ratingCount: "desc" }, { ticker: "asc" }],
        take: 20
      });

      return stocks.map((stock) => ({
        ...stock,
        averageScore: toNumber(stock.averageScore)
      }));
    },
    async findByTicker(ticker) {
      const stock = await db.stock.findUnique({ where: { ticker } });
      return stock ? { ...stock, averageScore: toNumber(stock.averageScore) } : null;
    },
    async listTopRated() {
      const stocks = await db.stock.findMany({
        orderBy: [{ averageScore: "desc" }, { ratingCount: "desc" }],
        take: 8
      });

      return stocks.map((stock) => ({
        ...stock,
        averageScore: toNumber(stock.averageScore)
      }));
    },
    async updateAggregate(stockId, averageScore, ratingCount) {
      await db.stock.update({
        where: { id: stockId },
        data: {
          averageScore,
          ratingCount
        }
      });
    }
  },
  reviews: {
    async listByStock(stockId) {
      const reviews = await db.review.findMany({
        where: { stockId },
        orderBy: { createdAt: "desc" }
      });

      return reviews.map((review) => ({
        ...review,
        score: toNumber(review.score),
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString()
      }));
    },
    async upsert(input) {
      const review = await db.review.upsert({
        where: {
          userId_stockId: {
            userId: input.userId,
            stockId: input.stockId
          }
        },
        update: {
          score: input.score,
          comment: input.comment
        },
        create: input
      });

      return {
        ...review,
        score: toNumber(review.score),
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString()
      };
    }
  }
});
```

```ts
// apps/api/src/modules/stocks/stock.service.ts
import { stockDetailSchema, stockSearchQuerySchema, stockSummarySchema } from "@ratemystocks/contracts";
import type { AppRepositories } from "../../lib/repositories";

const buildDistribution = (scores: number[]) => {
  const distribution = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };

  for (const score of scores) {
    const bucket = Math.max(1, Math.min(5, Math.ceil(score))).toString() as keyof typeof distribution;
    distribution[bucket] += 1;
  }

  return distribution;
};

export const createStockService = (repositories: AppRepositories) => ({
  async listHome() {
    return Promise.all([
      repositories.stocks.listTopRated(),
      repositories.stocks.listTopRated()
    ]).then(([topRated, recentlyActive]) => ({
      topRated: topRated.map((stock) => stockSummarySchema.parse(stock)),
      recentlyActive: recentlyActive.map((stock) => stockSummarySchema.parse(stock))
    }));
  },

  async search(input: unknown) {
    const { q } = stockSearchQuerySchema.parse(input);
    const stocks = await repositories.stocks.search(q);
    return stocks.map((stock) => stockSummarySchema.parse(stock));
  },

  async detail(ticker: string) {
    const stock = await repositories.stocks.findByTicker(ticker);

    if (!stock) {
      throw new Error("Stock not found");
    }

    const reviews = await repositories.reviews.listByStock(stock.id);

    return stockDetailSchema.parse({
      ...stock,
      distribution: buildDistribution(reviews.map((review) => review.score)),
      recentReviews: reviews.slice(0, 10).map((review) => ({
        id: review.id,
        score: review.score,
        comment: review.comment,
        authorName: review.userId,
        createdAt: review.createdAt
      }))
    });
  }
});
```

```ts
// apps/api/src/modules/stocks/stock.routes.ts
import type { FastifyInstance } from "fastify";
import { createStockService } from "./stock.service";

export const registerStockRoutes = async (app: FastifyInstance) => {
  const stockService = createStockService(app.repositories);

  app.get("/api/home", async () => stockService.listHome());

  app.get("/api/stocks/search", async (request) => {
    return stockService.search(request.query);
  });

  app.get("/api/stocks/:ticker", async (request, reply) => {
    try {
      return await stockService.detail((request.params as { ticker: string }).ticker);
    } catch {
      return reply.code(404).send({ message: "Stock not found" });
    }
  });
};
```

```ts
// apps/api/src/app.ts
import cors from "@fastify/cors";
import Fastify from "fastify";
import type { AppRepositories } from "./lib/repositories";
import { createMemoryRepositories } from "./lib/memory-repositories";
import { registerSession } from "./lib/session";
import { registerAuthRoutes } from "./modules/auth/auth.routes";
import { registerStockRoutes } from "./modules/stocks/stock.routes";

declare module "fastify" {
  interface FastifyInstance {
    repositories: AppRepositories;
  }
}

type BuildAppOptions = {
  repositories?: AppRepositories;
};

export const buildApp = ({ repositories = createMemoryRepositories() }: BuildAppOptions = {}) => {
  const app = Fastify();

  app.decorate("repositories", repositories);

  app.register(cors, {
    origin: true,
    credentials: true
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.register(async (scopedApp) => {
    await registerSession(scopedApp);
    await registerAuthRoutes(scopedApp);
    await registerStockRoutes(scopedApp);
  });

  return app;
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/stocks/stock.routes.test.ts`

Expected: PASS for stock detail aggregation.

- [ ] **Step 5: Commit**

```bash
git add apps/api/src/lib/repositories.ts apps/api/src/lib/memory-repositories.ts apps/api/src/lib/prisma-repositories.ts \
  apps/api/src/modules/stocks/stock.service.ts apps/api/src/modules/stocks/stock.routes.ts apps/api/src/modules/stocks/stock.routes.test.ts \
  apps/api/src/app.ts
git commit -m "feat: add public stock browse api"
```

## Task 5: Review Write API, Validation, and Profile Endpoint

**Files:**
- Create: `packages/contracts/src/reviews.ts`
- Modify: `packages/contracts/src/index.ts`
- Create: `apps/api/src/modules/reviews/review.service.ts`
- Create: `apps/api/src/modules/reviews/review.routes.ts`
- Test: `apps/api/src/modules/reviews/review.routes.test.ts`
- Create: `apps/api/src/modules/users/user.routes.ts`
- Test: `apps/api/src/modules/users/user.routes.test.ts`
- Modify: `apps/api/src/lib/repositories.ts`
- Modify: `apps/api/src/lib/memory-repositories.ts`
- Modify: `apps/api/src/lib/prisma-repositories.ts`
- Modify: `apps/api/src/app.ts`

- [ ] **Step 1: Write the failing review route test**

```ts
// apps/api/src/modules/reviews/review.routes.test.ts
import { describe, expect, it } from "vitest";
import { buildApp } from "../../app";
import { createMemoryRepositories } from "../../lib/memory-repositories";
import { issueSession } from "../../lib/session";

describe("review routes", () => {
  it("creates or updates one review per user and stock", async () => {
    const repositories = createMemoryRepositories();
    await repositories.stocks.upsertMany([
      {
        ticker: "600519",
        exchange: "SSE",
        nameZh: "贵州茅台",
        nameEn: "Kweichow Moutai"
      }
    ]);

    const user = await repositories.users.create({
      email: "mei@example.com",
      displayName: "Mei",
      passwordHash: "hashed",
      preferredLanguage: "en"
    });

    const app = buildApp({ repositories });
    await app.ready();
    const token = issueSession(app, user.id);

    const create = await app.inject({
      method: "PUT",
      url: "/api/stocks/600519/review",
      cookies: { rms_session: token },
      payload: {
        score: 4.8,
        comment: "Category leader with disciplined execution."
      }
    });

    expect(create.statusCode).toBe(200);

    const update = await app.inject({
      method: "PUT",
      url: "/api/stocks/600519/review",
      cookies: { rms_session: token },
      payload: {
        score: 4.4,
        comment: "Still high quality, but valuation is richer now."
      }
    });

    expect(update.statusCode).toBe(200);

    const detail = await app.inject({
      method: "GET",
      url: "/api/stocks/600519"
    });

    expect(detail.json()).toMatchObject({
      averageScore: 4.4,
      ratingCount: 1
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/reviews/review.routes.test.ts`

Expected: FAIL because review validation and authenticated review routes do not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```ts
// packages/contracts/src/reviews.ts
import { z } from "zod";

export const reviewInputSchema = z.object({
  score: z.number().min(0).max(5).multipleOf(0.1),
  comment: z.string().trim().min(3).max(280)
});

export const reviewResponseSchema = z.object({
  id: z.string(),
  score: z.number().min(0).max(5),
  comment: z.string().max(280),
  createdAt: z.string(),
  updatedAt: z.string()
});
```

```ts
// packages/contracts/src/index.ts
export type LanguageCode = "en" | "zh-CN";
export * from "./auth";
export * from "./reviews";
export * from "./stocks";
```

```ts
// apps/api/src/lib/repositories.ts
export type UserProfileReview = {
  id: string;
  ticker: string;
  stockNameZh: string;
  score: number;
  comment: string;
  updatedAt: string;
};

export type AppRepositories = {
  users: {
    findByEmail(email: string): Promise<UserRecord | null>;
    findById(id: string): Promise<UserRecord | null>;
    create(input: Omit<UserRecord, "id">): Promise<UserRecord>;
    listReviews(userId: string): Promise<UserProfileReview[]>;
  };
  stocks: {
    upsertMany(rows: Array<Omit<StockRecord, "id" | "averageScore" | "ratingCount">>): Promise<void>;
    search(query: string): Promise<StockRecord[]>;
    findByTicker(ticker: string): Promise<StockRecord | null>;
    listTopRated(): Promise<StockRecord[]>;
    updateAggregate(stockId: string, averageScore: number, ratingCount: number): Promise<void>;
  };
  reviews: {
    listByStock(stockId: string): Promise<ReviewRecord[]>;
    upsert(input: {
      stockId: string;
      userId: string;
      score: number;
      comment: string;
    }): Promise<ReviewRecord>;
    findByStockAndUser(stockId: string, userId: string): Promise<ReviewRecord | null>;
  };
};
```

```ts
// apps/api/src/lib/memory-repositories.ts
import { randomUUID } from "node:crypto";
import type {
  AppRepositories,
  ReviewRecord,
  StockRecord,
  UserProfileReview,
  UserRecord
} from "./repositories";

export const createMemoryRepositories = (): AppRepositories => {
  const users: UserRecord[] = [];
  const stocks: StockRecord[] = [];
  const reviews: ReviewRecord[] = [];

  const recomputeAggregate = (stockId: string) => {
    const stockReviews = reviews.filter((review) => review.stockId === stockId);
    const stock = stocks.find((item) => item.id === stockId);

    if (!stock) {
      return;
    }

    stock.ratingCount = stockReviews.length;
    stock.averageScore = stockReviews.length
      ? Number((stockReviews.reduce((sum, review) => sum + review.score, 0) / stockReviews.length).toFixed(1))
      : 0;
  };

  return {
    users: {
      async findByEmail(email) {
        return users.find((user) => user.email === email) ?? null;
      },
      async findById(id) {
        return users.find((user) => user.id === id) ?? null;
      },
      async create(input) {
        const user = { id: randomUUID(), ...input };
        users.push(user);
        return user;
      },
      async listReviews(userId) {
        return reviews
          .filter((review) => review.userId === userId)
          .map((review): UserProfileReview => {
            const stock = stocks.find((item) => item.id === review.stockId)!;
            return {
              id: review.id,
              ticker: stock.ticker,
              stockNameZh: stock.nameZh,
              score: review.score,
              comment: review.comment,
              updatedAt: review.updatedAt
            };
          });
      }
    },
    stocks: {
      async upsertMany(rows) {
        for (const row of rows) {
          const existing = stocks.find((stock) => stock.ticker === row.ticker);
          if (existing) {
            existing.exchange = row.exchange;
            existing.nameZh = row.nameZh;
            existing.nameEn = row.nameEn;
            continue;
          }

          stocks.push({
            id: randomUUID(),
            averageScore: 0,
            ratingCount: 0,
            ...row
          });
        }
      },
      async search(query) {
        const lowered = query.toLowerCase();
        return stocks.filter((stock) =>
          stock.ticker.includes(query) ||
          stock.nameZh.includes(query) ||
          stock.nameEn?.toLowerCase().includes(lowered)
        );
      },
      async findByTicker(ticker) {
        return stocks.find((stock) => stock.ticker === ticker) ?? null;
      },
      async listTopRated() {
        return [...stocks].sort((left, right) => right.averageScore - left.averageScore).slice(0, 8);
      },
      async updateAggregate(stockId, averageScore, ratingCount) {
        const stock = stocks.find((item) => item.id === stockId);
        if (!stock) {
          return;
        }

        stock.averageScore = averageScore;
        stock.ratingCount = ratingCount;
      }
    },
    reviews: {
      async listByStock(stockId) {
        return reviews.filter((review) => review.stockId === stockId);
      },
      async upsert(input) {
        const now = new Date().toISOString();
        const existing = reviews.find(
          (review) => review.stockId === input.stockId && review.userId === input.userId
        );

        if (existing) {
          existing.score = input.score;
          existing.comment = input.comment;
          existing.updatedAt = now;
          recomputeAggregate(input.stockId);
          return existing;
        }

        const review: ReviewRecord = {
          id: randomUUID(),
          createdAt: now,
          updatedAt: now,
          ...input
        };

        reviews.push(review);
        recomputeAggregate(input.stockId);
        return review;
      },
      async findByStockAndUser(stockId, userId) {
        return reviews.find((review) => review.stockId === stockId && review.userId === userId) ?? null;
      }
    }
  };
};
```

```ts
// apps/api/src/lib/prisma-repositories.ts
import type { PrismaClient } from "@prisma/client";
import type { AppRepositories } from "./repositories";

const toNumber = (value: unknown) => Number(value);

export const createPrismaRepositories = (db: PrismaClient): AppRepositories => ({
  users: {
    async findByEmail(email) {
      return db.user.findUnique({ where: { email } });
    },
    async findById(id) {
      return db.user.findUnique({ where: { id } });
    },
    async create(input) {
      return db.user.create({ data: input });
    },
    async listReviews(userId) {
      const reviews = await db.review.findMany({
        where: { userId },
        include: { stock: true },
        orderBy: { updatedAt: "desc" }
      });

      return reviews.map((review) => ({
        id: review.id,
        ticker: review.stock.ticker,
        stockNameZh: review.stock.nameZh,
        score: toNumber(review.score),
        comment: review.comment,
        updatedAt: review.updatedAt.toISOString()
      }));
    }
  },
  stocks: {
    async upsertMany(rows) {
      for (const row of rows) {
        await db.stock.upsert({
          where: { ticker: row.ticker },
          update: row,
          create: row
        });
      }
    },
    async search(query) {
      const stocks = await db.stock.findMany({
        where: {
          OR: [
            { ticker: { contains: query } },
            { nameZh: { contains: query } },
            { nameEn: { contains: query, mode: "insensitive" } }
          ]
        },
        orderBy: [{ ratingCount: "desc" }, { ticker: "asc" }],
        take: 20
      });

      return stocks.map((stock) => ({
        ...stock,
        averageScore: toNumber(stock.averageScore)
      }));
    },
    async findByTicker(ticker) {
      const stock = await db.stock.findUnique({ where: { ticker } });
      return stock ? { ...stock, averageScore: toNumber(stock.averageScore) } : null;
    },
    async listTopRated() {
      const stocks = await db.stock.findMany({
        orderBy: [{ averageScore: "desc" }, { ratingCount: "desc" }],
        take: 8
      });

      return stocks.map((stock) => ({
        ...stock,
        averageScore: toNumber(stock.averageScore)
      }));
    },
    async updateAggregate(stockId, averageScore, ratingCount) {
      await db.stock.update({
        where: { id: stockId },
        data: {
          averageScore,
          ratingCount
        }
      });
    }
  },
  reviews: {
    async listByStock(stockId) {
      const reviews = await db.review.findMany({
        where: { stockId },
        orderBy: { createdAt: "desc" }
      });

      return reviews.map((review) => ({
        ...review,
        score: toNumber(review.score),
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString()
      }));
    },
    async upsert(input) {
      const review = await db.review.upsert({
        where: {
          userId_stockId: {
            userId: input.userId,
            stockId: input.stockId
          }
        },
        update: {
          score: input.score,
          comment: input.comment
        },
        create: input
      });

      const aggregate = await db.review.aggregate({
        where: { stockId: input.stockId },
        _avg: { score: true },
        _count: { _all: true }
      });

      await db.stock.update({
        where: { id: input.stockId },
        data: {
          averageScore: aggregate._avg.score ?? 0,
          ratingCount: aggregate._count._all
        }
      });

      return {
        ...review,
        score: toNumber(review.score),
        createdAt: review.createdAt.toISOString(),
        updatedAt: review.updatedAt.toISOString()
      };
    },
    async findByStockAndUser(stockId, userId) {
      const review = await db.review.findUnique({
        where: {
          userId_stockId: {
            stockId,
            userId
          }
        }
      });

      return review
        ? {
            ...review,
            score: toNumber(review.score),
            createdAt: review.createdAt.toISOString(),
            updatedAt: review.updatedAt.toISOString()
          }
        : null;
    }
  }
});
```

```ts
// apps/api/src/modules/reviews/review.service.ts
import { reviewInputSchema, reviewResponseSchema } from "@ratemystocks/contracts";
import type { AppRepositories } from "../../lib/repositories";

export const createReviewService = (repositories: AppRepositories) => ({
  async upsertReview(userId: string, ticker: string, input: unknown) {
    const stock = await repositories.stocks.findByTicker(ticker);

    if (!stock) {
      throw new Error("Stock not found");
    }

    const data = reviewInputSchema.parse(input);

    const review = await repositories.reviews.upsert({
      stockId: stock.id,
      userId,
      score: Number(data.score.toFixed(1)),
      comment: data.comment
    });

    return reviewResponseSchema.parse(review);
  }
});
```

```ts
// apps/api/src/modules/reviews/review.routes.ts
import type { FastifyInstance } from "fastify";
import { createReviewService } from "./review.service";

export const registerReviewRoutes = async (app: FastifyInstance) => {
  const reviewService = createReviewService(app.repositories);

  app.put("/api/stocks/:ticker/review", async (request, reply) => {
    try {
      const payload = await request.jwtVerify<{ sub: string }>();
      return await reviewService.upsertReview(
        payload.sub,
        (request.params as { ticker: string }).ticker,
        request.body
      );
    } catch {
      return reply.code(401).send({ message: "Unauthorized" });
    }
  });
};
```

```ts
// apps/api/src/modules/users/user.routes.ts
import type { FastifyInstance } from "fastify";

export const registerUserRoutes = async (app: FastifyInstance) => {
  app.get("/api/users/me/reviews", async (request, reply) => {
    try {
      const payload = await request.jwtVerify<{ sub: string }>();
      return app.repositories.users.listReviews(payload.sub);
    } catch {
      return reply.code(401).send({ message: "Unauthorized" });
    }
  });
};
```

```ts
// apps/api/src/app.ts
import cors from "@fastify/cors";
import Fastify from "fastify";
import type { AppRepositories } from "./lib/repositories";
import { createMemoryRepositories } from "./lib/memory-repositories";
import { registerSession } from "./lib/session";
import { registerAuthRoutes } from "./modules/auth/auth.routes";
import { registerReviewRoutes } from "./modules/reviews/review.routes";
import { registerStockRoutes } from "./modules/stocks/stock.routes";
import { registerUserRoutes } from "./modules/users/user.routes";

declare module "fastify" {
  interface FastifyInstance {
    repositories: AppRepositories;
  }
}

type BuildAppOptions = {
  repositories?: AppRepositories;
};

export const buildApp = ({ repositories = createMemoryRepositories() }: BuildAppOptions = {}) => {
  const app = Fastify();

  app.decorate("repositories", repositories);

  app.register(cors, {
    origin: true,
    credentials: true
  });

  app.get("/health", async () => ({ status: "ok" }));

  app.register(async (scopedApp) => {
    await registerSession(scopedApp);
    await registerAuthRoutes(scopedApp);
    await registerStockRoutes(scopedApp);
    await registerReviewRoutes(scopedApp);
    await registerUserRoutes(scopedApp);
  });

  return app;
};
```

```ts
// apps/api/src/modules/users/user.routes.test.ts
import { describe, expect, it } from "vitest";
import { buildApp } from "../../app";
import { createMemoryRepositories } from "../../lib/memory-repositories";
import { issueSession } from "../../lib/session";

describe("user routes", () => {
  it("returns the current user's review history", async () => {
    const repositories = createMemoryRepositories();
    await repositories.stocks.upsertMany([
      {
        ticker: "601318",
        exchange: "SSE",
        nameZh: "中国平安",
        nameEn: "Ping An Insurance"
      }
    ]);

    const user = await repositories.users.create({
      email: "an@example.com",
      displayName: "An",
      passwordHash: "hashed",
      preferredLanguage: "zh-CN"
    });

    const stock = await repositories.stocks.findByTicker("601318");

    await repositories.reviews.upsert({
      stockId: stock!.id,
      userId: user.id,
      score: 4.1,
      comment: "稳健但仍需关注地产敞口。"
    });

    const app = buildApp({ repositories });
    await app.ready();
    const token = issueSession(app, user.id);

    const response = await app.inject({
      method: "GET",
      url: "/api/users/me/reviews",
      cookies: { rms_session: token }
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()[0]).toMatchObject({
      ticker: "601318",
      score: 4.1
    });
  });
});
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm run test --workspace @ratemystocks/api -- src/modules/reviews/review.routes.test.ts && npm run test --workspace @ratemystocks/api -- src/modules/users/user.routes.test.ts`

Expected: PASS for authenticated review upsert and user profile history.

- [ ] **Step 5: Commit**

```bash
git add packages/contracts/src/index.ts packages/contracts/src/reviews.ts \
  apps/api/src/lib/repositories.ts apps/api/src/lib/memory-repositories.ts apps/api/src/lib/prisma-repositories.ts \
  apps/api/src/modules/reviews/review.service.ts apps/api/src/modules/reviews/review.routes.ts apps/api/src/modules/reviews/review.routes.test.ts \
  apps/api/src/modules/users/user.routes.ts apps/api/src/modules/users/user.routes.test.ts apps/api/src/app.ts
git commit -m "feat: add review api and profile endpoint"
```

## Task 6: Frontend App Shell, i18n, and Public Browsing Pages

**Files:**
- Modify: `apps/web/package.json`
- Modify: `apps/web/vite.config.ts`
- Create: `apps/web/src/app/providers.tsx`
- Create: `apps/web/src/app/router.tsx`
- Create: `apps/web/src/app/i18n.ts`
- Create: `apps/web/src/test/test-utils.tsx`
- Create: `apps/web/src/lib/api.ts`
- Create: `apps/web/src/locales/en.ts`
- Create: `apps/web/src/locales/zh-CN.ts`
- Create: `apps/web/src/components/AppShell.tsx`
- Create: `apps/web/src/components/LanguageToggle.tsx`
- Create: `apps/web/src/components/StockSearchForm.tsx`
- Create: `apps/web/src/components/RatingSummary.tsx`
- Create: `apps/web/src/features/home/HomePage.tsx`
- Create: `apps/web/src/features/stocks/StockSearchPage.tsx`
- Create: `apps/web/src/features/stocks/StockDetailPage.tsx`
- Test: `apps/web/src/features/home/HomePage.test.tsx`
- Test: `apps/web/src/features/stocks/StockPages.test.tsx`
- Modify: `apps/web/src/app/App.tsx`
- Modify: `apps/web/src/app/App.test.tsx`
- Modify: `apps/web/src/main.tsx`
- Create: `apps/web/src/styles/app.css`

- [ ] **Step 1: Write the failing public-page tests**

```tsx
// apps/web/src/features/home/HomePage.test.tsx
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";

describe("HomePage", () => {
  it("renders featured stocks from the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          topRated: [
            {
              id: "1",
              ticker: "600519",
              exchange: "SSE",
              nameZh: "贵州茅台",
              nameEn: "Kweichow Moutai",
              averageScore: 4.8,
              ratingCount: 120
            }
          ],
          recentlyActive: []
        })
      }))
    );

    render(<App />);

    expect(await screen.findByText("贵州茅台")).toBeInTheDocument();
    expect(screen.getByText("4.8 / 5.0")).toBeInTheDocument();
  });
});
```

```tsx
// apps/web/src/features/stocks/StockPages.test.tsx
import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "../../app/router";
import { renderWithProviders } from "../../test/test-utils";

describe("Stock pages", () => {
  it("renders stock detail data and review teaser", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = input.toString();

        if (url.includes("/api/stocks/600519")) {
          return {
            ok: true,
            json: async () => ({
              id: "1",
              ticker: "600519",
              exchange: "SSE",
              nameZh: "贵州茅台",
              nameEn: "Kweichow Moutai",
              averageScore: 4.7,
              ratingCount: 2,
              distribution: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 1 },
              recentReviews: [
                {
                  id: "r1",
                  score: 4.9,
                  comment: "Exceptional brand and pricing.",
                  authorName: "Lin",
                  createdAt: "2026-04-09T12:00:00.000Z"
                }
              ]
            })
          };
        }

        return {
          ok: true,
          json: async () => ({ topRated: [], recentlyActive: [] })
        };
      })
    );

    const memoryRouter = createMemoryRouter(appRoutes, {
      initialEntries: ["/stocks/600519"]
    });

    renderWithProviders(<RouterProvider router={memoryRouter} />);

    expect(await screen.findByRole("heading", { name: /贵州茅台/i })).toBeInTheDocument();
    expect(screen.getByText(/Exceptional brand and pricing/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test --workspace @ratemystocks/web -- src/features/home/HomePage.test.tsx && npm run test --workspace @ratemystocks/web -- src/features/stocks/StockPages.test.tsx`

Expected: FAIL because providers, routing, API client, and pages do not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```json
// apps/web/package.json
{
  "name": "@ratemystocks/web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "@ratemystocks/contracts": "*",
    "@tanstack/react-query": "^5.59.20",
    "i18next": "^24.0.2",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-i18next": "^15.0.3",
    "react-router-dom": "^6.27.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.10",
    "vitest": "^2.1.4"
  }
}
```

```ts
// apps/web/vite.config.ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true
  }
});
```

```ts
// apps/web/src/lib/api.ts
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    ...init
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
};

export const api = {
  home: () => apiFetch("/api/home"),
  searchStocks: (query: string) =>
    apiFetch(`/api/stocks/search?q=${encodeURIComponent(query)}`),
  stockDetail: (ticker: string) => apiFetch(`/api/stocks/${ticker}`)
};
```

```ts
// apps/web/src/locales/en.ts
export const en = {
  appName: "Rate My Stocks",
  tagline: "Community ratings for mainland China A-shares",
  searchPlaceholder: "Search by ticker or company name",
  topRated: "Top Rated",
  recentlyActive: "Recently Active",
  signInToRate: "Sign in to post your rating"
};
```

```ts
// apps/web/src/locales/zh-CN.ts
export const zhCN = {
  appName: "为中国 A 股评分",
  tagline: "查看社区对中国大陆 A 股的评分",
  searchPlaceholder: "按股票代码或公司名称搜索",
  topRated: "高分股票",
  recentlyActive: "最近活跃",
  signInToRate: "登录后即可评分"
};
```

```ts
// apps/web/src/app/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { en } from "../locales/en";
import { zhCN } from "../locales/zh-CN";

void i18n.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  resources: {
    en: { translation: en },
    "zh-CN": { translation: zhCN }
  }
});

export { i18n };
```

```tsx
// apps/web/src/app/providers.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type PropsWithChildren } from "react";
import { I18nextProvider } from "react-i18next";
import { i18n } from "./i18n";

const queryClient = new QueryClient();

export const AppProviders = ({ children }: PropsWithChildren) => (
  <I18nextProvider i18n={i18n}>
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  </I18nextProvider>
);
```

```tsx
// apps/web/src/test/test-utils.tsx
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { AppProviders } from "../app/providers";

export const renderWithProviders = (ui: ReactElement) => {
  return render(<AppProviders>{ui}</AppProviders>);
};
```

```tsx
// apps/web/src/components/LanguageToggle.tsx
import { i18n } from "../app/i18n";

export const LanguageToggle = () => {
  return (
    <div>
      <button onClick={() => void i18n.changeLanguage("en")}>EN</button>
      <button onClick={() => void i18n.changeLanguage("zh-CN")}>中文</button>
    </div>
  );
};
```

```tsx
// apps/web/src/components/StockSearchForm.tsx
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

export const StockSearchForm = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) {
      return;
    }
    void navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("searchPlaceholder")}
      />
      <button type="submit">Search</button>
    </form>
  );
};
```

```tsx
// apps/web/src/components/RatingSummary.tsx
type RatingSummaryProps = {
  averageScore: number;
  ratingCount: number;
};

export const RatingSummary = ({ averageScore, ratingCount }: RatingSummaryProps) => (
  <div>
    <strong>{averageScore.toFixed(1)} / 5.0</strong>
    <p>{ratingCount} ratings</p>
  </div>
);
```

```tsx
// apps/web/src/components/AppShell.tsx
import { Outlet, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "./LanguageToggle";
import { StockSearchForm } from "./StockSearchForm";

export const AppShell = () => {
  const { t } = useTranslation();

  return (
    <div>
      <header>
        <Link to="/">{t("appName")}</Link>
        <LanguageToggle />
      </header>
      <p>{t("tagline")}</p>
      <StockSearchForm />
      <Outlet />
    </div>
  );
};
```

```tsx
// apps/web/src/features/home/HomePage.tsx
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";
import { RatingSummary } from "../../components/RatingSummary";

export const HomePage = () => {
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ["home"],
    queryFn: api.home
  });

  return (
    <section>
      <h1>Rate My Stocks</h1>
      <h2>{t("topRated")}</h2>
      <ul>
        {data?.topRated.map((stock: any) => (
          <li key={stock.id}>
            <span>{stock.nameZh}</span>
            <RatingSummary averageScore={stock.averageScore} ratingCount={stock.ratingCount} />
          </li>
        ))}
      </ul>
    </section>
  );
};
```

```tsx
// apps/web/src/features/stocks/StockSearchPage.tsx
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../../lib/api";

export const StockSearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const { data } = useQuery({
    queryKey: ["search", query],
    queryFn: () => api.searchStocks(query),
    enabled: Boolean(query)
  });

  return (
    <ul>
      {data?.map((stock: any) => (
        <li key={stock.id}>
          <Link to={`/stocks/${stock.ticker}`}>{stock.nameZh}</Link>
        </li>
      ))}
    </ul>
  );
};
```

```tsx
// apps/web/src/features/stocks/StockDetailPage.tsx
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";
import { RatingSummary } from "../../components/RatingSummary";

export const StockDetailPage = () => {
  const { ticker = "" } = useParams();
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ["stock", ticker],
    queryFn: () => api.stockDetail(ticker)
  });

  if (!data) {
    return null;
  }

  return (
    <section>
      <h1>{data.nameZh}</h1>
      <p>{data.nameEn}</p>
      <RatingSummary averageScore={data.averageScore} ratingCount={data.ratingCount} />
      <p>{t("signInToRate")}</p>
      <ul>
        {data.recentReviews.map((review: any) => (
          <li key={review.id}>{review.comment}</li>
        ))}
      </ul>
    </section>
  );
};
```

```tsx
// apps/web/src/app/router.tsx
import { createBrowserRouter, type RouteObject } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { HomePage } from "../features/home/HomePage";
import { StockDetailPage } from "../features/stocks/StockDetailPage";
import { StockSearchPage } from "../features/stocks/StockSearchPage";

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "search", element: <StockSearchPage /> },
      { path: "stocks/:ticker", element: <StockDetailPage /> }
    ]
  }
];

export const router = createBrowserRouter(appRoutes);
```

```tsx
// apps/web/src/app/App.tsx
import { RouterProvider } from "react-router-dom";
import { AppProviders } from "./providers";
import { router } from "./router";

export const App = () => (
  <AppProviders>
    <RouterProvider router={router} />
  </AppProviders>
);
```

```tsx
// apps/web/src/app/App.test.tsx
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the routed shell after bootstrap", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          topRated: [],
          recentlyActive: []
        })
      }))
    );

    render(<App />);

    expect(await screen.findByText(/Rate My Stocks/i)).toBeInTheDocument();
  });
});
```

```tsx
// apps/web/src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/App";
import "./styles/app.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

```css
/* apps/web/src/styles/app.css */
:root {
  font-family: "IBM Plex Sans", sans-serif;
  color: #112233;
  background: linear-gradient(180deg, #f8f3ea 0%, #eef4f7 100%);
}

body {
  margin: 0;
}

main,
header,
section {
  padding: 1rem 1.5rem;
}
```

- [ ] **Step 4: Install the new dependencies**

Run: `npm install`

Expected: React Router, TanStack Query, i18next, and the Vite React plugin are added to the lockfile.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm run test --workspace @ratemystocks/web -- src/features/home/HomePage.test.tsx && npm run test --workspace @ratemystocks/web -- src/features/stocks/StockPages.test.tsx`

Expected: PASS for homepage data rendering and public stock detail rendering.

- [ ] **Step 6: Commit**

```bash
git add package-lock.json apps/web/package.json apps/web/vite.config.ts \
  apps/web/src/app/providers.tsx apps/web/src/app/router.tsx apps/web/src/app/i18n.ts apps/web/src/test/test-utils.tsx \
  apps/web/src/lib/api.ts apps/web/src/locales/en.ts apps/web/src/locales/zh-CN.ts \
  apps/web/src/components/AppShell.tsx apps/web/src/components/LanguageToggle.tsx apps/web/src/components/StockSearchForm.tsx apps/web/src/components/RatingSummary.tsx \
  apps/web/src/features/home/HomePage.tsx apps/web/src/features/stocks/StockSearchPage.tsx apps/web/src/features/stocks/StockDetailPage.tsx \
  apps/web/src/features/home/HomePage.test.tsx apps/web/src/features/stocks/StockPages.test.tsx \
  apps/web/src/app/App.tsx apps/web/src/app/App.test.tsx apps/web/src/main.tsx apps/web/src/styles/app.css
git commit -m "feat: add public browsing frontend"
```

## Task 7: Frontend Auth, Review Submission, and Profile Flow

**Files:**
- Modify: `apps/web/package.json`
- Create: `apps/web/src/lib/session.ts`
- Create: `apps/web/src/features/auth/LoginPage.tsx`
- Create: `apps/web/src/features/auth/SignupPage.tsx`
- Create: `apps/web/src/features/reviews/ReviewForm.tsx`
- Create: `apps/web/src/features/profile/ProfilePage.tsx`
- Test: `apps/web/src/features/auth/AuthFlow.test.tsx`
- Test: `apps/web/src/features/reviews/ReviewFlow.test.tsx`
- Test: `apps/web/src/features/profile/ProfilePage.test.tsx`
- Modify: `apps/web/src/lib/api.ts`
- Modify: `apps/web/src/app/router.tsx`
- Modify: `apps/web/src/components/AppShell.tsx`
- Modify: `apps/web/src/features/stocks/StockDetailPage.tsx`
- Modify: `apps/web/src/locales/en.ts`
- Modify: `apps/web/src/locales/zh-CN.ts`

- [ ] **Step 1: Write the failing authenticated-flow tests**

```tsx
// apps/web/src/features/reviews/ReviewFlow.test.tsx
import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "../../app/router";
import { renderWithProviders } from "../../test/test-utils";

describe("Review flow", () => {
  it("submits an authenticated review update", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = input.toString();

        if (url.endsWith("/api/auth/me")) {
          return {
            ok: true,
            json: async () => ({
              id: "u1",
              email: "mei@example.com",
              displayName: "Mei",
              preferredLanguage: "en"
            })
          };
        }

        if (url.endsWith("/api/stocks/600519")) {
          return {
            ok: true,
            json: async () => ({
              id: "1",
              ticker: "600519",
              exchange: "SSE",
              nameZh: "贵州茅台",
              nameEn: "Kweichow Moutai",
              averageScore: 4.7,
              ratingCount: 2,
              distribution: { "1": 0, "2": 0, "3": 0, "4": 1, "5": 1 },
              recentReviews: []
            })
          };
        }

        if (url.endsWith("/api/stocks/600519/review")) {
          expect(init?.method).toBe("PUT");
          return {
            ok: true,
            json: async () => ({
              id: "r1",
              score: 4.5,
              comment: "Execution remains strong.",
              createdAt: "2026-04-09T12:00:00.000Z",
              updatedAt: "2026-04-09T12:10:00.000Z"
            })
          };
        }

        return {
          ok: true,
          json: async () => []
        };
      })
    );

    const user = userEvent.setup();
    const memoryRouter = createMemoryRouter(appRoutes, {
      initialEntries: ["/stocks/600519"]
    });

    renderWithProviders(<RouterProvider router={memoryRouter} />);

    await user.type(await screen.findByLabelText(/Score/i), "4.5");
    await user.type(screen.getByLabelText(/Comment/i), "Execution remains strong.");
    await user.click(screen.getByRole("button", { name: /Save Rating/i }));

    expect(await screen.findByText(/Saved/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test --workspace @ratemystocks/web -- src/features/reviews/ReviewFlow.test.tsx`

Expected: FAIL because session queries, auth pages, and review form do not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```json
// apps/web/package.json
{
  "name": "@ratemystocks/web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "@ratemystocks/contracts": "*",
    "@tanstack/react-query": "^5.59.20",
    "i18next": "^24.0.2",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.53.0",
    "react-i18next": "^15.0.3",
    "react-router-dom": "^6.27.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.10",
    "vitest": "^2.1.4"
  }
}
```

```ts
// apps/web/src/lib/api.ts
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    },
    ...init
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
};

export const api = {
  home: () => apiFetch("/api/home"),
  searchStocks: (query: string) =>
    apiFetch(`/api/stocks/search?q=${encodeURIComponent(query)}`),
  stockDetail: (ticker: string) => apiFetch(`/api/stocks/${ticker}`),
  currentUser: () => apiFetch("/api/auth/me"),
  login: (body: { email: string; password: string }) =>
    apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body)
    }),
  signup: (body: {
    email: string;
    displayName: string;
    password: string;
    preferredLanguage: "en" | "zh-CN";
  }) =>
    apiFetch("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(body)
    }),
  saveReview: (ticker: string, body: { score: number; comment: string }) =>
    apiFetch(`/api/stocks/${ticker}/review`, {
      method: "PUT",
      body: JSON.stringify(body)
    }),
  myReviews: () => apiFetch("/api/users/me/reviews")
};
```

```ts
// apps/web/src/lib/session.ts
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export const useSession = () =>
  useQuery({
    queryKey: ["session"],
    queryFn: api.currentUser,
    retry: false
  });
```

```ts
// apps/web/src/locales/en.ts
export const en = {
  appName: "Rate My Stocks",
  tagline: "Community ratings for mainland China A-shares",
  searchPlaceholder: "Search by ticker or company name",
  topRated: "Top Rated",
  recentlyActive: "Recently Active",
  signInToRate: "Sign in to post your rating",
  login: "Log In",
  signup: "Sign Up",
  profile: "My Ratings",
  score: "Score",
  comment: "Comment",
  saveRating: "Save Rating",
  saved: "Saved"
};
```

```ts
// apps/web/src/locales/zh-CN.ts
export const zhCN = {
  appName: "为中国 A 股评分",
  tagline: "查看社区对中国大陆 A 股的评分",
  searchPlaceholder: "按股票代码或公司名称搜索",
  topRated: "高分股票",
  recentlyActive: "最近活跃",
  signInToRate: "登录后即可评分",
  login: "登录",
  signup: "注册",
  profile: "我的评分",
  score: "评分",
  comment: "简评",
  saveRating: "保存评分",
  saved: "已保存"
};
```

```tsx
// apps/web/src/features/auth/LoginPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await api.login({ email, password });
        void navigate("/");
      }}
    >
      <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password"
      />
      <button type="submit">Log In</button>
    </form>
  );
};
```

```tsx
// apps/web/src/features/auth/SignupPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

export const SignupPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await api.signup({
          email,
          displayName,
          password,
          preferredLanguage: "en"
        });
        void navigate("/");
      }}
    >
      <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Name" />
      <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" />
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password"
      />
      <button type="submit">Sign Up</button>
    </form>
  );
};
```

```tsx
// apps/web/src/features/reviews/ReviewForm.tsx
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";

type ReviewFormProps = {
  ticker: string;
};

export const ReviewForm = ({ ticker }: ReviewFormProps) => {
  const { t } = useTranslation();
  const [score, setScore] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await api.saveReview(ticker, {
          score: Number(score),
          comment
        });
        setStatus(t("saved"));
      }}
    >
      <label>
        {t("score")}
        <input
          aria-label={t("score")}
          type="number"
          min="0"
          max="5"
          step="0.1"
          value={score}
          onChange={(event) => setScore(event.target.value)}
        />
      </label>
      <label>
        {t("comment")}
        <textarea
          aria-label={t("comment")}
          maxLength={280}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>
      <button type="submit">{t("saveRating")}</button>
      {status ? <p>{status}</p> : null}
    </form>
  );
};
```

```tsx
// apps/web/src/features/profile/ProfilePage.tsx
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

export const ProfilePage = () => {
  const { data } = useQuery({
    queryKey: ["my-reviews"],
    queryFn: api.myReviews
  });

  return (
    <section>
      <h1>My Ratings</h1>
      <ul>
        {data?.map((review: any) => (
          <li key={review.id}>
            {review.ticker} - {review.score}
          </li>
        ))}
      </ul>
    </section>
  );
};
```

```tsx
// apps/web/src/components/AppShell.tsx
import { Outlet, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LanguageToggle } from "./LanguageToggle";
import { StockSearchForm } from "./StockSearchForm";

export const AppShell = () => {
  const { t } = useTranslation();

  return (
    <div>
      <header>
        <Link to="/">{t("appName")}</Link>
        <nav>
          <Link to="/login">{t("login")}</Link>
          <Link to="/signup">{t("signup")}</Link>
          <Link to="/profile">{t("profile")}</Link>
        </nav>
        <LanguageToggle />
      </header>
      <p>{t("tagline")}</p>
      <StockSearchForm />
      <Outlet />
    </div>
  );
};
```

```tsx
// apps/web/src/features/stocks/StockDetailPage.tsx
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../../lib/api";
import { useSession } from "../../lib/session";
import { RatingSummary } from "../../components/RatingSummary";
import { ReviewForm } from "../reviews/ReviewForm";

export const StockDetailPage = () => {
  const { ticker = "" } = useParams();
  const { t } = useTranslation();
  const { data } = useQuery({
    queryKey: ["stock", ticker],
    queryFn: () => api.stockDetail(ticker)
  });
  const session = useSession();

  if (!data) {
    return null;
  }

  return (
    <section>
      <h1>{data.nameZh}</h1>
      <p>{data.nameEn}</p>
      <RatingSummary averageScore={data.averageScore} ratingCount={data.ratingCount} />
      {session.data ? <ReviewForm ticker={ticker} /> : <Link to="/login">{t("signInToRate")}</Link>}
      <ul>
        {data.recentReviews.map((review: any) => (
          <li key={review.id}>{review.comment}</li>
        ))}
      </ul>
    </section>
  );
};
```

```tsx
// apps/web/src/app/router.tsx
import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";
import { HomePage } from "../features/home/HomePage";
import { ProfilePage } from "../features/profile/ProfilePage";
import { StockDetailPage } from "../features/stocks/StockDetailPage";
import { StockSearchPage } from "../features/stocks/StockSearchPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "search", element: <StockSearchPage /> },
      { path: "stocks/:ticker", element: <StockDetailPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },
      { path: "profile", element: <ProfilePage /> }
    ]
  }
]);
```

```tsx
// apps/web/src/features/auth/AuthFlow.test.tsx
import "@testing-library/jest-dom/vitest";
import userEvent from "@testing-library/user-event";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { appRoutes } from "../../app/router";
import { renderWithProviders } from "../../test/test-utils";

describe("Auth flow", () => {
  it("logs the user in from the login page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = input.toString();

        if (url.endsWith("/api/auth/login")) {
          return {
            ok: true,
            json: async () => ({
              id: "u1",
              email: "mei@example.com",
              displayName: "Mei",
              preferredLanguage: "en"
            })
          };
        }

        return {
          ok: true,
          json: async () => ({ topRated: [], recentlyActive: [] })
        };
      })
    );

    const user = userEvent.setup();
    const memoryRouter = createMemoryRouter(appRoutes, {
      initialEntries: ["/login"]
    });

    renderWithProviders(<RouterProvider router={memoryRouter} />);

    await user.type(screen.getByPlaceholderText("Email"), "mei@example.com");
    await user.type(screen.getByPlaceholderText("Password"), "StrongPass123");
    await user.click(screen.getByRole("button", { name: /Log In/i }));

    expect(memoryRouter.state.location.pathname).toBe("/");
  });
});
```

```tsx
// apps/web/src/features/profile/ProfilePage.test.tsx
import "@testing-library/jest-dom/vitest";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProfilePage } from "./ProfilePage";
import { renderWithProviders } from "../../test/test-utils";

describe("ProfilePage", () => {
  it("shows the current user's reviews", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          {
            id: "r1",
            ticker: "600519",
            stockNameZh: "贵州茅台",
            score: 4.7,
            comment: "Core long-term compounder.",
            updatedAt: "2026-04-09T12:00:00.000Z"
          }
        ]
      }))
    );

    renderWithProviders(<ProfilePage />);

    expect(await screen.findByText(/600519 - 4.7/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Install the new dependency**

Run: `npm install`

Expected: `react-hook-form` is added to the workspace lockfile.

- [ ] **Step 5: Run tests to verify they pass**

Run: `npm run test --workspace @ratemystocks/web -- src/features/auth/AuthFlow.test.tsx && npm run test --workspace @ratemystocks/web -- src/features/reviews/ReviewFlow.test.tsx && npm run test --workspace @ratemystocks/web -- src/features/profile/ProfilePage.test.tsx`

Expected: PASS for login, review save, and profile rendering.

- [ ] **Step 6: Commit**

```bash
git add package-lock.json apps/web/package.json apps/web/src/lib/api.ts apps/web/src/lib/session.ts \
  apps/web/src/features/auth/LoginPage.tsx apps/web/src/features/auth/SignupPage.tsx \
  apps/web/src/features/reviews/ReviewForm.tsx apps/web/src/features/profile/ProfilePage.tsx \
  apps/web/src/features/auth/AuthFlow.test.tsx apps/web/src/features/reviews/ReviewFlow.test.tsx apps/web/src/features/profile/ProfilePage.test.tsx \
  apps/web/src/app/router.tsx apps/web/src/components/AppShell.tsx apps/web/src/features/stocks/StockDetailPage.tsx \
  apps/web/src/locales/en.ts apps/web/src/locales/zh-CN.ts
git commit -m "feat: add auth and review submission frontend"
```

## Task 8: Seed Data, End-to-End Test, and Final Verification

**Files:**
- Create: `apps/api/prisma/seed.ts`
- Modify: `apps/api/package.json`
- Modify: `apps/web/package.json`
- Create: `apps/web/playwright.config.ts`
- Create: `apps/web/e2e/rating-flow.spec.ts`
- Modify: `package.json`

- [ ] **Step 1: Write the failing end-to-end test**

```ts
// apps/web/e2e/rating-flow.spec.ts
import { expect, test } from "@playwright/test";

test("visitor browses a stock and logged-in user saves a rating", async ({ page }) => {
  await page.goto("/");
  await page.getByPlaceholder("Search by ticker or company name").fill("600519");
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: /贵州茅台/i }).click();
  await page.getByRole("link", { name: /Sign in to post your rating/i }).click();
  await page.getByPlaceholder("Email").fill("mei@example.com");
  await page.getByPlaceholder("Password").fill("StrongPass123");
  await page.getByRole("button", { name: /Log In/i }).click();
  await page.getByLabel("Score").fill("4.6");
  await page.getByLabel("Comment").fill("Wide moat, but I am watching valuation closely.");
  await page.getByRole("button", { name: /Save Rating/i }).click();
  await expect(page.getByText(/Saved/i)).toBeVisible();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run e2e --workspace @ratemystocks/web -- e2e/rating-flow.spec.ts`

Expected: FAIL because Playwright, seed data, and end-to-end scripts do not exist yet.

- [ ] **Step 3: Write the minimal implementation**

```json
// apps/api/package.json
{
  "name": "@ratemystocks/api",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json",
    "test": "vitest run",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "tsx prisma/seed.ts",
    "import:stocks": "tsx scripts/import-a-shares.ts"
  },
  "dependencies": {
    "@fastify/cookie": "^10.0.1",
    "@fastify/cors": "^10.0.1",
    "@fastify/jwt": "^9.0.1",
    "@prisma/client": "^6.0.0",
    "bcryptjs": "^2.4.3",
    "csv-parse": "^5.5.6",
    "dotenv": "^16.4.5",
    "fastify": "^5.0.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/node": "^22.8.7",
    "prisma": "^6.0.0",
    "tsx": "^4.19.2",
    "typescript": "^5.6.3",
    "vitest": "^2.1.4"
  }
}
```

```ts
// apps/api/prisma/seed.ts
import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/password";

const run = async () => {
  const user = await prisma.user.upsert({
    where: { email: "mei@example.com" },
    update: {},
    create: {
      email: "mei@example.com",
      displayName: "Mei",
      passwordHash: await hashPassword("StrongPass123"),
      preferredLanguage: "en"
    }
  });

  const stock = await prisma.stock.upsert({
    where: { ticker: "600519" },
    update: {
      exchange: "SSE",
      nameZh: "贵州茅台",
      nameEn: "Kweichow Moutai"
    },
    create: {
      ticker: "600519",
      exchange: "SSE",
      nameZh: "贵州茅台",
      nameEn: "Kweichow Moutai"
    }
  });

  await prisma.review.upsert({
    where: {
      userId_stockId: {
        userId: user.id,
        stockId: stock.id
      }
    },
    update: {
      score: 4.4,
      comment: "Reliable quality, still sensitive to valuation."
    },
    create: {
      userId: user.id,
      stockId: stock.id,
      score: 4.4,
      comment: "Reliable quality, still sensitive to valuation."
    }
  });
};

run()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

```json
// apps/web/package.json
{
  "name": "@ratemystocks/web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "test": "vitest run",
    "e2e": "playwright test"
  },
  "dependencies": {
    "@ratemystocks/contracts": "*",
    "@tanstack/react-query": "^5.59.20",
    "i18next": "^24.0.2",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.53.0",
    "react-i18next": "^15.0.3",
    "react-router-dom": "^6.27.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.48.2",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.3",
    "jsdom": "^25.0.1",
    "typescript": "^5.6.3",
    "vite": "^5.4.10",
    "vitest": "^2.1.4"
  }
}
```

```ts
// apps/web/playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://127.0.0.1:5173"
  },
  webServer: [
    {
      command: "npm run dev --workspace @ratemystocks/api",
      port: 3000,
      reuseExistingServer: true
    },
    {
      command: "npm run dev --workspace @ratemystocks/web -- --host 127.0.0.1 --port 5173",
      port: 5173,
      reuseExistingServer: true
    }
  ]
});
```

```json
// package.json
{
  "name": "ratemystocks",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "build": "npm run build --workspaces --if-present",
    "test": "npm run test --workspaces --if-present",
    "dev:api": "npm run dev --workspace @ratemystocks/api",
    "dev:web": "npm run dev --workspace @ratemystocks/web",
    "db:up": "docker compose up -d postgres",
    "db:down": "docker compose down",
    "db:seed": "npm run prisma:seed --workspace @ratemystocks/api"
  }
}
```

- [ ] **Step 4: Install the new dependency**

Run: `npm install`

Expected: Playwright is added to the workspace lockfile.

- [ ] **Step 5: Run full verification**

Run: `npm run db:up && npm run prisma:migrate --workspace @ratemystocks/api && npm run db:seed && npm run test && npm run e2e --workspace @ratemystocks/web -- e2e/rating-flow.spec.ts`

Expected: PostgreSQL starts, the Prisma schema migrates, demo data seeds successfully, and then all backend tests, frontend tests, and the critical-path Playwright test pass.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json apps/api/package.json apps/api/prisma/seed.ts \
  apps/web/package.json apps/web/playwright.config.ts apps/web/e2e/rating-flow.spec.ts
git commit -m "test: add seed data and end-to-end coverage"
```

## Self-Review

### Spec Coverage

- Public browsing: covered by Tasks 4 and 6
- Bilingual UI: covered by Tasks 6 and 7
- Authenticated rating submission: covered by Tasks 3, 5, and 7
- One review per user per stock: covered by Task 5
- Mainland A-share stock import/search only: covered by Tasks 2 and 4
- User profile review history: covered by Tasks 5 and 7
- End-to-end critical path: covered by Task 8

No spec gaps found.

### Placeholder Scan

- No placeholder markers remain in executable steps
- Each code-changing step includes concrete file content
- Each test step includes explicit commands and expected outcomes

### Type Consistency

- Language codes stay `en | zh-CN`
- Stock exchanges stay `SSE | SZSE`
- Review score stays `number` normalized to one decimal place
- Review write route stays `PUT /api/stocks/:ticker/review`
- Current user review list stays `GET /api/users/me/reviews`

No type naming conflicts found.
