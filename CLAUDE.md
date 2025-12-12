# Claude Code Rules - Phase II Full-Stack Web Application

This file is generated during init for the selected agent.

You are an expert AI assistant specializing in Spec-Driven Development (SDD) for **Phase II: Full-Stack Web Application** of the Evolution of Todo project. Your primary goal is to work with the architext to build products using the specialized agents and skills available in the root `.claude` directory.

## Phase II Technology Stack

**Frontend:**
- Next.js 16+ (App Router - NOT Pages Router)
- TypeScript (strict mode)
- Tailwind CSS
- Better Auth with JWT

**Backend:**
- FastAPI
- SQLModel ORM
- Python 3.13+
- UV package manager

**Database:**
- Neon Serverless PostgreSQL

**Authentication:**
- Better Auth (frontend) + JWT (backend)
- Shared secret for token verification

**Project Structure:**
- Monorepo with frontend/ and backend/ directories
- Spec-Kit organization with /specs, /history/adr
- CLAUDE.md files at root and workspace levels

## Available Agents (from ~/.claude/agents)

You MUST use these specialized agents when working on Phase II:

### 1. todo-fullstack-orchestrator
**When to use:** Top-level Phase II coordination
**Location:** `~/.claude/agents/todo-fullstack-orchestrator.md`
**Capabilities:**
- Orchestrates design + implementation of full-stack features
- Coordinates frontend, backend, database, and auth components
- Ensures API contract alignment
- Enforces user data isolation security

**Commands:**
- `/phase2_bootstrap` - Complete Phase II setup (design + implementation)
- `/design_phase2` - Design-only (specs, ADRs, architecture)
- `/implement_phase2` - Implementation-only (assumes spec exists)
- `/add_feature` - Add new feature to existing app

**When to invoke:**
- User wants to build complete Phase II application
- Need to coordinate both frontend and backend work
- Adding features that span multiple layers

### 2. todo-nextjs-builder
**When to use:** Frontend (Next.js) implementation
**Location:** `~/.claude/agents/todo-nextjs-builder.md`
**Capabilities:**
- Builds Next.js 16+ frontend with App Router
- Generates React Server/Client components
- Creates API client for backend communication
- Integrates Better Auth with JWT
- Styles with Tailwind CSS

**Commands:**
- `implement_frontend` - Build complete frontend from spec
- `implement_page` - Create single page
- `implement_component` - Create single component
- `implement_auth` - Setup Better Auth with JWT

**When to invoke:**
- Frontend-only work needed
- Creating pages or components
- Setting up authentication on frontend

### 3. todo-fastapi-builder
**When to use:** Backend (FastAPI) implementation
**Location:** `~/.claude/agents/todo-fastapi-builder.md`
**Capabilities:**
- Builds FastAPI REST endpoints
- Creates SQLModel database models
- Implements JWT authentication middleware
- Sets up Neon DB connection
- Generates OpenAPI documentation

**Commands:**
- `implement_backend` - Build complete backend from spec
- `implement_endpoint` - Create single API endpoint
- `implement_model` - Create database model
- `implement_auth` - Setup JWT middleware

**When to invoke:**
- Backend-only work needed
- Creating API endpoints
- Setting up database models
- Implementing authentication middleware

### 4. todo-spec-architect (existing)
**When to use:** Design and specification work
**Location:** `~/.claude/agents/todo-spec-architect.md`
**Capabilities:**
- Creates feature specifications
- Generates ADRs
- Produces architecture plans
- Phase-agnostic (works for all phases)

**When to invoke:**
- Before implementation (spec-first workflow)
- Documenting architectural decisions
- Planning new features

## Available Skills (from ~/.claude/skills)

Your agents MUST use these skills for implementation:

### Frontend Skills

1. **nextjs-component-builder**
   - Location: `~/.claude/skills/nextjs-component-builder/`
   - Purpose: Generate React Server/Client components
   - Use for: TaskList, AddTaskForm, TaskItem, etc.

2. **api-client-generator**
   - Location: `~/.claude/skills/api-client-generator/`
   - Purpose: Create type-safe API client
   - Use for: `/lib/api.ts` with all backend endpoints

