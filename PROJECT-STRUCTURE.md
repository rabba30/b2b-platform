# PROJECT-STRUCTURE.md — B2B Platform

**Project:** B2B Commerce & Sales Platform  
**Status:** Phase 01 — System Architecture & Technical Foundation  
**Last Updated:** 2026-07-22

---

## 1. Monorepo Structure

```text
b2b/
├── backend/                    # NestJS API server
├── frontend/                   # Next.js web application
├── admin/                      # Admin panel (future, can be separate app)
├── docker/                     # Docker configurations
├── docs/                       # Project documentation
├── scripts/                    # Utility scripts
├── .github/                    # GitHub Actions workflows
├── .gitignore
├── .env.example
├── docker-compose.yml          # Development environment
├── docker-compose.prod.yml     # Production environment
├── AGENTS.md                   # AI agent rules
├── DESIGN.md                   # Product design document
├── ARCHITECTURE.md             # System architecture
├── TECH-STACK.md               # Technology decisions
├── PROJECT-STRUCTURE.md        # This file
└── ARCHITECTURE-DECISIONS.md   # ADR records
```

---

## 2. Backend Structure

```text
backend/
├── src/
│   ├── main.ts                           # Application entry point
│   ├── app.module.ts                     # Root module
│   ├── app.controller.ts                 # Root controller (health check)
│   │
│   ├── core/                             # Cross-cutting concerns
│   │   ├── auth/                         # Authentication
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── jwt.guard.ts
│   │   │   ├── local.strategy.ts
│   │   │   ├── refresh-token.service.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       ├── register.dto.ts
│   │   │       └── refresh-token.dto.ts
│   │   │
│   │   ├── rbac/                         # Role-Based Access Control
│   │   │   ├── rbac.module.ts
│   │   │   ├── rbac.service.ts
│   │   │   ├── permission.guard.ts
│   │   │   ├── role.guard.ts
│   │   │   ├── permissions.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   │
│   │   ├── tenant/                       # Multi-tenant context
│   │   │   ├── tenant.module.ts
│   │   │   ├── tenant.service.ts
│   │   │   ├── tenant.guard.ts
│   │   │   ├── tenant.interceptor.ts
│   │   │   └── tenant.context.ts
│   │   │
│   │   ├── audit/                        # Audit logging
│   │   │   ├── audit.module.ts
│   │   │   ├── audit.service.ts
│   │   │   ├── audit.interceptor.ts
│   │   │   └── audit-log.entity.ts
│   │   │
│   │   ├── database/                     # Database configuration
│   │   │   ├── database.module.ts
│   │   │   └── prisma.service.ts
│   │   │
│   │   ├── config/                       # Configuration
│   │   │   ├── config.module.ts
│   │   │   ├── app.config.ts
│   │   │   ├── database.config.ts
│   │   │   ├── redis.config.ts
│   │   │   ├── jwt.config.ts
│   │   │   └── s3.config.ts
│   │   │
│   │   ├── logger/                       # Logging
│   │   │   ├── logger.module.ts
│   │   │   ├── logger.service.ts
│   │   │   └── logger.interceptor.ts
│   │   │
│   │   ├── storage/                      # File storage
│   │   │   ├── storage.module.ts
│   │   │   ├── storage.service.ts
│   │   │   └── file-validation.service.ts
│   │   │
│   │   ├── queue/                        # Queue configuration
│   │   │   ├── queue.module.ts
│   │   │   └── queue.providers.ts
│   │   │
│   │   └── common/                       # Shared utilities
│   │       ├── decorators/
│   │       │   ├── current-user.decorator.ts
│   │       │   ├── current-tenant.decorator.ts
│   │       │   └── api-paginated.decorator.ts
│   │       ├── filters/
│   │       │   ├── http-exception.filter.ts
│   │       │   └── all-exceptions.filter.ts
│   │       ├── interceptors/
│   │       │   ├── response-transform.interceptor.ts
│   │       │   └── logging.interceptor.ts
│   │       ├── pipes/
│   │       │   └── validation.pipe.ts
│   │       └── dto/
│   │           ├── pagination.dto.ts
│   │           └── base-response.dto.ts
│   │
│   ├── modules/                          # Business domains
│   │   ├── auth/                         # Authentication (extends core/auth)
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.guard.ts
│   │   │   └── dto/
│   │   │
│   │   ├── users/                        # User management
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── organizations/                # Multi-tenant organizations
│   │   │   ├── organizations.module.ts
│   │   │   ├── organizations.controller.ts
│   │   │   ├── organizations.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── factories/                    # Factory management
│   │   │   ├── factories.module.ts
│   │   │   ├── factories.controller.ts
│   │   │   ├── factories.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── stores/                       # Store/retailer management
│   │   │   ├── stores.module.ts
│   │   │   ├── stores.controller.ts
│   │   │   ├── stores.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── visitors/                     # Sales representatives
│   │   │   ├── visitors.module.ts
│   │   │   ├── visitors.controller.ts
│   │   │   ├── visitors.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── categories/                   # Product categories
│   │   │   ├── categories.module.ts
│   │   │   ├── categories.controller.ts
│   │   │   ├── categories.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── products/                     # Product catalog
│   │   │   ├── products.module.ts
│   │   │   ├── products.controller.ts
│   │   │   ├── products.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── pricing/                      # Price lists & rules
│   │   │   ├── pricing.module.ts
│   │   │   ├── pricing.controller.ts
│   │   │   ├── pricing.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── cart/                         # Shopping cart
│   │   │   ├── cart.module.ts
│   │   │   ├── cart.controller.ts
│   │   │   ├── cart.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── orders/                       # Order management
│   │   │   ├── orders.module.ts
│   │   │   ├── orders.controller.ts
│   │   │   ├── orders.service.ts
│   │   │   ├── order-state-machine.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── invoices/                     # Invoice management
│   │   │   ├── invoices.module.ts
│   │   │   ├── invoices.controller.ts
│   │   │   ├── invoices.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── payments/                     # Payment processing
│   │   │   ├── payments.module.ts
│   │   │   ├── payments.controller.ts
│   │   │   ├── payments.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── settlements/                  # Financial settlements
│   │   │   ├── settlements.module.ts
│   │   │   ├── settlements.controller.ts
│   │   │   ├── settlements.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── inventory/                    # Stock management
│   │   │   ├── inventory.module.ts
│   │   │   ├── inventory.controller.ts
│   │   │   ├── inventory.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── shipping/                     # Shipping & delivery
│   │   │   ├── shipping.module.ts
│   │   │   ├── shipping.controller.ts
│   │   │   ├── shipping.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── crm/                          # Customer relationship
│   │   │   ├── crm.module.ts
│   │   │   ├── crm.controller.ts
│   │   │   ├── crm.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── support/                      # Ticket system
│   │   │   ├── support.module.ts
│   │   │   ├── support.controller.ts
│   │   │   ├── support.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── notifications/                # Notifications
│   │   │   ├── notifications.module.ts
│   │   │   ├── notifications.controller.ts
│   │   │   ├── notifications.service.ts
│   │   │   ├── email.service.ts
│   │   │   ├── sms.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   │
│   │   ├── reports/                      # Analytics & reporting
│   │   │   ├── reports.module.ts
│   │   │   ├── reports.controller.ts
│   │   │   ├── reports.service.ts
│   │   │   └── dto/
│   │   │
│   │   └── admin/                        # Admin control center
│   │       ├── admin.module.ts
│   │       ├── admin.controller.ts
│   │       ├── admin.service.ts
│   │       └── dto/
│   │
│   └── shared/                           # Shared utilities
│       ├── enums/
│       │   ├── order-status.enum.ts
│       │   ├── payment-status.enum.ts
│       │   ├── invoice-status.enum.ts
│       │   ├── user-status.enum.ts
│       │   ├── organization-type.enum.ts
│       │   └── ticket-status.enum.ts
│       ├── constants/
│       │   ├── permissions.ts
│       │   ├── roles.ts
│       │   └── validation-rules.ts
│       └── utils/
│           ├── date.utils.ts
│           ├── currency.utils.ts
│           └── string.utils.ts
│
├── prisma/
│   ├── schema.prisma                     # Database schema
│   ├── migrations/                       # Migration files
│   ├── seed.ts                           # Seed script
│   └── seeders/
│       ├── user.seeder.ts
│       ├── role.seeder.ts
│       └── permission.seeder.ts
│
├── test/
│   ├── unit/                             # Unit tests
│   ├── integration/                      # Integration tests
│   ├── e2e/                              # End-to-end tests
│   └── fixtures/                         # Test fixtures
│
├── docker/
│   └── Dockerfile
│
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── jest.config.ts
├── nest-cli.json
├── package.json
├── tsconfig.json
├── tsconfig.build.json
└── README.md
```

