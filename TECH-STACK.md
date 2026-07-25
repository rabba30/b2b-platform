# TECH-STACK.md — B2B Platform

**Project:** B2B Commerce & Sales Platform  
**Status:** Phase 01 — System Architecture & Technical Foundation  
**Last Updated:** 2026-07-22

---

## 1. Technology Stack Overview

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Frontend | Next.js | 14+ | Web application framework |
| Frontend | React | 18+ | UI library |
| Frontend | TypeScript | 5+ | Type safety |
| Frontend | Tailwind CSS | 3+ | Utility-first CSS |
| Frontend | shadcn/ui | Latest | Accessible component library |
| Frontend | TanStack Query | 5+ | Server state management |
| Frontend | Zod | 3+ | Schema validation |
| Frontend | next-intl | 3+ | Internationalization |
| Backend | NestJS | 10+ | API framework |
| Backend | TypeScript | 5+ | Type safety |
| Backend | Prisma | 5+ | ORM |
| Database | PostgreSQL | 16+ | Primary database |
| Cache | Redis | 7+ | Caching & sessions |
| Queue | BullMQ | 4+ | Background jobs |
| Storage | MinIO / S3 | Latest | File storage |
| Reverse Proxy | Nginx | 1.25+ | TLS, rate limiting |
| Container | Docker | 24+ | Containerization |
| Container | Docker Compose | 2+ | Orchestration |

---

## 2. Backend Stack

### 2.1 NestJS (API Framework)

**Why NestJS:**
- Enforced modular architecture
- Built-in dependency injection
- Native support for guards, interceptors, pipes
- WebSocket support for real-time features
- Microservices transport layer (future use)
- TypeScript-first design
- Enterprise-grade patterns

**Key Dependencies:**
```json
{
  "@nestjs/core": "^10.0.0",
  "@nestjs/common": "^10.0.0",
  "@nestjs/platform-express": "^10.0.0",
  "@nestjs/jwt": "^10.0.0",
  "@nestjs/passport": "^10.0.0",
  "@nestjs/bullmq": "^10.0.0",
  "@nestjs/config": "^3.0.0",
  "@nestjs/swagger": "^7.0.0",
  "@prisma/client": "^5.0.0",
  "class-validator": "^0.14.0",
  "class-transformer": "^0.5.0",
  "argon2": "^0.31.0",
  "passport": "^0.7.0",
  "passport-jwt": "^4.0.1",
  "pino": "^8.0.0",
  "pino-http": "^8.0.0"
}
```

### 2.2 Prisma (ORM)

**Why Prisma:**
- Schema-first approach
- Type-safe database queries
- Automatic migration generation
- PostgreSQL native support
- Transaction support
- Seed script support

**Schema Location:** `backend/prisma/schema.prisma`

**Migration Command:**
```bash
npx prisma migrate dev --name <migration_name>
npx prisma migrate deploy
```

### 2.3 Authentication

| Component | Technology | Details |
|-----------|------------|---------|
| Password Hashing | Argon2id | Memory-hard, resistant to GPU attacks |
| Access Tokens | JWT | 15-minute expiry |
| Refresh Tokens | Opaque tokens | Stored in Redis + database |
| Session Management | JWT + refresh rotation | Secure, stateless |
| Account Lockout | Redis counter | 5 failed attempts = 30min lockout |

### 2.4 Validation

**Backend Validation Pipeline:**
```text
Request → Pipe (Zod/ClassValidator) → DTO → Controller → Service
```

**Validation Rules:**
- Input validation at controller level
- Business rule validation at service level
- Database constraints at schema level
- All三层 validation is mandatory

---

## 3. Frontend Stack

### 3.1 Next.js (App Router)

**Why Next.js:**
- Server-side rendering for Persian SEO
- Built-in i18n routing
- App Router with React Server Components
- Image optimization
- API routes for BFF pattern
- Static generation where possible