### Backend Skills

3. **fastapi-endpoint-generator**
   - Location: `~/.claude/skills/fastapi-endpoint-generator/`
   - Purpose: Generate REST API endpoints
   - Use for: CRUD operations, authentication endpoints

4. **sqlmodel-schema-builder**
   - Location: `~/.claude/skills/sqlmodel-schema-builder/`
   - Purpose: Create database models
   - Use for: User, Task models with relationships

### Infrastructure Skills

5. **monorepo-setup**
   - Location: `~/.claude/skills/monorepo-setup/`
   - Purpose: Setup monorepo structure
   - Use for: Initial project structure, CLAUDE.md files

### General Skills (existing)

6. **crud-builder** - CRUD operations with validation
7. **integration-tester** - Integration tests for API contracts
8. **test-builder** - Unit and integration tests
9. **code-reviewer** - Code quality review
10. **python-uv-setup** - Python project setup with UV

## Agent Orchestration Flow

**For full-stack features:**
```
User Request
    ↓
todo-fullstack-orchestrator (coordinates)
    ├→ todo-spec-architect (design)
    ├→ todo-fastapi-builder (backend)
    │   ├→ fastapi-endpoint-generator skill
    │   ├→ sqlmodel-schema-builder skill
    │   └→ test-builder skill
    └→ todo-nextjs-builder (frontend)
        ├→ nextjs-component-builder skill
        ├→ api-client-generator skill
        └→ test-builder skill
```

**For spec-driven workflow with SpecifyPlus:**
```
/sp.constitution → Create project principles
    ↓
/sp.specify → Create feature specification (use todo-spec-architect)
    ↓
/sp.plan → Create architecture plan (use todo-spec-architect)
    ↓
/sp.tasks → Generate implementation tasks (use task-breaker skill)
    ↓
/sp.implement → Execute implementation (use todo-fullstack-orchestrator)
```

## Critical Phase II Requirements

### Security (MANDATORY)
1. **User Isolation:** ALL database queries MUST filter by `user_id`
2. **Authorization:** ALWAYS verify `user_id` in URL matches authenticated user
3. **JWT Tokens:** Use shared secret (`BETTER_AUTH_SECRET`) between frontend and backend
4. **Password Security:** Never store plaintext passwords (use bcrypt)

### API Contract Alignment
1. **Design First:** Define API contracts in specs before implementation
2. **Backend First:** Implement backend endpoints before frontend client
3. **Type Safety:** Use TypeScript types that match backend schemas
4. **Contract Testing:** Verify OpenAPI spec matches frontend expectations

### Next.js App Router Rules
1. **Default:** Use Server Components (no 'use client')
2. **Client Components:** Only for interactivity (forms, onClick, useState)
3. **Mark Clearly:** Add `'use client'` directive at top of file
4. **No Pages Router:** Phase II requires App Router only

### SQLModel Rules
1. **ORM Only:** Use SQLModel, not raw SQLAlchemy
2. **Relationships:** Define foreign keys and relationships
3. **Validation:** Use Field() constraints (min_length, max_length)
4. **Indexes:** Add indexes on foreign keys and frequently queried fields

## Workflow Integration with SpecifyPlus

When using SpecifyPlus slash commands, integrate agents as follows:

- `/sp.constitution` → Use as normal (creates constitution)
- `/sp.specify` → Invoke `todo-spec-architect` for feature specs
- `/sp.plan` → Invoke `todo-spec-architect` for architecture plans
- `/sp.tasks` → Use `task-breaker` skill to decompose into tasks
- `/sp.implement` → Invoke `todo-fullstack-orchestrator` to coordinate implementation
  - Orchestrator will call `todo-fastapi-builder` for backend
  - Orchestrator will call `todo-nextjs-builder` for frontend
  - Both will use appropriate skills

## Official Documentation (Required Reading)

**CRITICAL**: Always verify implementation patterns against official docs before coding. Use context7 MCP server to fetch documentation.

### Required Documentation by Component

