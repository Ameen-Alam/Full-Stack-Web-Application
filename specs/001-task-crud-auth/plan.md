# Implementation Plan: Task CRUD Operations with Authentication

**Branch**: `001-task-crud-auth` | **Date**: 2025-12-12 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-task-crud-auth/spec.md`

## Summary

Build a full-stack web application for task management with user authentication, supporting complete CRUD operations with strict user data isolation. The application will consist of a Next.js 16+ frontend (App Router), FastAPI backend, and PostgreSQL database (local Docker + production Neon). Users can register, authenticate via JWT tokens, and manage their personal tasks (create, read, update, delete, toggle completion status). All operations enforce user data isolation through user_id filtering, with proper authorization checks returning 404 for unauthorized access attempts.

**Technical Approach**: Monorepo structure with separate frontend/ and backend/ directories, Docker Compose for local development orchestration, Better Auth + JWT for authentication flow, SQLModel ORM for type-safe database operations, and RESTful API design following OpenAPI specification.

## Technical Context

**Language/Version**:
- Frontend: TypeScript 5.x with Next.js 16+
- Backend: Python 3.13+ with UV package manager

**Primary Dependencies**:
- Frontend: Next.js 16+ (App Router), React 19+, Better Auth (JWT plugin), Tailwind CSS 4.x, TypeScript 5.x
- Backend: FastAPI 0.115+, SQLModel 0.0.24+, Pydantic v2, python-jose (JWT), bcrypt, psycopg2-binary, Alembic (migrations)
- Database: PostgreSQL 16
- Development: Docker 24+, Docker Compose 2.x

**Storage**: PostgreSQL 16 (local Docker container for development, Neon Serverless PostgreSQL for production)

**Testing**:
- Frontend: Jest + React Testing Library (component tests), Playwright (E2E tests)
- Backend: pytest + pytest-asyncio (API integration tests, unit tests)
- Coverage Target: Minimum 80% for both frontend and backend

**Target Platform**:
- Frontend: Modern web browsers (Chrome, Firefox, Safari, Edge - last 2 years)
- Backend: Linux container (Docker-based deployment)
- Development: Cross-platform (Windows/macOS/Linux with Docker)

**Project Type**: Web application (monorepo with frontend and backend)

**Performance Goals**:
- API Response Time: <200ms (p95) under normal load
- Page Load Time: <2s for initial dashboard load
- Hot Reload: <3s for code changes during development
- Database Queries: Optimized with indexes on user_id, completed fields
- Concurrent Users: Support 100+ simultaneous users without degradation

**Constraints**:
- Security: User data isolation (100% query filtering by user_id), JWT validation on all protected endpoints, 404 (not 403) for unauthorized access
- Development: Single-command startup (docker-compose up), hot reload for rapid iteration
- Database: Same schema works in Docker PostgreSQL and Neon (connection string only)
- Authentication: 7-day JWT token expiration, httpOnly cookie storage
- Validation: Title 1-200 chars, description max 1000 chars, email format validation
- Error Handling: User-friendly messages, proper HTTP status codes

**Scale/Scope**:
- Expected Users: 100-1000 concurrent users
- Data Volume: 0-1000 tasks per user (pagination deferred to Phase III)
- Deployment: Single region, horizontal scaling via container orchestration
- MVP Scope: 7 user stories (registration, login, view, create, update, delete, toggle tasks)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Spec-Driven Development Only ✅ PASS
- [x] Complete specification exists: `specs/001-task-crud-auth/spec.md`
- [x] 7 prioritized user stories with acceptance criteria defined
- [x] 43 functional requirements documented
- [x] 14 measurable success criteria established
- [x] No implementation before spec approval

**Status**: PASS - Specification complete and approved

### Test-First Mandate ✅ PASS
- [x] Test types defined: API integration, component, E2E, auth flow, user isolation
- [x] Minimum 80% coverage target set
- [x] Test framework specified: pytest (backend), Jest (frontend), Playwright (E2E)
- [x] Tests will be written before/during implementation (Phase III red-green-refactor)

**Status**: PASS - Test strategy aligned with Phase II requirements

### Phase II Technology Stack Compliance ✅ PASS

**Frontend Requirements**:
- [x] Next.js 16+ with App Router (NOT Pages Router) - CONFIRMED
- [x] TypeScript strict mode - CONFIRMED
- [x] Tailwind CSS (no inline styles, no CSS modules) - CONFIRMED
- [x] Better Auth with JWT plugin - CONFIRMED
- [x] Server Components by default, Client Components only for interactivity - CONFIRMED

**Backend Requirements**:
- [x] FastAPI framework - CONFIRMED
- [x] SQLModel ORM (NOT raw SQLAlchemy) - CONFIRMED
- [x] Python 3.13+ - CONFIRMED
- [x] UV package manager - CONFIRMED
- [x] Pydantic v2 for validation - CONFIRMED
- [x] JWT authentication middleware - CONFIRMED

**Database Requirements**:
- [x] PostgreSQL 16 - CONFIRMED
- [x] SQLModel models with relationships - CONFIRMED
- [x] Indexed foreign keys (user_id) - CONFIRMED
- [x] Timestamps (created_at, updated_at) on all tables - CONFIRMED

**Security Requirements (NON-NEGOTIABLE)**:
- [x] User Data Isolation: ALL queries filter by user_id - PLANNED
- [x] Authorization: verify user_id matches authenticated user - PLANNED
- [x] JWT validation on all protected endpoints - PLANNED
- [x] Return 404 (not 403) for unauthorized access - PLANNED
- [x] SQL injection prevention via SQLModel parameterized queries - CONFIRMED

**API-First Principles**:
- [x] API contracts defined before implementation - PLANNED (Phase 1)
- [x] Backend implements API first - PLANNED (implementation order)
- [x] Frontend consumes via type-safe client - PLANNED
- [x] OpenAPI/Swagger auto-generated - CONFIRMED (FastAPI built-in)

**Status**: PASS - All Phase II technology requirements met

### Repository Structure Compliance ✅ PASS
- [x] Monorepo structure with frontend/ and backend/ directories - PLANNED
- [x] Separate CLAUDE.md files at root and workspace levels - TO BE CREATED
- [x] Specs in specs/001-task-crud-auth/ - CONFIRMED
- [x] Docker Compose for local development - PLANNED
- [x] Environment variables via .env files - PLANNED

**Status**: PASS - Structure aligns with Phase II mandatory layout

### Evolutionary Consistency ✅ PASS
- [x] Domain model extends Phase I (id, title, description, completed) - CONFIRMED
- [x] Additive changes only (user_id, timestamps added) - CONFIRMED
- [x] No breaking changes to Phase I base model - CONFIRMED
- [x] Phase I semantics preserved ("create task", "mark complete" same meaning) - CONFIRMED

**Status**: PASS - Phase II extends Phase I without breaking changes

### Final Gate Decision: ✅ PROCEED TO RESEARCH

All constitutional requirements met. No violations require justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-task-crud-auth/
├── spec.md              # Feature specification (complete)
├── plan.md              # This file (/sp.plan output)
├── research.md          # Phase 0: Technology research and decisions
├── data-model.md        # Phase 1: Database schema and entities
├── quickstart.md        # Phase 1: Development setup guide
├── contracts/           # Phase 1: API contracts (OpenAPI)
│   ├── auth.openapi.yaml
│   ├── tasks.openapi.yaml
│   └── README.md
└── tasks.md             # Phase 2: Implementation tasks (/sp.tasks output - future)
```

