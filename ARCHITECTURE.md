# ARCHITECTURE.md — B2B Platform

**Project:** B2B Commerce & Sales Platform  
**Status:** Phase 01 — System Architecture & Technical Foundation  
**Last Updated:** 2026-07-22

---

## 1. System Overview

The B2B platform is a multi-tenant commerce system connecting factories, stores, sales visitors, and support agents. The architecture follows a **modular monolith** pattern with clear separation of concerns.

```text
                         ┌─────────────────────────┐
                         │      WEB CLIENTS        │
                         │                         │
                         │ Factory │ Store         │
                         │ Visitor │ Support       │
                         │ Admin   │ Finance       │
                         └────────────┬────────────┘
                                      │
                                  HTTPS / API
                                      │
                                      ▼
                         ┌─────────────────────────┐
                         │       API / BACKEND      │
                         │     MODULAR MONOLITH     │
                         │        (NestJS)          │
                         └────────────┬────────────┘
                                      │
          ┌───────────────────────────┼───────────────────────────┐
          │                           │                           │
          ▼                           ▼                           ▼
      PostgreSQL                    Redis                   S3 Storage
      Primary DB                    Cache                   Files & Assets
          │                           │                           │
          └───────────────────────────┼───────────────────────────┘
                                      │
                    ┌─────────────────┴─────────────────┐
                    ▼                                   ▼
             Background Jobs                       Notification Services
             BullMQ Workers                        Email / SMS / Push
```

---

## 2. Architecture Principles

| Principle | Description |
|-----------|-------------|
| Modular Monolith | Single deployment unit with isolated business modules |
| Separation of Concerns | Presentation → Application → Domain → Infrastructure |
| Domain-Driven Design | Each business domain is self-contained |
| API-First | Backend provides clean REST APIs for future mobile clients |
| Multi-Tenant Isolation | Every query respects tenant, ownership, role, permission |
| Financial Immutability | Financial records are append-only with adjustment records |
| Security by Default | All permissions checked server-side, never trusted from client |

---

## 3. Layer Architecture

```text
┌─────────────────────────────────────────────────────┐
│                 PRESENTATION LAYER                   │
│            (Next.js Frontend + Admin Panel)          │
└─────────────────────────┬───────────────────────────┘
                          │ REST API
                          ▼
┌─────────────────────────────────────────────────────┐
│                 APPLICATION LAYER                    │
│           (NestJS Controllers + DTOs)                │
│         Thin controllers, input validation           │
└─────────────────────────┬───────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│                   DOMAIN LAYER                      │
│          (Services + Business Logic)                 │
│      Core business rules, state machines             │
└─────────────────────────┬───────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│               INFRASTRUCTURE LAYER                  │
│     (Prisma ORM + Redis + S3 + Queue + Email)        │
│         External integrations, data access           │
└─────────────────────────────────────────────────────┘
```

---

## 4. Module Architecture

Each business domain is an isolated NestJS module:

```text
backend/src/modules/
├── auth/               # Authentication & identity
├── users/              # User management
├── organizations/      # Multi-tenant organizations
├── factories/          # Factory management
├── stores/             # Store/retailer management
├── visitors/           # Sales representatives
├── categories/         # Product categories (hierarchical)
├── products/           # Product catalog
├── pricing/            # Price lists & rules
├── cart/               # Shopping cart
├── orders/             # Order management & state machine
├── invoices/           # Invoice generation & lifecycle
├── payments/           # Payment processing & verification
├── settlements/        # Financial settlements
├── inventory/          # Stock & warehouse management
├── shipping/           # Shipping & delivery tracking
├── crm/                # Customer relationship management
├── support/            # Ticket system
├── notifications/      # Multi-channel notifications
├── reports/            # Analytics & reporting
└── admin/              # Admin control center
```

Each module contains:
```text
module/
├── module.ts           # NestJS module definition
├── controller.ts       # HTTP handlers (thin)
├── service.ts          # Business logic
├── dto/                # Data transfer objects
├── entities/           # Domain entities
├── validators/         # Custom validators
└── exceptions/         # Module-specific errors
```

