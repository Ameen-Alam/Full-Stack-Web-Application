# Research: Phase II Technology Stack

**Feature**: Task CRUD Operations with Authentication
**Date**: 2025-12-12
**Status**: Complete - All technologies mandated by Phase II Constitution

## Summary

All technology choices for Phase II are specified in the constitution (Section III: Technology Governance). This research document captures the rationale, alternatives considered, and best practices for the mandated stack.

## Technology Decisions

### 1. Next.js 16+ App Router

**Decision**: Use Next.js 16+ with App Router (NOT Pages Router)

**Rationale**:
- Constitutional requirement (Phase II Section III: Frontend)
- Server Components by default reduce JavaScript bundle size
- Better performance through selective hydration
- Aligns with React 19+ direction (Server Components, Actions)
- Built-in TypeScript support with strict mode
- Optimized for production (automatic code splitting, image optimization)

**Alternatives Considered**:
- **Next.js Pages Router**: Rejected - Not Phase II compliant, older architecture
- **Remix**: Rejected - Different mental model, less ecosystem maturity
- **Vite + React**: Rejected - Requires manual SSR setup, less opinionated

**Best Practices**:
- Server Components by default for all pages/layouts
- Client Components only for interactivity (`'use client'` directive)
- Use `app/` directory structure, not `pages/`
- Leverage React Server Actions for mutations
- TypeScript strict mode for type safety

**Reference**: https://nextjs.org/docs/app

---

### 2. Better Auth + JWT

**Decision**: Better Auth on frontend with JWT plugin, shared BETTER_AUTH_SECRET for backend validation

**Rationale**:
- Type-safe authentication library designed for Next.js
- Built-in JWT plugin for token-based auth
- Simpler than NextAuth, more control than Auth0
- Supports httpOnly cookie storage (XSS protection)
- Easy backend integration (shared secret validation)

**Alternatives Considered**:
- **NextAuth**: Rejected - Less type-safe, heavier abstraction, database sessions add complexity
- **Auth0**: Rejected - Third-party SaaS dependency, vendor lock-in, additional cost
- **Custom JWT**: Rejected - Reinventing the wheel, security risks, more maintenance

**Best Practices**:
- Store JWT in httpOnly cookies (not localStorage - XSS protection)
- 7-day token expiration (balance security vs UX)
- Refresh token rotation (Phase III+)
- Share secret between frontend and backend (BETTER_AUTH_SECRET)
- Validate JWT on every protected backend endpoint

**Reference**: https://www.better-auth.com/docs

---

### 3. FastAPI + SQLModel

**Decision**: FastAPI 0.115+ with SQLModel 0.0.24+ ORM

**Rationale**:
- Constitutional requirement (Phase II Section III: Backend)
- FastAPI: Modern async Python web framework with automatic OpenAPI docs
- SQLModel: Combines SQLAlchemy ORM + Pydantic validation (full type safety)
- Pydantic v2: Fast validation, great TypeScript integration
- Python 3.13+: Latest features, better performance

**Alternatives Considered**:
- **Django**: Rejected - Heavier framework, less async-first, ORM not Pydantic-based
- **Flask**: Rejected - Synchronous, no automatic API docs, less type safety
- **Raw SQLAlchemy**: Rejected - Violates constitution (must use SQLModel)
- **Tortoise ORM**: Rejected - Less mature, smaller community, no Pydantic integration

**Best Practices**:
- Use SQLModel for all database models (not raw SQLAlchemy)
- Pydantic schemas for request/response validation
- Async/await for all I/O operations
- Dependency injection for database sessions (`Depends(get_db)`)
- OpenAPI/Swagger auto-documentation (built-in)

**References**:
- FastAPI: https://fastapi.tiangolo.com/
- SQLModel: https://sqlmodel.tiangolo.com/

---

### 4. PostgreSQL 16 (Docker + Neon)

**Decision**: PostgreSQL 16 locally (Docker), Neon Serverless in production

**Rationale**:
- PostgreSQL: Industry-standard relational database, ACID compliance
- Version 16: Latest stable, JSON support, performance improvements
- Docker local: Reproducible environment, no local installation
- Neon: Serverless PostgreSQL, same version compatibility, automatic scaling

**Alternatives Considered**:
- **MySQL/MariaDB**: Rejected - Less robust JSON support, different feature set
- **MongoDB**: Rejected - NoSQL doesn't fit relational data model (users + tasks)
- **Supabase**: Rejected - Adds features (auth, realtime) we don't need, more complex
- **AWS RDS**: Rejected - More expensive, less serverless scaling

**Best Practices**:
- Same PostgreSQL 16 version in all environments
- Use Alembic for database migrations
- Connection pooling (SQLAlchemy engine config)
- Indexes on foreign keys (user_id) and frequently queried fields (completed)
- Environment parity: change only DATABASE_URL to switch environments

**References**:
- PostgreSQL 16: https://www.postgresql.org/docs/16/
- Neon: https://neon.tech/docs

---

### 5. Docker Compose Local Development

**Decision**: Docker Compose with 3 services (db, backend, frontend)

**Rationale**:
- Reproducible environment across all developer machines
- Matches production architecture (containerized services)
- Hot reload for rapid iteration (<3 seconds)
- Single-command startup (`docker-compose up`)
- Volume persistence for database data