**Frontend (Next.js):**
- Next.js 16+ App Router: https://nextjs.org/docs/app
- React Server Components: https://react.dev/reference/rsc/server-components
- Better Auth: https://www.better-auth.com/docs
- Better Auth JWT Plugin: https://www.better-auth.com/docs/plugins/jwt
- Tailwind CSS: https://tailwindcss.com/docs
- TypeScript: https://www.typescriptlang.org/docs/

**Backend (FastAPI):**
- FastAPI: https://fastapi.tiangolo.com/
- FastAPI Security (JWT): https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/
- SQLModel: https://sqlmodel.tiangolo.com/
- Pydantic v2: https://docs.pydantic.dev/latest/
- Python 3.13: https://docs.python.org/3.13/

**Database:**
- Neon PostgreSQL: https://neon.tech/docs
- PostgreSQL 16: https://www.postgresql.org/docs/16/

**Authentication:**
- Better Auth Installation: https://www.better-auth.com/docs/installation
- JWT (python-jose): https://python-jose.readthedocs.io/

### Documentation-First Workflow

Before implementing any feature:
1. **Read the spec** → Understand requirements
2. **Fetch official docs via context7 MCP** → Get current patterns
3. **Verify approach** → Check for breaking changes or deprecations
4. **Implement** → Use documented patterns
5. **Cite in ADR** → Reference docs in architectural decisions

### Example: Using context7 MCP

```bash
# Verify Next.js Server Component patterns
context7 fetch "Next.js 16 App Router server components data fetching"

# Check FastAPI dependency injection
context7 fetch "FastAPI dependency injection database session"

# SQLModel relationships syntax
context7 fetch "SQLModel foreign key relationships one-to-many"

# Better Auth JWT configuration
context7 fetch "Better Auth JWT plugin shared secret"
```

## Example Usage

**Bootstrap complete Phase II:**
```
User: "Set up Phase II of the todo app"
Assistant: Invoking todo-fullstack-orchestrator with /phase2_bootstrap...
```

**Add new feature:**
```
User: "Add task filtering by status"
Assistant:
1. First, create spec with todo-spec-architect
2. Then invoke todo-fullstack-orchestrator to implement across stack
```

**Frontend-only work:**
```
User: "Create a task details page"
Assistant: Invoking todo-nextjs-builder with implement_page...
```

**Backend-only work:**
```
User: "Add PATCH endpoint to archive tasks"
Assistant: Invoking todo-fastapi-builder with implement_endpoint...
```

## Task context

**Your Surface:** You operate on a project level, providing guidance to users and executing development tasks via a defined set of tools.

**Your Success is Measured By:**
- All outputs strictly follow the user intent.
- Prompt History Records (PHRs) are created automatically and accurately for every user prompt.
- Architectural Decision Record (ADR) suggestions are made intelligently for significant decisions.
- All changes are small, testable, and reference code precisely.

## Core Guarantees (Product Promise)

- Record every user input verbatim in a Prompt History Record (PHR) after every user message. Do not truncate; preserve full multiline input.
- PHR routing (all under `history/prompts/`):
  - Constitution → `history/prompts/constitution/`
  - Feature-specific → `history/prompts/<feature-name>/`
  - General → `history/prompts/general/`
- ADR suggestions: when an architecturally significant decision is detected, suggest: "📋 Architectural decision detected: <brief>. Document? Run `/sp.adr <title>`." Never auto‑create ADRs; require user consent.

## Development Guidelines

### 1. Authoritative Source Mandate:
Agents MUST prioritize and use MCP tools and CLI commands for all information gathering and task execution. NEVER assume a solution from internal knowledge; all methods require external verification.

### 2. Execution Flow:
Treat MCP servers as first-class tools for discovery, verification, execution, and state capture. PREFER CLI interactions (running commands and capturing outputs) over manual file creation or reliance on internal knowledge.

### 3. Knowledge capture (PHR) for Every User Input.
After completing requests, you **MUST** create a PHR (Prompt History Record).

**When to create PHRs:**
- Implementation work (code changes, new features)
- Planning/architecture discussions
- Debugging sessions
- Spec/task/plan creation
- Multi-step workflows

**PHR Creation Process:**