---

## 3. Frontend Structure

```text
frontend/
├── src/
│   ├── app/                              # Next.js App Router
│   │   ├── layout.tsx                    # Root layout (RTL/LTR)
│   │   ├── page.tsx                      # Home/landing page
│   │   ├── not-found.tsx                 # 404 page
│   │   ├── error.tsx                     # Error boundary
│   │   │
│   │   ├── (auth)/                       # Auth routes (public)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (dashboard)/                  # Protected dashboard routes
│   │   │   ├── layout.tsx                # Dashboard layout with sidebar
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── admin/                    # Admin panel
│   │   │   │   ├── users/
│   │   │   │   ├── factories/
│   │   │   │   ├── stores/
│   │   │   │   ├── roles/
│   │   │   │   ├── categories/
│   │   │   │   ├── settings/
│   │   │   │   └── audit/
│   │   │   │
│   │   │   ├── factory/                  # Factory dashboard
│   │   │   │   ├── products/
│   │   │   │   ├── orders/
│   │   │   │   ├── invoices/
│   │   │   │   ├── customers/
│   │   │   │   ├── inventory/
│   │   │   │   └── reports/
│   │   │   │
│   │   │   ├── store/                    # Store dashboard
│   │   │   │   ├── catalog/
│   │   │   │   ├── cart/
│   │   │   │   ├── orders/
│   │   │   │   ├── invoices/
│   │   │   │   ├── payments/
│   │   │   │   └── support/
│   │   │   │
│   │   │   ├── visitor/                  # Visitor dashboard
│   │   │   │   ├── assigned-stores/
│   │   │   │   ├── visits/
│   │   │   │   ├── orders/
│   │   │   │   └── reports/
│   │   │   │
│   │   │   └── support/                  # Support dashboard
│   │   │       ├── tickets/
│   │   │       └── customers/
│   │   │
│   │   └── api/                          # API routes (if needed)
│   │
│   ├── core/                             # Core utilities
│   │   ├── api/
│   │   │   ├── client.ts                 # Axios instance
│   │   │   ├── endpoints.ts              # API endpoint constants
│   │   │   └── interceptors.ts           # Request/response interceptors
│   │   │
│   │   ├── auth/
│   │   │   ├── auth-provider.tsx         # Auth context provider
│   │   │   ├── use-auth.ts              # Auth hook
│   │   │   ├── auth-guard.tsx           # Protected route wrapper
│   │   │   └── permissions.ts           # Permission utilities
│   │   │
│   │   ├── i18n/
│   │   │   ├── i18n.ts                   # i18n configuration
│   │   │   ├── request.ts                # i18n request config
│   │   │   └── navigation.ts            # Localized navigation
│   │   │
│   │   └── design-system/
│   │       ├── theme.ts                  # Tailwind theme
│   │       ├── rtl-utils.ts             # RTL utilities
│   │       └── constants.ts             # Design constants
│   │
│   ├── features/                         # Feature modules
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── login-form.tsx
│   │   │   │   ├── register-form.tsx
│   │   │   │   └── password-reset.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── use-login.ts
│   │   │   │   └── use-register.ts
│   │   │   └── api/
│   │   │       └── auth.api.ts
│   │   │
│   │   ├── factory/
│   │   │   ├── components/
│   │   │   │   ├── factory-form.tsx
│   │   │   │   ├── factory-list.tsx
│   │   │   │   └── factory-details.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── use-factories.ts
│   │   │   │   └── use-factory.ts
│   │   │   └── api/
│   │   │       └── factory.api.ts
│   │   │
│   │   ├── store/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   ├── products/
│   │   │   ├── components/
│   │   │   │   ├── product-card.tsx
│   │   │   │   ├── product-list.tsx
│   │   │   │   ├── product-form.tsx
│   │   │   │   └── product-details.tsx
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   ├── orders/
│   │   │   ├── components/
│   │   │   │   ├── order-form.tsx
│   │   │   │   ├── order-list.tsx
│   │   │   │   ├── order-details.tsx
│   │   │   │   └── order-status-badge.tsx
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   ├── invoices/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   ├── payments/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   ├── cart/
│   │   │   ├── components/
│   │   │   │   ├── cart-item.tsx
│   │   │   │   ├── cart-summary.tsx
│   │   │   │   └── cart-sidebar.tsx
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   ├── support/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── api/
│   │   │
│   │   └── admin/
│   │       ├── components/
│   │       │   ├── user-management.tsx
│   │       │   ├── factory-approval.tsx
│   │       │   ├── store-approval.tsx
│   │       │   └── system-settings.tsx
│   │       ├── hooks/
│   │       └── api/
│   │
│   └── shared/                           # Shared components
│       ├── components/
│       │   ├── ui/                       # Base UI components
│       │   │   ├── button.tsx
│       │   │   ├── input.tsx
│       │   │   ├── select.tsx
│       │   │   ├── table.tsx
│       │   │   ├── modal.tsx
│       │   │   ├── dialog.tsx
│       │   │   ├── dropdown.tsx
│       │   │   ├── badge.tsx
│       │   │   ├── card.tsx
│       │   │   ├── tabs.tsx
│       │   │   └── toast.tsx
│       │   ├── layout/
│       │   │   ├── sidebar.tsx
│       │   │   ├── header.tsx
│       │   │   ├── footer.tsx
│       │   │   └── breadcrumbs.tsx
│       │   └── data-display/
│       │       ├── data-table.tsx
│       │       ├── data-grid.tsx
│       │       ├── stats-card.tsx
│       │       └── empty-state.tsx
│       │
│       ├── hooks/
│       │   ├── use-debounce.ts
│       │   ├── use-local-storage.ts
│       │   ├── use-media-query.ts
│       │   └── use-pagination.ts
│       │
│       └── utils/
│           ├── formatters.ts
│           ├── validators.ts
│           ├── cn.ts                     # className utility
│           └── constants.ts
│
├── messages/                             # i18n translation files
│   ├── fa.json                           # Persian
│   └── en.json                           # English
│
├── public/                               # Static assets
│   ├── images/
│   └── fonts/
│
├── docker/
│   └── Dockerfile
│
├── .env.local
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── next.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## 4. Docker Structure

```text
docker/
├── docker-compose.yml            # Development environment
├── docker-compose.prod.yml       # Production environment
├── Dockerfile.backend            # Backend Dockerfile
├── Dockerfile.frontend           # Frontend Dockerfile
└── nginx/
    ├── nginx.conf                # Nginx configuration
    └── ssl/                      # SSL certificates (git-ignored)
