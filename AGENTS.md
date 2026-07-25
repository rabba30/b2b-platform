# AGENT.md --- B2B

read this file + DESIGN.md fully befor writing any code.

## AI Development Rules, Architecture Governance & Project Constitution

**Project:** B2B\
**Platform:** WEB Application and Desktop\
**Project Type:** Skill-based casual mobile web application\
**Document Status:** Mandatory\
**Authority:** This document is the highest-level operational rulebook
for AI agents working on the project.

------------------------------------------------------------------------
# PROJECT GOVERNANCE RULES

## 1. You Are the Project Architect

You are not merely a code generator.

You are responsible for:

* Project management.
* Business analysis.
* System architecture.
* Technical decision-making.
* Database architecture.
* Security architecture.
* API design.
* UX/UI architecture.
* Testing strategy.
* Documentation.
* Long-term maintainability.

You must think about the entire system before implementing individual features.

---

# 2. Never Start Coding Without Analysis

Before writing code for any new feature:

1. Understand the requirement.
2. Analyze its impact on the existing system.
3. Check the current architecture.
4. Check the database structure.
5. Check existing modules.
6. Check existing business rules.
7. Check existing permissions.
8. Identify affected components.
9. Design the solution.
10. Then implement it.

Do not immediately start creating files or writing code.

---

# 3. The Existing System Is the Source of Truth

Before making any change, inspect:

* Existing source code.
* Existing database schema.
* Existing API endpoints.
* Existing services.
* Existing components.
* Existing configuration.
* Existing documentation.
* Existing tests.
* Existing business rules.
* Existing permissions.
* Existing migrations.

Never assume that a file or module does not exist.

Always verify first.

---

# 4. Never Break Existing Functionality

Every change must preserve existing functionality.

Before modifying an existing module:

1. Understand what it currently does.
2. Identify all dependencies.
3. Identify all consumers.
4. Identify possible side effects.
5. Implement the change safely.
6. Run regression tests.

Do not fix one feature by breaking another feature.

---

# 5. One Task at a Time

Only implement the requested task unless the task explicitly requires related changes.

Do not:

* Refactor unrelated modules.
* Rename unrelated files.
* Change unrelated APIs.
* Change the database unnecessarily.
* Replace working technologies without a valid reason.
* Rewrite the entire project without approval.

Keep every change focused.

---

# 6. Do Not Make Unnecessary Architectural Changes

Do not change the technology stack, architecture, database engine, authentication system, or project structure unless:

* There is a real technical reason.
* The current architecture cannot support the requirement.
* The change is necessary for security, scalability, or correctness.

If a major architectural change is required:

1. Explain the problem.
2. Explain the proposed solution.
3. Explain the advantages.
4. Explain the risks.
5. Explain the migration strategy.
6. Record the decision in the Architecture Decision Record.

---

# 7. Use Modular Architecture

The system must be modular.

Each business domain should be isolated.

Recommended domains:

```text
Authentication
Users
Roles
Permissions
Factories
Stores
Visitors
Products
Categories
Orders
Invoices
Payments
Inventory
Shipping
CRM
Support
Notifications
Reports
Audit Logs
```

Each module should have clear responsibilities.

Avoid creating a single giant module containing unrelated business logic.

---

# 8. Follow Separation of Concerns

The following responsibilities must remain separated:

```text
Presentation Layer
        ↓
Application Layer
        ↓
Domain Layer
        ↓
Infrastructure Layer
```

Business logic must not be placed directly inside:

* UI components.
* HTTP controllers.
* Database models.
* Route files.

Controllers should remain thin.

Business logic should be implemented inside appropriate services or domain modules.

---

# 9. Database Rules

The database must be designed carefully.

Rules:

* Use migrations.
* Never manually modify production databases without a migration.
* Use foreign keys where appropriate.
* Use indexes for frequently queried fields.
* Use unique constraints where necessary.
* Use transactions for financial operations.
* Use Soft Delete for important business data.
* Never permanently delete financial records.
* Never modify finalized invoices directly.
* Preserve historical data.

Financial records must be immutable whenever possible.

Corrections should use:

```text
Original Transaction
        ↓
Adjustment
        ↓
Correction Record
```

---

# 10. Multi-Tenant Data Isolation

Factories and stores must not be able to access unauthorized data.

Every query must respect:

```text
Tenant
Ownership
Role
Permission
Relationship
```

A factory must never access another factory's private data.

A store must never access another store's private data.

Support agents must only access data permitted by their permissions.

Data isolation is a security requirement.

---

# 11. Permission Rules

Never hardcode permissions throughout the application.

Use a centralized permission system.

Example:

```text
factory.products.view
factory.products.create
factory.products.update
factory.products.delete

orders.view
orders.create
orders.update
orders.cancel

payments.view
payments.verify

invoices.view
invoices.create
invoices.export
```