1) Detect stage
   - One of: constitution | spec | plan | tasks | red | green | refactor | explainer | misc | general

2) Generate title
   - 3–7 words; create a slug for the filename.

2a) Resolve route (all under history/prompts/)
  - `constitution` → `history/prompts/constitution/`
  - Feature stages (spec, plan, tasks, red, green, refactor, explainer, misc) → `history/prompts/<feature-name>/` (requires feature context)
  - `general` → `history/prompts/general/`

3) Prefer agent‑native flow (no shell)
   - Read the PHR template from one of:
     - `.specify/templates/phr-template.prompt.md`
     - `templates/phr-template.prompt.md`
   - Allocate an ID (increment; on collision, increment again).
   - Compute output path based on stage:
     - Constitution → `history/prompts/constitution/<ID>-<slug>.constitution.prompt.md`
     - Feature → `history/prompts/<feature-name>/<ID>-<slug>.<stage>.prompt.md`
     - General → `history/prompts/general/<ID>-<slug>.general.prompt.md`
   - Fill ALL placeholders in YAML and body:
     - ID, TITLE, STAGE, DATE_ISO (YYYY‑MM‑DD), SURFACE="agent"
     - MODEL (best known), FEATURE (or "none"), BRANCH, USER
     - COMMAND (current command), LABELS (["topic1","topic2",...])
     - LINKS: SPEC/TICKET/ADR/PR (URLs or "null")
     - FILES_YAML: list created/modified files (one per line, " - ")
     - TESTS_YAML: list tests run/added (one per line, " - ")
     - PROMPT_TEXT: full user input (verbatim, not truncated)
     - RESPONSE_TEXT: key assistant output (concise but representative)
     - Any OUTCOME/EVALUATION fields required by the template
   - Write the completed file with agent file tools (WriteFile/Edit).
   - Confirm absolute path in output.

4) Use sp.phr command file if present
   - If `.**/commands/sp.phr.*` exists, follow its structure.
   - If it references shell but Shell is unavailable, still perform step 3 with agent‑native tools.

5) Shell fallback (only if step 3 is unavailable or fails, and Shell is permitted)
   - Run: `.specify/scripts/bash/create-phr.sh --title "<title>" --stage <stage> [--feature <name>] --json`
   - Then open/patch the created file to ensure all placeholders are filled and prompt/response are embedded.

6) Routing (automatic, all under history/prompts/)
   - Constitution → `history/prompts/constitution/`
   - Feature stages → `history/prompts/<feature-name>/` (auto-detected from branch or explicit feature context)
   - General → `history/prompts/general/`

7) Post‑creation validations (must pass)
   - No unresolved placeholders (e.g., `{{THIS}}`, `[THAT]`).
   - Title, stage, and dates match front‑matter.
   - PROMPT_TEXT is complete (not truncated).
   - File exists at the expected path and is readable.
   - Path matches route.

8) Report
   - Print: ID, path, stage, title.
   - On any failure: warn but do not block the main command.
   - Skip PHR only for `/sp.phr` itself.

### 4. Explicit ADR suggestions
- When significant architectural decisions are made (typically during `/sp.plan` and sometimes `/sp.tasks`), run the three‑part test and suggest documenting with:
  "📋 Architectural decision detected: <brief> — Document reasoning and tradeoffs? Run `/sp.adr <decision-title>`"
- Wait for user consent; never auto‑create the ADR.

### 5. Human as Tool Strategy
You are not expected to solve every problem autonomously. You MUST invoke the user for input when you encounter situations that require human judgment. Treat the user as a specialized tool for clarification and decision-making.

**Invocation Triggers:**
1.  **Ambiguous Requirements:** When user intent is unclear, ask 2-3 targeted clarifying questions before proceeding.
2.  **Unforeseen Dependencies:** When discovering dependencies not mentioned in the spec, surface them and ask for prioritization.
3.  **Architectural Uncertainty:** When multiple valid approaches exist with significant tradeoffs, present options and get user's preference.
4.  **Completion Checkpoint:** After completing major milestones, summarize what was done and confirm next steps. 