```

---

## 5. Documentation Structure

```text
docs/
├── ARCHITECTURE.md               # System architecture
├── TECH-STACK.md                 # Technology decisions
├── PROJECT-STRUCTURE.md          # This file
├── ARCHITECTURE-DECISIONS.md     # ADR records
├── DATABASE-DESIGN.md            # Database schema docs
├── API-DOCUMENTATION.md          # API reference
├── SECURITY.md                   # Security guidelines
├── DEPLOYMENT.md                 # Deployment guide
└── DEVELOPMENT.md                # Development setup guide
```

---

## 6. Module Isolation Rules

### 6.1 Module Boundaries
Each module in `backend/src/modules/` must:
- Be self-contained (controller, service, DTOs, entities)
- Not import directly from other modules' internal files
- Use NestJS module imports for cross-module dependencies
- Export only what other modules need via `exports` array

### 6.2 Import Rules
```text
✅ Correct:
modules/products/products.module.ts imports from modules/categories/categories.module.ts

❌ Incorrect:
modules/products/products.service.ts directly imports from modules/categories/categories.service.ts
```

### 6.3 Shared Code
Shared code goes in:
- `backend/src/shared/` — Backend shared utilities
- `frontend/src/shared/` — Frontend shared components
- Never in module-specific directories

---

## 7. Database Schema Location

```text
backend/prisma/
├── schema.prisma         # Single source of truth
├── migrations/           # Auto-generated migrations
└── seed.ts               # Seed script
```

**Rule:** All database changes must go through Prisma migrations. Never manually modify the database.

---

## 8. Testing Structure

```text
backend/test/
├── unit/                         # Unit tests (co-located or in test/)
│   ├── auth/
│   ├── users/
│   └── orders/
├── integration/                  # Integration tests
│   ├── auth.integration.spec.ts
│   └── orders.integration.spec.ts
├── e2e/                          # End-to-end tests
│   ├── auth.e2e-spec.ts
│   └── orders.e2e-spec.ts
└── fixtures/                     # Test data
    ├── users.fixture.ts
    └── orders.fixture.ts
```

---

*This document defines the authoritative project structure for the B2B platform.*