**Key Dependencies:**
```json
{
  "next": "^14.0.0",
  "react": "^18.0.0",
  "react-dom": "^18.0.0",
  "@tanstack/react-query": "^5.0.0",
  "zod": "^3.0.0",
  "next-intl": "^3.0.0",
  "axios": "^1.6.0",
  "react-hook-form": "^7.0.0",
  "@hookform/resolvers": "^3.0.0",
  "date-fns": "^3.0.0",
  "recharts": "^2.0.0"
}
```

### 3.2 Tailwind CSS + shadcn/ui

**Why Tailwind + shadcn:**
- Utility-first CSS for RTL/LTR support
- Logical properties (ms-*, me-*, ps-*, pe-*)
- shadcn provides accessible, customizable primitives
- No runtime CSS-in-JS overhead
- Works with Server Components

**RTL Support Strategy:**
```css
/* Tailwind logical properties */
margin-inline-start: 1rem;  /* ms-1 */
margin-inline-end: 1rem;    /* me-1 */
padding-inline-start: 1rem; /* ps-1 */
padding-inline-end: 1rem;   /* pe-1 */
```

### 3.3 State Management

| State Type | Solution | Purpose |
|------------|----------|---------|
| Server State | TanStack Query | API data, caching, revalidation |
| Form State | React Hook Form | Form handling + validation |
| UI State | React useState/useContext | Modals, drawers, toggles |
| Global State | Zustand (if needed) | Complex cross-cutting state |

### 3.4 Internationalization

**File Structure:**
```text
frontend/messages/
├── fa.json    # Persian (default)
└── en.json    # English
```

**Implementation:**
- `next-intl` for routing and translations
- Lazy loading per locale
- Date/number formatting per locale
- No hardcoded user-facing text

---

## 4. Database Stack

### 4.1 PostgreSQL

**Why PostgreSQL:**
- ACID compliance for financial data
- JSONB for flexible product attributes
- Row-Level Security for multi-tenancy
- Native recursive CTEs for category hierarchy
- Full-text search for product catalog
- Materialized views for reporting
- Mature ecosystem

**Configuration:**
```text
Version: 16+
Extensions:
  - ltree (category hierarchy)
  - pg_trgm (fuzzy search)
  - uuid-ossp (UUID generation)
```

**Connection Pool:** Prisma connection pooling (default: 10 connections)

### 4.2 Redis

**Why Redis:**
- In-memory performance for caching
- Built-in data structures for rate limiting
- Pub/Sub for real-time features
- persistence options (AOF/RDB)

**Use Cases:**
| Use Case | Data Structure | TTL |
|----------|---------------|-----|
| Session store | String (JSON) | 15min |
| Rate limiting | Sorted Set | 1min |
| Permission cache | Hash | 1hr |
| Dashboard cache | String (JSON) | 5min |
| Job queue | Stream (BullMQ) | Persistent |
| Account lockout | String | 30min |

---

## 5. Queue System

### 5.1 BullMQ

**Why BullMQ:**
- Redis-based (no new infrastructure)
- Job priorities and delays
- Retry logic with exponential backoff
- Job progress tracking
- Flow system for chained jobs
- NestJS integration via @nestjs/bullmq

**Job Categories:**
| Queue | Jobs | Priority |
|-------|------|----------|
| notifications | email, sms, push | Normal |
| invoices | pdf-generation, export | Normal |
| reports | excel-export, large-reports | Low |
| payments | webhook-processing, verification | High |
| imports | data-import, bulk-operations | Low |
| images | resize, optimize | Low |

---

## 6. File Storage

### 6.1 S3-Compatible Storage

**Why S3/MinIO:**
- Industry standard for object storage
- MinIO for development (self-hosted, S3-compatible)
- AWS S3 for production (or any S3-compatible provider)
- Scalable, durable, available