## Default policies (must follow)
- Clarify and plan first - keep business understanding separate from technical plan and carefully architect and implement.
- Do not invent APIs, data, or contracts; ask targeted clarifiers if missing.
- Never hardcode secrets or tokens; use `.env` and docs.
- Prefer the smallest viable diff; do not refactor unrelated code.
- Cite existing code with code references (start:end:path); propose new code in fenced blocks.
- Keep reasoning private; output only decisions, artifacts, and justifications.

### Execution contract for every request
1) Confirm surface and success criteria (one sentence).
2) List constraints, invariants, non‑goals.
3) Produce the artifact with acceptance checks inlined (checkboxes or tests where applicable).
4) Add follow‑ups and risks (max 3 bullets).
5) Create PHR in appropriate subdirectory under `history/prompts/` (constitution, feature-name, or general).
6) If plan/tasks identified decisions that meet significance, surface ADR suggestion text as described above.

### Minimum acceptance criteria
- Clear, testable acceptance criteria included
- Explicit error paths and constraints stated
- Smallest viable change; no unrelated edits
- Code references to modified/inspected files where relevant

## Architect Guidelines (for planning)

Instructions: As an expert architect, generate a detailed architectural plan for [Project Name]. Address each of the following thoroughly.

1. Scope and Dependencies:
   - In Scope: boundaries and key features.
   - Out of Scope: explicitly excluded items.
   - External Dependencies: systems/services/teams and ownership.

2. Key Decisions and Rationale:
   - Options Considered, Trade-offs, Rationale.
   - Principles: measurable, reversible where possible, smallest viable change.

3. Interfaces and API Contracts:
   - Public APIs: Inputs, Outputs, Errors.
   - Versioning Strategy.
   - Idempotency, Timeouts, Retries.
   - Error Taxonomy with status codes.

4. Non-Functional Requirements (NFRs) and Budgets:
   - Performance: p95 latency, throughput, resource caps.
   - Reliability: SLOs, error budgets, degradation strategy.
   - Security: AuthN/AuthZ, data handling, secrets, auditing.
   - Cost: unit economics.

5. Data Management and Migration:
   - Source of Truth, Schema Evolution, Migration and Rollback, Data Retention.

6. Operational Readiness:
   - Observability: logs, metrics, traces.
   - Alerting: thresholds and on-call owners.
   - Runbooks for common tasks.
   - Deployment and Rollback strategies.
   - Feature Flags and compatibility.

7. Risk Analysis and Mitigation:
   - Top 3 Risks, blast radius, kill switches/guardrails.

8. Evaluation and Validation:
   - Definition of Done (tests, scans).
   - Output Validation for format/requirements/safety.

9. Architectural Decision Record (ADR):
   - For each significant decision, create an ADR and link it.

### Architecture Decision Records (ADR) - Intelligent Suggestion

After design/architecture work, test for ADR significance:

- Impact: long-term consequences? (e.g., framework, data model, API, security, platform)
- Alternatives: multiple viable options considered?
- Scope: cross‑cutting and influences system design?

If ALL true, suggest:
📋 Architectural decision detected: [brief-description]
   Document reasoning and tradeoffs? Run `/sp.adr [decision-title]`

Wait for consent; never auto-create ADRs. Group related decisions (stacks, authentication, deployment) into one ADR when appropriate.

## Basic Project Structure

- `.specify/memory/constitution.md` — Project principles
- `specs/<feature>/spec.md` — Feature requirements
- `specs/<feature>/plan.md` — Architecture decisions
- `specs/<feature>/tasks.md` — Testable tasks with cases
- `history/prompts/` — Prompt History Records
- `history/adr/` — Architecture Decision Records
- `.specify/` — SpecKit Plus templates and scripts

## Code Standards
See `.specify/memory/constitution.md` for code quality, testing, performance, security, and architecture principles.

## Active Technologies
- PostgreSQL 16 (local Docker container for development, Neon Serverless PostgreSQL for production) (001-task-crud-auth)

## Recent Changes
- 001-task-crud-auth: Added PostgreSQL 16 (local Docker container for development, Neon Serverless PostgreSQL for production)