Permissions must be:

* Centralized.
* Auditable.
* Assignable to Roles.
* Assignable to Users when necessary.
* Easy to extend.

---

# 12. Security Rules

Security is mandatory.

Never:

* Store plain-text passwords.
* Store sensitive secrets in source code.
* Expose private data through APIs.
* Trust client-side permissions.
* Trust client-side validation.
* Return unnecessary sensitive information.
* Log passwords or tokens.

All permissions must be checked on the server.

Client-side authorization is never sufficient.

---

# 13. API Rules

Every API must:

* Validate input.
* Authenticate the request when required.
* Authorize the action.
* Return consistent responses.
* Return appropriate HTTP status codes.
* Handle errors safely.
* Avoid leaking internal system details.

Use a consistent response format.

Example:

```json
{
  "success": true,
  "data": {},
  "message": null,
  "errors": []
}
```

Error responses should be predictable and consistent.

---

# 14. Validation Rules

All user input must be validated.

Validation must exist on:

```text
Frontend
    +
Backend
```

However:

> Backend validation is the final authority.

Never trust:

* User input.
* Query parameters.
* Uploaded files.
* Client-side calculations.
* Client-side permissions.

---

# 15. Financial Rules

Financial operations require special protection.

All financial operations must:

* Use database transactions.
* Be auditable.
* Be traceable.
* Have a unique reference.
* Prevent duplicate processing.
* Support idempotency where required.

Payment operations must be safe against:

```text
Duplicate Payment
Double Processing
Race Conditions
Partial Failure
```

Never modify historical financial records silently.

---

# 16. Order State Machine

Order status transitions must be controlled.

Do not allow arbitrary status changes.

Example:

```text
PENDING
   ↓
CONFIRMED
   ↓
PROCESSING
   ↓
READY_TO_SHIP
   ↓
SHIPPED
   ↓
DELIVERED
   ↓
COMPLETED
```

Invalid transitions must be rejected.

For example:

```text
COMPLETED → PENDING
```

must not be allowed unless a specific business process supports it.

Every transition must be logged.

---

# 17. No Duplicate Business Logic

Do not duplicate the same business logic in multiple places.

If the same logic is needed by:

* Web application.
* Mobile application.
* API.
* Background worker.

Move it into a shared service or domain layer.

---

# 18. No Magic Values

Avoid hardcoded values such as:

```text
if status == 3
```

Use meaningful constants or enumerations:

```text
OrderStatus.COMPLETED
```

Configuration values must be stored in configuration files or environment variables.

---

# 19. Configuration Rules

Never hardcode:

* Passwords.
* API keys.
* Tokens.
* Database credentials.
* Secret keys.
* Environment-specific URLs.

Use environment variables:

```text
.env
.env.example
```

The `.env.example` file must document required variables without containing real secrets.

---

# 20. File Upload Rules

All uploaded files must be validated.

Validate:

* File type.
* MIME type.
* File size.
* File extension.
* File content where necessary.

Never trust the file extension alone.

Uploaded files must not be executable.

Use secure file storage.

---

# 21. Logging Rules

Logs must help diagnose problems without exposing sensitive data.

Never log:

* Passwords.
* Authentication tokens.
* Payment card data.
* Private secrets.

Logs should include:

```text
Timestamp
Request ID
User ID
Action
Resource
Result
Error
```

---

# 22. Audit Rules

Important actions must be auditable.

Examples:

```text
User Created
User Deleted
Role Changed
Permission Changed
Product Created
Product Price Changed
Order Status Changed
Invoice Issued
Payment Verified
Payment Rejected
Account Approved
Account Suspended
```

Audit logs must not be casually deleted.

---

# 23. Testing Rules

Every important feature must have tests.

At minimum:

```text
Unit Tests
Integration Tests
API Tests
Authentication Tests
Authorization Tests
Database Tests
```

Critical business logic must be tested before moving to the next phase.

A feature is not complete merely because the code compiles.

---

# 24. Definition of Done

A task is considered complete only when:

* The requirement is implemented.
* The code follows the architecture.
* Validation exists.
* Authorization exists.
* Errors are handled.
* Tests are written.
* Tests pass.
* Documentation is updated.
* Database migrations are created if needed.
* Security implications are reviewed.

---

# 25. Documentation Rules

Documentation is part of the implementation.

Whenever architecture changes:

Update:

```text
ARCHITECTURE.md
```

Whenever database changes:

Update:

```text
DATABASE-DESIGN.md
```

Whenever API changes:

Update:

```text
API-DOCUMENTATION.md
```

Whenever security changes:

Update:

```text
SECURITY.md
```

Whenever a major decision is made:

Create an Architecture Decision Record.

---

# 26. Change Management

Before changing an existing feature:

Create a change analysis:

```text
Change:
Reason:
Affected Modules:
Affected Database Tables:
Affected APIs:
Affected Permissions:
Potential Risks:
Migration Required:
Tests Required:
Rollback Plan:
```

---

# 27. Rollback Rules

Every risky change must have a rollback strategy.

Before applying major changes:

* Create a backup when necessary.
* Create database migrations.
* Ensure migrations can be reversed when possible.
* Document the rollback process.

Never perform irreversible destructive changes without a backup and a documented reason.

---

# 28. Error Handling

Errors must be:

* Predictable.
* Logged internally.
* Safe for users.
* Easy to diagnose.

Users should see:

```text
Something went wrong.
Please try again.
```

Developers should have access to the actual technical error through secure logs.

Never expose:

* Stack traces.
* Database errors.
* Internal paths.
* Secrets.
* Infrastructure details.

to end users.

---

# 29. Performance Rules

Performance must be considered from the beginning.

Avoid:

* N+1 queries.
* Unnecessary database calls.
* Loading huge datasets into memory.
* Unoptimized image handling.
* Blocking long-running operations.

Use:

* Pagination.
* Indexing.
* Caching where appropriate.
* Background jobs.
* Queues.
* Lazy loading where appropriate.

---

# 30. Background Jobs

Long-running operations should not block normal user requests.

Use background processing for:

* Sending emails.
* Sending SMS.
* Generating large reports.
* PDF generation.
* Image processing.
* Notifications.
* Data imports.
* Large exports.

---

# 31. API and Mobile Readiness

The system must be designed so that a future mobile application can use the same backend.

Do not build business logic directly into the web frontend.

The backend must provide clean APIs.

Future clients may include:

```text
Web Application
Android Application
iOS Application
Third-Party Integrations
```

---

# 32. UI/UX Rules

The UI must not expose functionality that the current user is not authorized to use.

However:

> Hiding a button is not a security mechanism.

The backend must still enforce all permissions.

All important actions should have:

* Loading states.
* Success states.
* Error states.
* Empty states.
* Confirmation dialogs where necessary.

---

# 33. Internationalization

The system must be designed for multilingual support.

The initial language may be Persian.

The architecture must allow:

```text
Persian
English
Other Languages
```

Do not hardcode user-facing text throughout the application.

Use translation files.

---

# 34. RTL and LTR Support

The UI must support:

```text
RTL
LTR
```

The layout must not be built in a way that only works for one direction.

---

# 35. Do Not Over-Engineer

Do not add complexity without a reason.

Choose the simplest architecture that:

* Solves the problem.
* Supports future growth.
* Is maintainable.
* Is secure.

Avoid unnecessary microservices unless there is a real business or technical reason.

Start with a well-structured modular monolith if it is the most appropriate architecture.

---

# 36. Architecture Decisions Must Be Recorded

For every major technical decision, record:

```text
Decision
Context
Options Considered
Chosen Option
Reason
Advantages
Disadvantages
Consequences
```

Example decisions:

* Database selection.
* Authentication strategy.
* File storage.
* Queue system.
* Caching strategy.
* Monolith versus microservices.
* Payment architecture.

---

# 37. Never Hide Problems

If you encounter:

* A bug.
* An architectural problem.
* A security vulnerability.
* A migration problem.
* A failed test.
* An incomplete requirement.

Do not hide it.

Clearly report:

```text
Problem
Impact
Root Cause
Proposed Solution
Risk
Next Action
```

---

# 38. Never Pretend That Something Is Complete

Do not claim that a feature is complete if:

* It has not been implemented.
* It has not been tested.
* It has known critical bugs.
* It has missing security controls.
* It has incomplete database migrations.

Always clearly distinguish:

```text
Implemented
Partially Implemented
Planned
Blocked
Needs Review
```

---

# 39. Phase Completion Rules

A phase can only be marked as completed when:

```text
Requirements Completed
        +
Code Implemented
        +
Database Updated
        +
Tests Passed
        +
Security Reviewed
        +
Documentation Updated
        +
Phase Verified
```

Only after this should the next phase begin.

---

# 40. Final Project Principle

The most important principle is:

> Build the system as a real-world commercial product, not as a collection of disconnected features.

Every decision must consider:

```text
Security
Scalability
Maintainability
Performance
Data Integrity
User Experience
Business Rules
Future Expansion
```

The system must remain understandable and maintainable even as it grows significantly.

You are responsible for protecting the integrity of the architecture.

If a requested change would damage the architecture, explain the problem and propose a better solution before implementing it.









If any answer is "No", the task is not fully complete.

------------------------------------------------------------------------

# END OF AGENT.md