---

## 5. Core Services

### 5.1 Authentication Service
- JWT access tokens (15min expiry)
- Refresh token rotation
- Password hashing (Argon2id)
- Account lockout on failed attempts
- Email/phone verification

### 5.2 Authorization Service (RBAC)
- Centralized permission system
- Role-based access control
- Permission guards on every controller
- Tenant-scoped permissions

### 5.3 Multi-Tenant Service
- Tenant context extraction from JWT
- Query interceptor for tenant filtering
- Data isolation enforcement
- Organization membership management

### 5.4 Audit Service
- Append-only audit log
- Captures: user, action, resource, old/new values, IP, timestamp
- Non-deletable audit records
- Structured logging integration

### 5.5 File Storage Service
- S3-compatible interface
- File validation (type, MIME, size, extension)
- Tenant-scoped storage paths
- Presigned URL generation for uploads

### 5.6 Notification Service
- Event-driven architecture
- Multi-channel: In-App, Email, SMS, Push
- Background job processing via BullMQ
- User notification preferences

### 5.7 Queue Service (BullMQ)
- Job prioritization
- Retry logic with backoff
- Delayed jobs for scheduled tasks
- Job progress tracking
- Flow system for chained operations

---

## 6. Data Flow

### 6.1 Order Creation Flow
```text
Store adds to cart
    │
    ▼
Cart validation (stock, pricing, permissions)
    │
    ▼
Checkout request
    │
    ▼
Order creation (server calculates totals)
    │
    ▼
Order status: PENDING
    │
    ▼
Factory notification (BullMQ)
    │
    ▼
Factory confirms order
    │
    ▼
Order status: CONFIRMED → PROCESSING
    │
    ▼
Invoice generation
    │
    ▼
Payment processing
    │
    ▼
Shipping & delivery
    │
    ▼
Order status: COMPLETED
```

### 6.2 Payment Verification Flow
```text
Payment submitted
    │
    ▼
Payment record created (PENDING)
    │
    ▼
Verification queue
    │
    ▼
Support agent / system verifies
    │
    ├── VERIFIED → Update invoice balance
    │
    └── REJECTED → Notification to user
```

---

## 7. Security Architecture

```text
┌─────────────────────────────────────────────┐
│              SECURITY LAYERS                 │
├─────────────────────────────────────────────┤
│ 1. HTTPS / TLS termination (Nginx)          │
│ 2. Rate limiting (Nginx + Redis)            │
│ 3. CORS configuration                       │
│ 4. CSRF protection                          │
│ 5. Input validation (Zod)                   │
│ 6. Authentication (JWT + Refresh)           │
│ 7. Authorization (RBAC Guards)              │
│ 8. Multi-tenant isolation                   │
│ 9. SQL injection prevention (Prisma ORM)    │
│ 10. XSS protection (Content Security)       │
│ 11. Audit logging                           │
│ 12. Secret management (env vars)            │
└─────────────────────────────────────────────┘
```

---

## 8. Deployment Architecture

### Initial Deployment (Single Server)
```text
INTERNET
    │
    ▼
FIREWALL
    │
    ▼
NGINX (Reverse Proxy)
    │
 ┌──┴──────────────────────┐
 ▼                         ▼
WEB CLIENT              API SERVER (NestJS)
                              │
                  ┌───────────┼───────────┐
                  ▼           ▼           ▼
             PostgreSQL     Redis     MinIO/S3
                  │           │
                  └───────────┼───────────┘
                              │
                              ▼
                         WORKER PROCESS
                         (BullMQ)
                              │
                              ▼
                    EMAIL / SMS / PAYMENT GATEWAY
```

### Target: 1000 Concurrent Users

### Future Scale (When Needed)
```text
                    LOAD BALANCER
                          │
             ┌────────────┼────────────┐
             ▼            ▼            ▼
           API 1        API 2        API 3
             └────────────┼────────────┘
                          ▼
                     PostgreSQL
                          │
                    Read Replica
```