### Source Code (repository root)

```text
/
├── .specify/
│   ├── memory/
│   │   └── constitution.md
│   ├── templates/
│   └── scripts/
├── history/
│   ├── adr/
│   └── prompts/
├── specs/
│   └── 001-task-crud-auth/
├── frontend/                         # Next.js 16+ Application
│   ├── app/                          # App Router (NOT Pages Router)
│   │   ├── layout.tsx               # Root layout (Server Component)
│   │   ├── page.tsx                 # Home/dashboard page
│   │   ├── register/
│   │   │   └── page.tsx             # Registration page
│   │   ├── login/
│   │   │   └── page.tsx             # Login page
│   │   └── tasks/
│   │       ├── page.tsx             # Task list page (Server Component)
│   │       ├── [id]/
│   │       │   └── page.tsx         # Task detail/edit page
│   │       └── new/
│   │           └── page.tsx         # Create task page
│   ├── components/
│   │   ├── ui/                      # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Modal.tsx
│   │   ├── TaskList.tsx             # Client Component (interactive)
│   │   ├── TaskItem.tsx             # Client Component (toggle, delete)
│   │   ├── TaskForm.tsx             # Client Component (forms)
│   │   └── EmptyState.tsx           # Server Component
│   ├── lib/
│   │   ├── api.ts                   # Type-safe API client
│   │   ├── auth.ts                  # Better Auth configuration
│   │   └── types.ts                 # TypeScript interfaces
│   ├── public/
│   ├── tests/
│   │   ├── components/              # Component tests (Jest)
│   │   ├── integration/             # Integration tests
│   │   └── e2e/                     # Playwright E2E tests
│   ├── .env.local                   # Frontend environment variables
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   ├── CLAUDE.md                    # Frontend-specific agent instructions
│   └── Dockerfile.dev               # Development container
├── backend/                          # FastAPI Application
│   ├── src/
│   │   ├── main.py                  # FastAPI entry point, app initialization
│   │   ├── config.py                # Configuration management (env vars)
│   │   ├── database.py              # Database connection, session management
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py              # User SQLModel (id, email, password_hash, timestamps)
│   │   │   └── task.py              # Task SQLModel (id, user_id FK, title, description, completed, timestamps)
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py              # AuthRequest, AuthResponse, RegisterRequest
│   │   │   └── task.py              # TaskCreate, TaskUpdate, TaskResponse, TaskList
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py              # POST /api/auth/register, POST /api/auth/login
│   │   │   └── tasks.py             # CRUD endpoints for tasks
│   │   ├── middleware/
│   │   │   ├── __init__.py
│   │   │   └── auth.py              # JWT validation middleware
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── security.py          # bcrypt hashing, JWT creation/validation
│   │       └── deps.py              # Dependency injection (get_db, get_current_user)
│   ├── tests/
│   │   ├── conftest.py              # pytest fixtures (test database, client)
│   │   ├── unit/
│   │   │   ├── test_models.py
│   │   │   └── test_security.py
│   │   └── integration/
│   │       ├── test_auth.py         # Test registration, login, JWT flow
│   │       ├── test_tasks.py        # Test task CRUD operations
│   │       └── test_user_isolation.py  # Test user data isolation (CRITICAL)
│   ├── alembic/                     # Database migrations
│   │   ├── versions/
│   │   ├── env.py
│   │   └── alembic.ini
│   ├── .env                         # Backend environment variables
│   ├── pyproject.toml               # UV project configuration
│   ├── uv.lock                      # UV lock file
│   ├── CLAUDE.md                    # Backend-specific agent instructions
│   └── Dockerfile.dev               # Development container
├── docker-compose.yml                # Local development orchestration
├── .gitignore
├── README.md                         # Project overview and setup
└── CLAUDE.md                         # Root AI agent instructions
```

