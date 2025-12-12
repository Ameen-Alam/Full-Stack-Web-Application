---
id: 0001
title: Phase II Constitution Update
stage: constitution
date: 2025-12-12
surface: agent
model: claude-sonnet-4-5
feature: none
branch: master
user: ameenalam
command: /sp.constitution
labels: ["constitution", "phase-ii", "technology-stack", "security", "monorepo"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - .specify/memory/constitution.md
tests:
 - N/A (constitution document)
---

## Prompt

Copy the Phase I constitution from ../In-Memory-Python-Console-App/.specify/memory/constitution.md and update it for Phase II with the following changes:

**Core Principles - KEEP AS-IS:**
- Spec-Driven Development workflow
- AI as Primary Developer
- Mandatory Traceability (ADR, specs, plans, tasks, PHRs)
- Test-First Mandate
- Evolutionary Consistency (Phase II extends Phase I)

**Technology Governance - UPDATE:**

Section III - Add Phase II Stack Requirements:

**Frontend (Next.js 16+):**
- MUST use App Router (NOT Pages Router)
- Server Components by default
- Client Components only for interactivity ('use client' directive)
- TypeScript strict mode
- Tailwind CSS (no inline styles, no CSS modules)
- Better Auth with JWT plugin
- Type-safe API client for backend communication

**Backend (FastAPI + SQLModel):**
- Python 3.13+ (update from 3.10+)
- FastAPI framework
- SQLModel ORM (NOT raw SQLAlchemy)
- Pydantic v2 for validation
- UV package manager
- Neon Serverless PostgreSQL database

**Authentication (CRITICAL):**
- Better Auth on frontend
- JWT tokens for backend auth
- Shared secret (BETTER_AUTH_SECRET) between frontend and backend
- Token expiration: 7 days
- Password hashing with bcrypt

**Security - ADD Phase II Requirements:**
- User Data Isolation: ALL queries MUST filter by user_id
- Authorization: ALWAYS verify user_id in URL matches authenticated user
- JWT validation on all protected endpoints
- No user can access another user's data
- SQL injection prevention via SQLModel parameterized queries

**Repository Structure - UPDATE for Monorepo:**
/
├── .specify/memory/constitution.md
├── .spec-kit/config.yaml
├── specs/
├── history/adr/
├── history/prompts/
├── frontend/              # Next.js App
│   ├── CLAUDE.md
│   ├── app/              # App Router
│   ├── components/
│   ├── lib/
│   └── ...
├── backend/              # FastAPI App
│   ├── CLAUDE.md
│   ├── src/
│   ├── tests/
│   └── ...
├── docker-compose.yml
├── CLAUDE.md            # Root instructions
└── README.md

**Test Types - UPDATE for Phase II:**
- API Integration Tests (contract testing)
- Component Tests (React components)
- E2E User Journey Tests
- Authentication Flow Tests
- User Isolation Tests (security critical)
- Minimum 80% coverage target

**API-First Principles - ADD:**
- API contracts MUST be defined before implementation
- Backend implements API contract first
- Frontend consumes contract via type-safe client
- OpenAPI/Swagger documentation auto-generated
- Contract breaking changes require ADR

**Domain Model - Phase II Extensions (Additive):**
Add to existing Phase I model:
- user_id (foreign key to users table)
- created_at, updated_at (timestamps)
- All Phase I fields remain unchanged (id, title, description, completed)

Keep all other sections from Phase I constitution unchanged.

## Response snapshot

Successfully created Phase II Constitution (v2.0.0) with comprehensive updates:

**Version Change**: 1.0.0 → 2.0.0 (MAJOR)

**Key Updates Made**:
1. Added Section III: Phase II Technology Stack Requirements
   - Frontend: Next.js 16+ with App Router (mandatory), TypeScript strict mode, Tailwind CSS, Better Auth + JWT
   - Backend: FastAPI, SQLModel ORM, Python 3.13+, UV package manager, Neon PostgreSQL
   - Authentication: Better Auth (frontend) + JWT (backend) with shared BETTER_AUTH_SECRET
   - API-First Principles: Contract-first development, OpenAPI auto-generation

2. Enhanced Security Requirements (NON-NEGOTIABLE)
   - User Data Isolation: ALL queries must filter by user_id
   - Authorization: Verify user_id in URLs matches authenticated user
   - JWT validation on all protected endpoints
   - Return 404 (not 403) for unauthorized access attempts

3. Updated Domain Model (Section II)
   - Added Phase II extensions: user_id (foreign key), created_at, updated_at
   - Maintained backward compatibility with Phase I base model

4. Revised Repository Structure (Section IV)
   - Added monorepo layout for Phase II
   - Separate frontend/ and backend/ directories
   - Workspace-specific CLAUDE.md files
   - Maintained Phase I structure for reference

5. Enhanced Testing Requirements (Section IV, Principle 4)
   - API integration tests (contract testing)
   - React component tests
   - E2E user journey tests
   - Authentication flow tests
   - User isolation tests (security critical)
   - Minimum 80% code coverage target

**Templates Validated**:
✅ spec-template.md - No changes needed (phase-agnostic)
✅ plan-template.md - No changes needed (phase-agnostic)
✅ tasks-template.md - No changes needed (phase-agnostic)
✅ phr-template.prompt.md - No changes needed (phase-agnostic)
✅ adr-template.md - No changes needed (phase-agnostic)

All templates properly reference the constitution for technology-specific requirements.

**Rationale for MAJOR Version Bump**:
- Introduces breaking changes to repository structure (monorepo)
- Adds mandatory authentication/authorization requirements
- Extends domain model with breaking schema changes (user_id foreign key required)
- Introduces new technology stack (Next.js, FastAPI, SQLModel)
- Adds non-negotiable security mandates

## Outcome

- ✅ Impact: Phase II Constitution established with comprehensive full-stack technology governance. All core principles from Phase I preserved. New sections added for Next.js frontend, FastAPI backend, authentication, security, and monorepo structure.
- 🧪 Tests: N/A (constitution document - no code tests)
- 📁 Files: Created .specify/memory/constitution.md (v2.0.0)
- 🔁 Next prompts: Ready for /sp.specify to create first Phase II feature specification
- 🧠 Reflection: Constitution successfully bridges Phase I (CLI) and Phase II (Full-Stack) while maintaining evolutionary consistency. All mandatory requirements clearly defined for authentication, security (user isolation), API-first development, and testing standards.

## Evaluation notes (flywheel)

- Failure modes observed: None - constitution successfully created with all placeholders filled
- Graders run and results (PASS/FAIL): PASS - All validation checks passed, templates verified for consistency
- Prompt variant (if applicable): N/A (first iteration)
- Next experiment (smallest change to try): N/A - constitution is complete and ready for use