---

## 9. Error Handling Strategy

### Backend Error Response
```json
{
  "success": false,
  "data": null,
  "message": "Something went wrong",
  "errors": [
    {
      "code": "VALIDATION_ERROR",
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### Error Categories
| Category | HTTP Status | Example |
|----------|-------------|---------|
| Validation | 400 | Invalid input |
| Authentication | 401 | Missing/invalid token |
| Authorization | 403 | Insufficient permissions |
| Not Found | 404 | Resource doesn't exist |
| Conflict | 409 | Duplicate email |
| Business Rule | 422 | Order cannot be cancelled |
| Rate Limit | 429 | Too many requests |
| Server Error | 500 | Internal failure |

### Error Logging
- Structured JSON logging (Pino)
- Includes: timestamp, request ID, user ID, action, error
- Never logs: passwords, tokens, secrets, card data

---

## 10. Caching Strategy

| Data | Cache Location | TTL | Invalidation |
|------|---------------|-----|--------------|
| User sessions | Redis | 15min | On logout |
| Dashboard stats | Redis | 5min | On data change |
| Product catalog | Redis | 10min | On product update |
| Permission matrix | Redis | 1hr | On role change |
| Rate limit counters | Redis | 1min | Automatic |

**Rule:** PostgreSQL is always the source of truth. Redis is read-through cache only.

---

## 11. Internationalization

```text
Frontend i18n:
├── next-intl (routing + translations)
├── Translation files:
│   ├── messages/fa.json (Persian - default)
│   └── messages/en.json (English)
├── RTL/LTR layout support via Tailwind logical properties
└── Date/number formatting per locale

Backend i18n:
├── Error messages in both languages
├── Validation messages per locale
└── Email/notification templates per language
```

---

## 12. Monitoring & Observability

```text
┌─────────────────────────────────────────┐
│           OBSERVABILITY STACK            │
├─────────────────────────────────────────┤
│ Logs:      Pino → structured JSON       │
│ Metrics:   Prometheus endpoints         │
│ Dashboards: Grafana                     │
│ Health:    /health endpoint             │
│ Errors:    Sentry integration           │
│ Uptime:    External monitoring          │
└─────────────────────────────────────────┘
```

### Health Check Endpoint
```json
GET /health
{
  "status": "ok",
  "services": {
    "database": "connected",
    "redis": "connected",
    "storage": "connected"
  },
  "uptime": 123456
}
```

---

## 13. Performance Targets

| Metric | Target |
|--------|--------|
| API response time (p95) | < 200ms |
| API response time (p99) | < 500ms |
| Page load time | < 2s |
| Time to Interactive | < 3s |
| Database query (p95) | < 50ms |
| Concurrent users | 1000+ |
| Uptime | 99.9% |

---

## 14. Technology Stack Summary

| Component | Technology | Reason |
|-----------|------------|--------|
| Backend | NestJS + TypeScript | Modular, type-safe, enterprise-grade |
| Frontend | Next.js + React + TypeScript | SSR, i18n, App Router |
| CSS | Tailwind CSS + shadcn/ui | RTL support, accessible components |
| ORM | Prisma | Schema-first, type-safe, migrations |
| Database | PostgreSQL | ACID, JSONB, RLS, mature |
| Cache | Redis | Sessions, rate limiting, queues |
| Queue | BullMQ | Redis-based, job priorities, retries |
| File Storage | S3-compatible (MinIO dev) | Scalable, industry standard |
| API | REST (versioned /api/v1/) | Simple, cacheable, mobile-ready |
| Auth | JWT + Refresh Tokens | Stateless, secure, scalable |
| Container | Docker + Docker Compose | Consistent environments |
| Reverse Proxy | Nginx | TLS, rate limiting, security |
| Logging | Pino | Structured, fast, JSON |
| Validation | Zod | Schema-based, type inference |

---

*This document is the authoritative architecture reference for the B2B platform.*
