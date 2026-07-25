# ARCHITECTURE-DECISIONS.md — B2B Platform

**Project:** B2B Commerce & Sales Platform  
**Status:** Phase 01 — System Architecture & Technical Foundation  
**Last Updated:** 2026-07-22

---

## ADR-001: Modular Monolith over Microservices

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The B2B platform needs a scalable architecture that supports multiple business domains (factories, stores, orders, payments, etc.) while remaining maintainable for a small development team.

### Decision
Adopt a **modular monolith** architecture with strict module boundaries.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Modular Monolith | Simple deployment, easy debugging, fast development | Scaling limits, single point of failure |
| Microservices | Independent scaling, fault isolation, team autonomy | Operational complexity, network overhead, distributed transactions |
| Serverless | Auto-scaling, pay-per-use | Cold starts, vendor lockout, complex debugging |

### Rationale
- AGENTS.md §35: "Avoid unnecessary microservices unless there is a real business or technical reason"
- Small team initially (1-3 developers)
- Target: 1000 concurrent users (doesn't require microservices)
- Module boundaries allow future extraction to microservices if needed
- Single database simplifies transactions and data consistency

### Consequences
- Easier development and debugging
- Simpler deployment pipeline
- Must enforce strict module boundaries to prevent spaghetti code
- Future migration to microservices requires extracting modules

---

## ADR-002: PostgreSQL as Primary Database

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform requires a reliable, ACID-compliant database for financial transactions, multi-tenant data isolation, and complex queries.

### Decision
Use **PostgreSQL 16+** as the primary database.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| PostgreSQL | ACID, JSONB, RLS, mature ecosystem | Steeper learning curve than MySQL |
| MySQL | Popular, easy setup | Weaker JSONB, no RLS, weaker financial data handling |
| MongoDB | Flexible schema, horizontal scaling | No ACID transactions, no relational integrity |
| SQLite | Simple, embedded | No concurrent writes, no multi-user support |

### Rationale
- DESIGN.md explicitly recommends PostgreSQL
- ACID compliance for financial operations (AGENTS.md §15)
- Row-Level Security for multi-tenancy
- JSONB for flexible product attributes
- Native recursive CTEs for category hierarchy
- Full-text search for product catalog
- Materialized views for reporting

### Consequences
- Strong data integrity for financial records
- Complex queries possible (window functions, CTEs)
- Requires PostgreSQL-specific features (ltree, pg_trgm)
- Backup and recovery strategy needed

---

## ADR-003: Redis for Caching and Queues

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs fast caching for sessions, rate limiting, and background job processing.

### Decision
Use **Redis 7+** for caching, sessions, and as the queue backend (BullMQ).

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Redis | In-memory speed, data structures, pub/sub | Memory limits, persistence complexity |
| Memcached | Simple, fast | No data structures, no persistence |
| RabbitMQ | Mature queue system | Separate infrastructure, more complex |
| Kafka | High throughput, event sourcing | Overkill for this scale |

### Rationale
- DESIGN.md explicitly recommends Redis
- Single infrastructure for multiple use cases (caching + queues)
- BullMQ runs on Redis (no new infrastructure)
- Native support for rate limiting, sessions, distributed locks
- Good NestJS integration

### Consequences
- Redis must not be source of truth for financial data
- Need backup strategy for Redis data
- Memory monitoring required
- Single point of failure (can be mitigated with Redis Sentinel)

---

## ADR-004: NestJS for Backend Framework

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The backend needs a framework that enforces modular architecture, supports TypeScript, and provides enterprise-grade patterns.

### Decision
Use **NestJS 10+** as the backend API framework.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| NestJS | Modular, DI, TypeScript, enterprise patterns | Steeper learning curve than Express |
| Express | Simple, flexible, huge ecosystem | No built-in modularity, less structure |
| Fastify | Fast, schema-based validation | Less mature ecosystem than Express |
| AdonisJS | Full-stack, opinionated | Smaller community than NestJS |

### Rationale
- DESIGN.md explicitly recommends NestJS
- Enforces modular architecture (AGENTS.md §7)
- Built-in dependency injection maps to clean architecture
- Native guards, interceptors, pipes for auth, RBAC, audit
- WebSocket support for real-time notifications
- Microservices transport layer available if needed

### Consequences
- Team must learn NestJS patterns
- More boilerplate than Express
- Clear module boundaries enforced by framework
- Easy to add microservices later if needed

---

## ADR-005: Next.js for Frontend Framework

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The frontend needs to support Persian/RTL, SEO, and provide a fast, responsive user experience.

### Decision
Use **Next.js 14+ (App Router)** as the frontend framework.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Next.js | SSR, i18n, App Router, SEO | Complexity, learning curve |
| Vite + React | Fast dev, simple setup | No SSR, manual i18n setup |
| Nuxt (Vue) | SSR, i18n, Vue ecosystem | Vue vs React team preference |
| Angular | Enterprise, TypeScript | Heavier, steeper learning curve |

### Rationale
- DESIGN.md explicitly recommends Next.js
- Server-side rendering for Persian SEO
- Built-in i18n routing support
- App Router with React Server Components
- Image optimization (next/image)
- API routes for BFF pattern if needed
- Strong React ecosystem

### Consequences
- Team must learn Next.js patterns
- Server Components vs Client Components decisions
- Deployment to Vercel or self-hosted
- Need to handle RTL/LTR in layout

---

## ADR-006: REST API over GraphQL

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The API needs to support web and future mobile clients with predictable, cacheable endpoints.

### Decision
Use **REST API** with versioning (`/api/v1/`).

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| REST | Simple, cacheable, HTTP semantics | Over-fetching, multiple requests |
| GraphQL | Flexible queries, single endpoint | Complex caching, no HTTP status codes |
| gRPC | Fast, typed, streaming | Browser support, debugging complexity |

### Rationale
- DESIGN.md explicitly defines REST endpoints
- AGENTS.md §13 defines REST response format
- Simpler caching strategy (HTTP caching)
- Financial operations need clear HTTP semantics (PATCH/POST with status codes)
- File uploads native with multipart
- Rate limiting per endpoint straightforward
- More common in Persian dev market

### Consequences
- Consistent response format required
- Versioning strategy needed (/api/v1/, /api/v2/)
- Pagination for list endpoints
- May need BFF pattern for complex frontend queries

---

## ADR-007: Prisma as ORM

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The backend needs a type-safe ORM that supports PostgreSQL, migrations, and follows a schema-first approach.

### Decision
Use **Prisma 5+** as the ORM.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Prisma | Schema-first, type-safe, migrations | Limited raw SQL, learning curve |
| TypeORM | Active Record pattern, decorators | Less type safety, migration issues |
| Drizzle | Lightweight, SQL-like | Newer, smaller ecosystem |
| Knex | Flexible, query builder | Not a full ORM, more boilerplate |

### Rationale
- Schema-first approach aligns with DESIGN.md §36 (explicit table listing)
- Type-safe queries prevent runtime database errors
- Migration system satisfies AGENTS.md §9 (mandatory migrations)
- PostgreSQL native support with full transaction control
- Seed scripts for dev/test environments
- Good documentation and community

### Consequences
- Schema is single source of truth
- Migrations must be generated and reviewed
- Raw SQL available when needed
- Prisma Client generated from schema

---

## ADR-008: JWT + Refresh Token Authentication

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs secure, stateless authentication that supports multi-tenant access and refresh token rotation.

### Decision
Use **JWT access tokens (15min) + opaque refresh tokens** stored in Redis.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| JWT + Refresh | Stateless, scalable, secure | Token revocation complexity |
| Session-based | Simple revocation | Server-side storage, scaling issues |
| OAuth2 only | Federated identity | Complexity, external dependency |

### Rationale
- DESIGN.md §10 defines authentication requirements
- JWT for stateless API authentication
- Refresh tokens for long-lived sessions
- Redis for refresh token storage (fast lookup)
- Token rotation for security
- Multi-tenant support via JWT claims

### Consequences
- JWT must include tenant/organization ID
- Refresh token rotation required
- Token revocation via Redis blacklist
- Short-lived access tokens (15min)

---

## ADR-009: Multi-Tenant via Organization ID Column

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform supports multiple organizations (factories, stores) with strict data isolation.

### Decision
Use **shared database, shared schema** with `organization_id` foreign key on all business tables.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Shared DB + Column | Simple, cost-effective, easy queries | Must filter every query |
| Schema-per-tenant | Strong isolation | Complex migrations, more storage |
| Database-per-tenant | Maximum isolation | Expensive, complex management |

### Rationale
- DESIGN.md §8 defines multi-tenant architecture
- AGENTS.md §10 requires tenant isolation
- Simpler to operate for 1000 concurrent users
- All queries must include `organization_id` filter
- Row-Level Security can be added as defense-in-depth
- Easy to implement with Prisma middleware

### Consequences
- Every query must filter by `organization_id`
- Prisma middleware for automatic tenant filtering
- Indexes on `organization_id` for performance
- Can add RLS later for defense-in-depth

---

## ADR-010: S3-Compatible File Storage

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs to store documents, images, catalogs, and exports.

### Decision
Use **S3-compatible object storage** (MinIO for dev, AWS S3 for production).

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| S3/MinIO | Industry standard, scalable, durable | Complexity, cost |
| Local filesystem | Simple, fast | Not scalable, backup complexity |
| Cloudinary | Image optimization, CDN | Vendor lockout, cost |
| GridFS (MongoDB) | Integrated with MongoDB | Not using MongoDB |

### Rationale
- DESIGN.md §4 recommends S3-compatible storage
- AGENTS.md §20 requires file validation
- MinIO for development (self-hosted, S3-compatible)
- AWS S3 for production (or any S3-compatible provider)
- Scalable, durable, available
- No large binary files in PostgreSQL (DESIGN.md §4)

### Consequences
- File validation service required
- Tenant-scoped storage paths
- Presigned URLs for uploads
- CDN integration for production

---

## ADR-011: BullMQ for Background Jobs

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs background job processing for emails, PDF generation, exports, and other long-running tasks.

### Decision
Use **BullMQ** (Redis-based) for background job processing.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| BullMQ | Redis-based, priorities, retries | Redis dependency |
| Agenda | MongoDB-based | Separate infrastructure |
| Bee-Queue | Simple, fast | Less features than BullMQ |
| Custom queue | Full control | Maintenance overhead |

### Rationale
- DESIGN.md §4 recommends background workers
- AGENTS.md §30 defines background job requirements
- Redis-based (no new infrastructure)
- Job priorities, retries, delays built-in
- Job progress tracking for long operations
- Flow system for chained jobs
- Good NestJS integration via @nestjs/bullmq

### Consequences
- Redis must be available for job processing
- Job monitoring dashboard needed
- Retry logic with exponential backoff
- Job progress tracking for user feedback

---

## ADR-012: Zod for Validation

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs consistent validation on both frontend and backend.

### Decision
Use **Zod** for schema validation on both backend and frontend.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Zod | Type inference, runtime validation, shared schemas | Learning curve |
| Joi | Mature, widely used | No TypeScript inference |
| class-validator | Decorator-based | Tightly coupled to classes |
| Yup | Simple API | Less type inference than Zod |

### Rationale
- DESIGN.md §4 recommends Zod
- Type inference from schema (no duplicate types)
- Shared validation rules between frontend and backend
- Runtime validation for API requests
- TypeScript-first design
- Good integration with NestJS and React Hook Form

### Consequences
- Single source of truth for validation
- Shared schemas possible between frontend/backend
- Better developer experience with type inference
- Need to integrate with NestJS pipes

---

## ADR-013: pnpm as Package Manager

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The monorepo needs a fast, efficient package manager.

### Decision
Use **pnpm** as the package manager.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| pnpm | Fast, strict, disk-efficient | Less common than npm |
| npm | Default, widely used | Slow, phantom dependencies |
| yarn | Fast, workspaces | v1 maintenance mode, v2+ changes |

### Rationale
- Faster than npm/yarn
- Strict dependency resolution (no phantom dependencies)
- Disk space efficient (content-addressable storage)
- Workspace support for monorepo
- Good compatibility with Next.js and NestJS

### Consequences
- Team must install pnpm
- Lock file format different from npm/yarn
- CI/CD must use pnpm
- Better dependency security

---

## ADR-014: Tailwind CSS + shadcn/ui for Frontend Styling

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The frontend needs a styling system that supports RTL/LTR, is fast, and provides accessible components.

### Decision
Use **Tailwind CSS 3+** with **shadcn/ui** component library.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Tailwind + shadcn | RTL support, accessible, customizable | Learning curve |
| Material UI | Comprehensive, Google-backed | Heavier, less customizable |
| Chakra UI | Accessible, themeable | Heavier than Tailwind |
| CSS Modules | Scoped styles | No utility classes, more CSS |

### Rationale
- DESIGN.md §4 recommends Tailwind CSS
- shadcn provides accessible, customizable primitives
- RTL/LTR support via Tailwind logical properties (ms-*, me-*, ps-*, pe-*)
- Utility-first approach scales well
- No runtime CSS-in-JS overhead
- Works with Server Components
- shadcn components can be copied and customized

### Consequences
- Team must learn Tailwind classes
- RTL/LTR requires logical properties
- shadcn components need to be added to project
- Build output optimized (no unused CSS)

---

## ADR-015: Docker for Development and Deployment

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs consistent development environments and reliable deployment.

### Decision
Use **Docker + Docker Compose** for development and deployment.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Docker Compose | Simple, consistent, local dev | Single-server limitation |
| Kubernetes | Scalable, production-grade | Complexity, overkill for initial scale |
| Vagrant | VM-based isolation | Heavier than Docker |
| Bare metal | Full control | Environment inconsistencies |

### Rationale
- DESIGN.md §4 recommends Docker
- Consistent development environments
- docker-compose.yml for local development
- Docker Compose for initial production deployment
- Can migrate to Kubernetes later if needed
- Simple to set up and use

### Consequences
- Team must learn Docker basics
- Docker Compose for multi-service development
- Dockerfiles needed for backend and frontend
- Can migrate to Kubernetes later

---

## ADR-016: Nginx as Reverse Proxy

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs TLS termination, rate limiting, and security headers.

### Decision
Use **Nginx** as the reverse proxy.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Nginx | Mature, fast, configurable | Configuration complexity |
| Caddy | Automatic HTTPS, simple | Less mature than Nginx |
| Traefik | Docker integration | More complex for simple setups |
| HAProxy | High performance | Steeper learning curve |

### Rationale
- DESIGN.md §4 recommends Nginx
- TLS termination
- Rate limiting (Redis-backed)
- Security headers
- Static asset serving
- Request routing
- Well-documented, widely used

### Consequences
- Nginx configuration needed
- SSL certificates required
- Rate limiting configuration
- Security headers configuration

---

## ADR-017: Pino for Structured Logging

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs structured logging that helps diagnose problems without exposing sensitive data.

### Decision
Use **Pino** for structured JSON logging.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Pino | Fast, structured, JSON | Different API than Winston |
| Winston | Popular, transport system | Slower than Pino |
| Bunyan | Structured, JSON | Less maintained |

### Rationale
- AGENTS.md §21 defines logging requirements
- Structured JSON logging for machine parsing
- Fast (important for high-throughput)
- Safe logging (no sensitive data exposure)
- Request ID, user ID, action logging
- Easy integration with NestJS

### Consequences
- Log format must be consistent
- Sensitive data must never be logged
- Log levels: error, warn, info, debug
- External log aggregation recommended

---

## ADR-018: Jest for Backend Testing

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The backend needs a testing framework for unit, integration, and API tests.

### Decision
Use **Jest** for backend testing.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Jest | Full-featured, fast, mocking | Memory usage for large suites |
| Vitest | Fast, Vite-based | Newer, less mature |
| Mocha | Flexible, simple | Needs more setup |

### Rationale
- NestJS default testing framework
- Built-in mocking, assertions, coverage
- Fast execution
- Good TypeScript support
- Snapshot testing available
- Wide community support

### Consequences**
- Test files: `*.spec.ts` or `*.test.ts`
- Coverage target: 80%+
- Mock external dependencies
- Integration tests with Supertest

---

## ADR-019: Vitest for Frontend Testing

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The frontend needs a fast testing framework for unit and component tests.

### Decision
Use **Vitest** for frontend testing.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Vitest | Fast, Vite-based, Jest-compatible | Newer ecosystem |
| Jest | Mature, full-features | Slower with Vite |
| Cypress | E2E testing | Not for unit tests |

### Rationale
- Fast with Vite
- Jest-compatible API (easy migration)
- Native ESM support
- Fast HMR for tests
- Good React component testing

### Consequences
- Test files: `*.test.tsx` or `*.spec.tsx`
- Coverage target: 70%+
- Component testing with Testing Library
- E2E tests with Playwright

---

## ADR-020: Soft Delete for Business Data

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs to preserve historical data while allowing "deletion" of records.

### Decision
Use **soft delete** (`deleted_at` timestamp) for all important business data.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Soft delete | Preserves history, reversible | Query complexity, storage |
| Hard delete | Simple, space-efficient | Data loss, no audit trail |
| Archive table | Clean main table | Complex migration |

### Rationale
- AGENTS.md §9: "Use Soft Delete for important business data"
- AGENTS.md §9: "Never permanently delete financial records"
- Preserves historical data
- Allows recovery from accidental deletion
- Audit trail maintained
- Prisma middleware for automatic filtering

### Consequences
- `deleted_at` column on all business tables
- Queries must filter out soft-deleted records
- Prisma middleware for automatic filtering
- Storage grows over time (need archival strategy)

---

## ADR-021: Append-Only Audit Logs

**Date:** 2026-07-22  
**Status:** Accepted  
**Deciders:** Architecture Team

### Context
The platform needs to track all important operations for security and compliance.

### Decision
Use **append-only audit logs** that cannot be modified or deleted.

### Options Considered
| Option | Pros | Cons |
|--------|------|------|
| Append-only | Immutable, reliable | Storage growth |
| Regular logging | Simple | Can be tampered with |
| Blockchain | Tamper-proof | Overkill complexity |

### Rationale
- AGENTS.md §22 defines audit requirements
- AGENTS.md §22: "Audit logs must not be casually deleted"
- Security and compliance requirement
- Immutable record of all changes
- Old/new values captured
- IP and timestamp recorded

### Consequences
- Audit table must not allow UPDATE/DELETE
- Storage strategy for old audit logs
- Query optimization for audit searches
- Integration with NestJS interceptors

---

## Summary of Decisions

| # | Decision | Choice | Status |
|---|----------|--------|--------|
| ADR-001 | Architecture Pattern | Modular Monolith | Accepted |
| ADR-002 | Primary Database | PostgreSQL | Accepted |
| ADR-003 | Cache & Queue | Redis + BullMQ | Accepted |
| ADR-004 | Backend Framework | NestJS | Accepted |
| ADR-005 | Frontend Framework | Next.js | Accepted |
| ADR-006 | API Style | REST (versioned) | Accepted |
| ADR-007 | ORM | Prisma | Accepted |
| ADR-008 | Authentication | JWT + Refresh Tokens | Accepted |
| ADR-009 | Multi-Tenancy | Organization ID Column | Accepted |
| ADR-010 | File Storage | S3-compatible (MinIO) | Accepted |
| ADR-011 | Background Jobs | BullMQ | Accepted |
| ADR-012 | Validation | Zod | Accepted |
| ADR-013 | Package Manager | pnpm | Accepted |
| ADR-014 | CSS Framework | Tailwind + shadcn/ui | Accepted |
| ADR-015 | Containerization | Docker + Docker Compose | Accepted |
| ADR-016 | Reverse Proxy | Nginx | Accepted |
| ADR-017 | Logging | Pino | Accepted |
| ADR-018 | Backend Testing | Jest | Accepted |
| ADR-019 | Frontend Testing | Vitest | Accepted |
| ADR-020 | Data Deletion | Soft Delete | Accepted |
| ADR-021 | Audit Logs | Append-Only | Accepted |

---

*This document records all major architecture decisions for the B2B platform.*