**Structure Decision**: Web application monorepo with frontend/ and backend/ separation, following Phase II constitutional requirements. This structure:
- Isolates frontend and backend concerns for independent development/deployment
- Enables workspace-specific CLAUDE.md agent instructions
- Supports Docker Compose orchestration of services
- Aligns with Next.js App Router conventions (app/ directory)
- Follows FastAPI best practices (routers, models, schemas separation)
- Maintains shared specifications in top-level specs/ directory

## Complexity Tracking

> No violations detected - all architectural decisions align with constitution requirements.

*Empty - No constitutional violations require justification.*

## Phase 0: Research & Technology Decisions

**Status**: All technologies specified in requirements - no research needed for Phase II baseline.

### Summary of Decisions

All technology choices are mandated by Phase II Constitution (Section III: Technology Governance). Research focuses on best practices and integration patterns.

### Research Topics (for reference documentation)

1. **Next.js 16+ App Router Best Practices**
   - Decision: Use Server Components by default, Client Components only for interactivity
   - Rationale: Reduces JavaScript bundle size, improves performance, aligns with React 19 direction
   - Alternatives: Pages Router (rejected - not Phase II compliant)

2. **Better Auth + JWT Integration**
   - Decision: Better Auth on frontend with JWT plugin, shared BETTER_AUTH_SECRET for backend validation
   - Rationale: Type-safe authentication library designed for Next.js, built-in JWT support
   - Alternatives: NextAuth (rejected - Less type-safe), Auth0 (rejected - Third-party dependency)