**Alternatives Considered**:
- **Local installations**: Rejected - Environment inconsistency, "works on my machine" issues
- **Cloud-only dev**: Rejected - Requires internet, slower iteration, higher cost
- **Kubernetes (local)**: Rejected - Overkill for local development, more complexity

**Best Practices**:
- Volume mount for database persistence
- Hot reload via volume mounts for code
- Environment variables via .env files
- Health checks for service orchestration
- Separate Dockerfiles for dev (Dockerfile.dev) and production

**Reference**: https://docs.docker.com/compose/

---

### 6. Tailwind CSS 4.x

**Decision**: Tailwind CSS for all styling (no inline styles, no CSS modules)

**Rationale**:
- Constitutional requirement (Phase II Section III: Frontend)
- Utility-first CSS framework
- No CSS-in-JS overhead (better performance)
- Consistent design system via Tailwind config
- Excellent Next.js integration

**Alternatives Considered**:
- **CSS Modules**: Rejected - Not Phase II compliant
- **Styled Components**: Rejected - CSS-in-JS overhead, not Phase II compliant
- **Inline styles**: Rejected - Not Phase II compliant

**Best Practices**:
- Use Tailwind utility classes only
- Configure tailwind.config.ts for custom theme
- Use Tailwind's responsive modifiers (sm:, md:, lg:)
- JIT (Just-In-Time) mode for optimal build size

**Reference**: https://tailwindcss.com/docs

---

### 7. Testing Stack

**Decision**:
- Backend: pytest + pytest-asyncio
- Frontend: Jest + React Testing Library
- E2E: Playwright

**Rationale**:
- pytest: Industry-standard Python testing framework, async support
- Jest: Standard React testing framework, snapshot testing
- React Testing Library: Component testing best practices (user-centric)
- Playwright: Modern E2E testing, cross-browser, reliable

**Alternatives Considered**:
- **unittest (Python)**: Rejected - More verbose, less modern
- **Cypress**: Rejected - Playwright has better features, faster execution

**Best Practices**:
- 80%+ code coverage target
- Test user journeys, not implementation details
- Integration tests over unit tests (per SDD framework)
- User isolation tests (security critical)

**References**:
- pytest: https://docs.pytest.org/
- Jest: https://jestjs.io/
- Playwright: https://playwright.dev/

---

## Summary of Research Findings

| Technology | Decision | Rationale | Status |
|-----------|----------|-----------|--------|
| Frontend Framework | Next.js 16+ App Router | Constitutional requirement, Server Components, performance | ✅ Mandated |
| Frontend Language | TypeScript 5.x strict mode | Type safety, better DX | ✅ Mandated |
| Frontend Styling | Tailwind CSS 4.x | Constitutional requirement, utility-first | ✅ Mandated |
| Frontend Auth | Better Auth + JWT | Type-safe, Next.js optimized | ✅ Mandated |
| Backend Framework | FastAPI 0.115+ | Async, OpenAPI, type-safe | ✅ Mandated |
| Backend ORM | SQLModel 0.0.24+ | Pydantic + SQLAlchemy, type-safe | ✅ Mandated |
| Backend Language | Python 3.13+ with UV | Latest features, fast package management | ✅ Mandated |
| Database | PostgreSQL 16 | Relational, ACID, JSON support | ✅ Mandated |
| Database Production | Neon Serverless PostgreSQL | Serverless scaling, same PG 16 compatibility | ✅ Specified |
| Local Development | Docker Compose | Reproducible, single-command startup | ✅ Planned |
| Testing Backend | pytest + pytest-asyncio | Async support, standard | ✅ Planned |
| Testing Frontend | Jest + React Testing Library | Standard, user-centric | ✅ Planned |
| Testing E2E | Playwright | Modern, cross-browser | ✅ Planned |

---

## Key Integration Patterns

### Frontend-Backend Authentication Flow

```
1. User submits login (email, password) to Better Auth
2. Better Auth validates credentials, generates JWT
3. JWT signed with BETTER_AUTH_SECRET, stored in httpOnly cookie
4. Frontend sends requests with JWT in Authorization header
5. Backend middleware validates JWT using same BETTER_AUTH_SECRET
6. Backend extracts user_id from validated JWT claims
7. Backend uses user_id for authorization and data filtering
```

### Database Connection Pattern

```
Local Development:
- DATABASE_URL=postgresql://postgres:postgres@db:5432/tasks_db
- Docker Compose service: db (PostgreSQL 16 container)
- Volume mount for data persistence

Production:
- DATABASE_URL=postgresql://user:pass@neon-host/tasks_db?sslmode=require
- Neon Serverless PostgreSQL
- Automatic connection pooling, scaling
```

### Hot Reload Pattern

```
Frontend:
- Volume mount: ./frontend:/app
- Next.js dev server watches for file changes
- Fast Refresh (<1 second)

Backend:
- Volume mount: ./backend/src:/app/src
- Uvicorn --reload watches for file changes
- Auto-restart on change (<2 seconds)
```

---

## Conclusion

All technology decisions are mandated by Phase II Constitution or directly specified in requirements. Research confirms best practices alignment and validates integration patterns. No technology changes needed - proceed to Phase 1 design (data-model.md, contracts/).

**Next Steps**: Create data-model.md, generate API contracts, create quickstart.md