**Storage Structure:**
```text
storage/
├── tenants/
│   └── {org_id}/
│       ├── factories/{factory_id}/
│       │   ├── docs/
│       │   └── logo/
│       ├── stores/{store_id}/
│       │   └── docs/
│       ├── products/{product_id}/
│       │   ├── images/
│       │   └── catalogs/
│       ├── invoices/{invoice_id}/
│       └── tickets/{ticket_id}/
│           └── attachments/
├── users/{user_id}/
│   └── avatar/
└── exports/{job_id}/
```

**File Validation Rules:**
- Max size: 10MB (configurable per type)
- Allowed types: jpg, png, pdf, xlsx, docx
- MIME type verification
- No executable files
- Virus scanning (future)

---

## 7. Development Tools

### 7.1 Backend Development

| Tool | Purpose |
|------|---------|
| TypeScript | Type safety |
| ESLint | Code linting |
| Prettier | Code formatting |
| Jest | Unit testing |
| Supertest | API testing |
| Prisma Studio | Database GUI |

### 7.2 Frontend Development

| Tool | Purpose |
|------|---------|
| TypeScript | Type safety |
| ESLint | Code linting |
| Prettier | Code formatting |
| Vitest | Unit testing |
| Playwright | E2E testing |
| Storybook | Component development |

### 7.3 Infrastructure

| Tool | Purpose |
|------|---------|
| Docker | Containerization |
| Docker Compose | Local development |
| Nginx | Reverse proxy |
| Git | Version control |
| GitHub Actions | CI/CD |

---

## 8. Package Manager

**Decision:** pnpm

**Why pnpm:**
- Faster than npm/yarn
- Strict dependency resolution
- Disk space efficient (content-addressable storage)
- Workspace support for monorepo

---

## 9. Version Control

**Branch Strategy:**
```text
main          # Production-ready code
├── develop   # Integration branch
├── feature/* # Feature branches
├── bugfix/*  # Bug fixes
└── hotfix/*  # Emergency fixes
```

**Commit Convention:**
```text
feat: add product catalog API
fix: resolve order status transition bug
docs: update API documentation
refactor: extract pricing service
test: add payment verification tests
chore: update dependencies
```

---

## 10. Environment Configuration

### 10.1 Environment Files

```text
.env                # Local development (git-ignored)
.env.example        # Template (committed)
.env.production     # Production overrides
```

### 10.2 Required Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/b2b

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d

# S3/MinIO
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=b2b-storage

# App
APP_URL=http://localhost:3000
API_URL=http://localhost:4000

# Email
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=

# SMS (Future)
SMS_PROVIDER=
SMS_API_KEY=
```

---

## 11. API Documentation

**Tool:** Swagger (OpenAPI 3.0)

**Endpoint:** `/api/docs`

**Features:**
- Auto-generated from NestJS decorators
- Request/response schemas
- Authentication indicators
- Example requests
- Try-it-out functionality

---

## 12. Testing Strategy

### 12.1 Backend Tests

| Test Type | Tool | Coverage Target |
|-----------|------|-----------------|
| Unit Tests | Jest | 80%+ |
| Integration Tests | Jest + Supertest | Critical paths |
| API Tests | Supertest | All endpoints |
| E2E Tests | Playwright | User journeys |

### 12.2 Frontend Tests

| Test Type | Tool | Coverage Target |
|-----------|------|-----------------|
| Unit Tests | Vitest | 70%+ |
| Component Tests | Testing Library | UI components |
| E2E Tests | Playwright | Critical flows |

---

## 13. Performance Optimization

### 13.1 Backend
- Database indexing on frequently queried fields
- Query optimization (avoid N+1)
- Connection pooling
- Response compression
- Redis caching for hot data
- Background jobs for long operations

### 13.2 Frontend
- Next.js static generation where possible
- Image optimization (next/image)
- Code splitting
- Lazy loading
- TanStack Query caching
- Optimistic updates

---

## 14. Security Dependencies

```json
{
  "helmet": "^7.0.0",
  "cors": "^2.8.5",
  "express-rate-limit": "^7.0.0",
  "argon2": "^0.31.0",
  "class-validator": "^0.14.0"
}
```

---

*This document is the authoritative technology stack reference for the B2B platform.*