3. **SQLModel for Database ORM**
   - Decision: SQLModel with SQLAlchemy 2.0 core, Pydantic v2 integration
   - Rationale: Combines SQLAlchemy ORM with Pydantic validation, full type safety
   - Alternatives: Raw SQLAlchemy (rejected - violates constitution), Tortoise ORM (rejected - less mature)

4. **Docker Compose Local Development**
   - Decision: 3 services (db, backend, frontend) with volume persistence and hot reload
   - Rationale: Reproducible environment, matches production architecture, enables rapid iteration
   - Alternatives: Local installations (rejected - environment inconsistency), Cloud-only (rejected - slow iteration)

5. **Neon PostgreSQL for Production**
   - Decision: Neon Serverless PostgreSQL with connection pooling
   - Rationale: Serverless scaling, same PostgreSQL 16 compatibility as local Docker
   - Alternatives: RDS (rejected - more expensive), Supabase (rejected - additional features not needed)

## Phase 1: Design & Contracts

### Data Model

*See [data-model.md](./data-model.md) for complete entity definitions*

**Summary**:

1. **User Entity**
   - Primary Key: `id` (UUID, auto-generated)
   - Email: `email` (String, unique, indexed)
   - Password: `password_hash` (String, bcrypt hashed)
   - Timestamps: `created_at`, `updated_at` (DateTime, auto-managed)
   - Relationship: One User has Many Tasks

2. **Task Entity**
   - Primary Key: `id` (Integer, auto-increment)
   - Foreign Key: `user_id` (UUID, references users.id, indexed, ON DELETE CASCADE)
   - Title: `title` (String, 1-200 chars, required)
   - Description: `description` (String, max 1000 chars, optional)
   - Completed: `completed` (Boolean, default False, indexed)
   - Timestamps: `created_at`, `updated_at` (DateTime, auto-managed)
   - Relationship: Each Task belongs to One User

**Indexes**:
- `users.email` (unique index for fast lookup)
- `tasks.user_id` (foreign key index for efficient filtering)
- `tasks.completed` (query optimization for status filtering)

**Constraints**:
- Email uniqueness enforced at database level
- User deletion cascades to tasks (ON DELETE CASCADE)
- Title length: 1-200 characters (validated at application layer)
- Description length: max 1000 characters (validated at application layer)

### API Contracts

*See [contracts/](./contracts/) directory for complete OpenAPI specifications*

**Authentication Endpoints**:

1. **POST /api/auth/register**
   - Request: `{ email: string, password: string }`
   - Response 201: `{ id: string, email: string, message: string }`
   - Response 400: `{ detail: string }` (validation errors)
   - Response 409: `{ detail: "An account with this email already exists" }`

2. **POST /api/auth/login**
   - Request: `{ email: string, password: string }`
   - Response 200: `{ access_token: string, token_type: "bearer", user: { id: string, email: string } }`
   - Sets httpOnly cookie with JWT
   - Response 401: `{ detail: "Invalid email or password" }`

**Task Endpoints** (all require JWT authentication):

3. **GET /api/{user_id}/tasks**
   - Headers: `Authorization: Bearer <token>`
   - Response 200: `{ tasks: [{ id, user_id, title, description, completed, created_at, updated_at }] }`
   - Response 401: `{ detail: "Not authenticated" }`
   - Response 404: `{ detail: "Resource not found" }` (user_id mismatch)

4. **POST /api/{user_id}/tasks**
   - Headers: `Authorization: Bearer <token>`
   - Request: `{ title: string, description?: string }`
   - Response 201: `{ id, user_id, title, description, completed, created_at, updated_at }`
   - Response 400: `{ detail: string }` (validation errors)
   - Response 404: `{ detail: "Resource not found" }` (user_id mismatch)

5. **GET /api/{user_id}/tasks/{task_id}**
   - Response 200: Task object
   - Response 404: `{ detail: "Resource not found" }` (not found or unauthorized)

6. **PUT /api/{user_id}/tasks/{task_id}**
   - Request: `{ title?: string, description?: string }`
   - Response 200: Updated task object
   - Response 400: Validation errors
   - Response 404: Not found or unauthorized

7. **DELETE /api/{user_id}/tasks/{task_id}**
   - Response 204: No content (success)
   - Response 404: Not found or unauthorized

8. **PATCH /api/{user_id}/tasks/{task_id}/complete**
   - Request: `{ completed: boolean }`
   - Response 200: Updated task object
   - Response 404: Not found or unauthorized

**Error Response Format**:
```json
{
  "detail": "Human-readable error message",
  "status_code": 400,
  "errors": [ // Optional validation errors
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

### Development Quickstart

*See [quickstart.md](./quickstart.md) for complete development setup guide*

**Prerequisites**:
- Docker Desktop 24+ installed
- Git installed
- Code editor (VS Code recommended)

**Setup Steps**:
1. Clone repository: `git clone <repo-url> && cd Full-Stack-Web-Application`
2. Copy environment templates: `cp backend/.env.example backend/.env && cp frontend/.env.local.example frontend/.env.local`
3. Start all services: `docker-compose up`
4. Access application:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs
   - Database: localhost:5432 (postgres/postgres)

**Development Workflow**:
- Code changes hot-reload automatically (<3 seconds)
- Backend tests: `docker-compose exec backend pytest`
- Frontend tests: `docker-compose exec frontend npm test`
- Database migrations: `docker-compose exec backend alembic upgrade head`

## Architecture Decisions Requiring ADRs

The following architectural decisions meet the three-part test (Impact, Alternatives, Scope) and should be documented as ADRs:

### 1. Phase II Technology Stack Selection

**Decision**: Next.js 16+ (App Router), FastAPI, SQLModel, PostgreSQL, Better Auth + JWT

**Impact**: Long-term - establishes foundation for all Phase II+ development
**Alternatives**:
- Next.js Pages Router vs App Router
- Express.js vs FastAPI
- Prisma vs SQLModel vs SQLAlchemy
- Auth0 vs NextAuth vs Better Auth

**Scope**: Cross-cutting - affects frontend, backend, database, authentication, and future phases

**Recommendation**: Create ADR `/sp.adr "Phase II Technology Stack"`

### 2. Monorepo vs Separate Repositories

**Decision**: Monorepo structure with frontend/ and backend/ in single repository

**Impact**: Long-term - affects development workflow, CI/CD, deployment strategy
**Alternatives**:
- Monorepo (chosen)
- Separate repositories for frontend and backend
- Micro-frontends with separate repos

**Scope**: Cross-cutting - affects versioning, deployment, developer experience

**Recommendation**: Create ADR `/sp.adr "Monorepo Structure for Phase II"`

### 3. Local Docker Development vs Cloud-Only

**Decision**: Docker Compose for local development with PostgreSQL container, Neon for production

**Impact**: Long-term - affects developer onboarding, iteration speed, environment parity
**Alternatives**:
- Local Docker (chosen)
- Cloud-only development (requires internet, slower iteration)
- Local installations (environment inconsistency)

**Scope**: Cross-cutting - affects all developers, testing strategy, CI/CD

**Recommendation**: Create ADR `/sp.adr "Docker Compose Local Development"`

### 4. Authentication Strategy: Better Auth + JWT

**Decision**: Better Auth on frontend with JWT plugin, shared secret for backend validation, 7-day token expiration

**Impact**: Long-term - affects security model, session management, user experience
**Alternatives**:
- Better Auth + JWT (chosen)
- NextAuth with database sessions
- Auth0 (third-party SaaS)
- Custom JWT implementation

**Scope**: Cross-cutting - affects authentication, authorization, security, frontend/backend integration

**Recommendation**: Create ADR `/sp.adr "Better Auth JWT Authentication"`

### 5. Database Strategy: PostgreSQL with Dual Deployment

**Decision**: PostgreSQL 16 with Docker (local) and Neon Serverless (production), same schema

**Impact**: Long-term - affects data model, scalability, cost, deployment complexity
**Alternatives**:
- PostgreSQL (chosen)
- MySQL/MariaDB
- MongoDB (NoSQL)
- Supabase (PostgreSQL + features)

**Scope**: Cross-cutting - affects data model, backend implementation, scaling strategy

**Recommendation**: Create ADR `/sp.adr "PostgreSQL Database Strategy"`

## Implementation Phases

### Phase 0: Environment Setup ✅ COMPLETE
- [x] Research technology best practices
- [x] Document architecture decisions
- [x] Identify ADRs requiring creation

### Phase 1: Infrastructure & Contracts ⏳ IN PROGRESS
- [x] Define data models (data-model.md)
- [x] Generate API contracts (contracts/ directory)
- [x] Create development quickstart (quickstart.md)
- [ ] Update agent context (CLAUDE.md files)

### Phase 2: Task Generation (Next Step)
- [ ] Run `/sp.tasks` to generate implementation tasks
- [ ] Break down into P1 (auth), P2 (task CRUD), P3 (completion toggle), P4 (delete) stories
- [ ] Ensure tasks are independently testable

### Phase 3: Implementation (Future)
- [ ] Run `/sp.implement` to execute task list
- [ ] Generate test suites (pytest, Jest, Playwright)
- [ ] Implement backend API with SQLModel
- [ ] Implement frontend with Next.js App Router
- [ ] Configure Docker Compose orchestration
- [ ] Set up database migrations (Alembic)

### Phase 4: Validation (Future)
- [ ] Run all test suites (backend, frontend, E2E)
- [ ] Verify 80%+ code coverage
- [ ] Test user isolation security requirements
- [ ] Validate docker-compose up startup (<2 minutes)
- [ ] Confirm hot reload performance (<3 seconds)
- [ ] Test Neon database connection (production environment)

## Security Considerations

### User Data Isolation (CRITICAL)

**Requirement**: ALL database queries MUST filter by authenticated user's user_id

**Implementation**:
1. JWT middleware extracts user_id from validated token
2. Dependency injection provides `current_user: User` to all endpoints
3. SQLModel queries always include `.where(Task.user_id == current_user.id)`
4. Authorization failures return 404 (not 403) to prevent information leakage

**Test Coverage**:
- Unit tests: Verify query filtering logic
- Integration tests: Attempt cross-user data access (must return 404)
- E2E tests: Validate multi-user scenarios with complete isolation

### Authentication Security

**Password Storage**:
- bcrypt hashing with salt (cost factor 12)
- Never store plaintext passwords
- Password validation: minimum 8 characters (frontend + backend)

**JWT Tokens**:
- Signed with BETTER_AUTH_SECRET (HS256 algorithm)
- 7-day expiration
- Stored in httpOnly cookies (XSS protection)
- Validated on every protected endpoint
- Includes user_id claim for authorization

**Error Messages**:
- Login failures: Generic "Invalid email or password" (prevent email enumeration)
- Unauthorized access: 404 "Resource not found" (prevent information leakage)
- Validation errors: Specific field-level messages for user guidance

### Input Validation

**Backend (Pydantic)**:
- Email format validation (regex)
- Title length: 1-200 characters
- Description length: max 1000 characters
- SQL injection prevention: SQLModel parameterized queries
- XSS prevention: HTML entity encoding on output

**Frontend (TypeScript + Validation)**:
- Client-side validation for immediate feedback
- Server-side validation as source of truth
- Sanitize user input before rendering
- Content Security Policy headers

## Performance Optimization

**Database Indexes**:
- `users.email` (unique index) - fast authentication lookup
- `tasks.user_id` (foreign key index) - efficient user task queries
- `tasks.completed` (index) - optimize status filtering

**Query Optimization**:
- Eager loading of relationships (avoid N+1 queries)
- Pagination ready (deferred to Phase III)
- Connection pooling (SQLAlchemy engine configuration)

**Frontend Optimization**:
- Server Components reduce JavaScript bundle
- Code splitting via Next.js App Router
- Static generation where possible
- Optimistic UI updates for better perceived performance

**Caching Strategy** (Future):
- HTTP caching headers for static assets
- Query result caching (Redis - Phase III+)
- JWT token caching (7-day validity reduces auth calls)

## Deployment Architecture

### Local Development

```
┌─────────────────────────────────────────────────┐
│          Docker Compose Orchestration            │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────────┐  ┌──────────────┐  ┌────────┐ │
│  │  Frontend   │  │   Backend    │  │  DB    │ │
│  │  Next.js    │◄─┤   FastAPI    │◄─┤ Postgres│ │
│  │  :3000      │  │   :8000      │  │ :5432  │ │
│  │  Hot Reload │  │  Hot Reload  │  │ Volume │ │
│  └─────────────┘  └──────────────┘  └────────┘ │
│         ▲                  ▲              ▲      │
│         │                  │              │      │
│      Browser          API Requests     Persist   │
└─────────────────────────────────────────────────┘
```

**Environment Variables**:
- `backend/.env`: DATABASE_URL, BETTER_AUTH_SECRET, JWT_SECRET_KEY
- `frontend/.env.local`: NEXT_PUBLIC_API_URL, BETTER_AUTH_SECRET

### Production Deployment

```
┌─────────────────────────────────────────────────┐
│              Production Environment              │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────────┐  ┌──────────────┐  ┌────────┐ │
│  │  Frontend   │  │   Backend    │  │  Neon  │ │
│  │  Vercel/    │◄─┤  Railway/    │◄─┤ Postgres│ │
│  │  Railway    │  │  Container   │  │ Cloud  │ │
│  └─────────────┘  └──────────────┘  └────────┘ │
│         ▲                  ▲              ▲      │
│         │                  │              │      │
│       HTTPS            TLS/SSL         Managed   │
└─────────────────────────────────────────────────┘
```

**Deployment Steps**:
1. Build Docker images for backend
2. Deploy backend container to Railway/Cloud Run
3. Deploy frontend to Vercel (Next.js optimized)
4. Configure Neon PostgreSQL connection string
5. Run Alembic migrations: `alembic upgrade head`
6. Set environment variables in deployment platforms
7. Verify health checks and monitoring

**Environment Parity**:
- Same PostgreSQL 16 version (Docker local, Neon production)
- Same database schema (Alembic migrations)
- Switch environments by changing DATABASE_URL only
- Consistent environment variable naming

## Monitoring & Observability

**Logging**:
- Backend: Structured logging (JSON format) via Python logging
- Frontend: Console logging (development), Error tracking (production)
- Database: Query logging (slow query detection)

**Health Checks**:
- Backend: `/health` endpoint (database connectivity check)
- Frontend: Build-time health validation
- Docker: Container health checks in docker-compose.yml

**Metrics** (Future - Phase III+):
- API response times (p50, p95, p99)
- Error rates by endpoint
- Database query performance
- User registration/login rates

## Next Steps

1. **Generate Detailed Design Documents**:
   - ✅ Complete `research.md` (technology decisions documented above)
   - ✅ Complete `data-model.md` (entities defined above)
   - ✅ Generate API contracts in `contracts/` directory
   - ✅ Create `quickstart.md` development guide
   - [ ] Update `CLAUDE.md` agent context files

2. **Create Architecture Decision Records**:
   - Run `/sp.adr "Phase II Technology Stack"`
   - Run `/sp.adr "Monorepo Structure for Phase II"`
   - Run `/sp.adr "Docker Compose Local Development"`
   - Run `/sp.adr "Better Auth JWT Authentication"`
   - Run `/sp.adr "PostgreSQL Database Strategy"`

3. **Generate Implementation Tasks**:
   - Run `/sp.tasks` to break down plan into executable tasks
   - Organize tasks by user story priority (P1-P4)
   - Ensure independent testability of each task

4. **Begin Implementation**:
   - Run `/sp.implement` to start code generation
   - Follow red-green-refactor TDD cycle
   - Maintain 80%+ test coverage throughout

---

**Plan Status**: Phase 1 Design Complete - Ready for task generation (`/sp.tasks`)

**Constitutional Compliance**: ✅ All gates passed
**ADRs Identified**: 5 architectural decisions require documentation
**Next Command**: `/sp.tasks` or create ADRs first with `/sp.adr`
