# API Contracts - Task CRUD Operations with Authentication

**Feature**: Task CRUD Operations with Authentication
**Version**: 1.0.0
**Date**: 2025-12-12
**Status**: Design Complete - Ready for Implementation

## Overview

This directory contains OpenAPI 3.0 specifications for the Task Manager API. The contracts define the complete interface between the Next.js frontend and FastAPI backend.

## Contract Files

### 1. [`auth.openapi.yaml`](./auth.openapi.yaml)

**Purpose**: Authentication endpoints for user registration and login

**Endpoints**:
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/login` - Authenticate and issue JWT token

**Key Features**:
- Email validation (regex pattern)
- Password hashing with bcrypt (cost factor 12)
- JWT token with 7-day expiration
- HttpOnly cookie storage (XSS protection)
- Generic error messages (prevent email enumeration)

**Security Model**:
- Passwords NEVER returned in responses
- Passwords NEVER stored in plaintext
- JWT signed with BETTER_AUTH_SECRET (shared between frontend/backend)

### 2. [`tasks.openapi.yaml`](./tasks.openapi.yaml)

**Purpose**: Task CRUD operations with user data isolation

**Endpoints**:
- `GET /api/{user_id}/tasks` - List all user's tasks (with optional filtering)
- `POST /api/{user_id}/tasks` - Create new task
- `GET /api/{user_id}/tasks/{task_id}` - Get single task
- `PUT /api/{user_id}/tasks/{task_id}` - Update task (full replacement)
- `PATCH /api/{user_id}/tasks/{task_id}` - Partially update task (e.g., toggle completion)
- `DELETE /api/{user_id}/tasks/{task_id}` - Delete task

**Key Features**:
- ALL endpoints require JWT authentication
- User data isolation (user_id in path MUST match authenticated user)
- 404 responses for authorization failures (not 403 - prevents information leakage)
- Automatic timestamp management (created_at, updated_at)
- Validation: Title (1-200 chars), Description (max 1000 chars)

**Security Model** (CRITICAL):
- ALL database queries filter by authenticated user's user_id
- user_id extracted from validated JWT token (NEVER from request params)
- Return 404 (not 403) to prevent task ID enumeration
- Authorization check on EVERY operation

## Using These Contracts

### For Backend Implementation (FastAPI)

1. **Generate Backend from Contracts**:
   ```bash
   # Use contracts as source of truth for endpoint definitions
   # Implement handlers that match exactly the schemas defined here
   ```

2. **Validation**:
   - Use Pydantic schemas matching the OpenAPI schemas
   - FastAPI auto-generates OpenAPI docs - compare with these contracts
   - Endpoint paths, methods, and responses MUST match exactly

3. **Authentication Middleware**:
   ```python
   # Extract user_id from validated JWT
   # Inject as dependency into protected endpoints
   # Verify user_id in path matches authenticated user
   ```

4. **User Data Isolation** (MANDATORY):
   ```python
   # CORRECT: Filter by authenticated user
   tasks = session.exec(
       select(Task).where(Task.user_id == current_user.id)
   ).all()

   # WRONG: Query without user_id filter
   tasks = session.exec(select(Task)).all()  # ❌ VIOLATES SECURITY
   ```

5. **Authorization Responses**:
   ```python
   # Return 404 (not 403) for unauthorized access
   if task.user_id != current_user.id:
       raise HTTPException(status_code=404, detail="Resource not found")
   ```

### For Frontend Implementation (Next.js)

1. **Generate Type-Safe API Client**:
   ```bash
   # Use OpenAPI schemas to generate TypeScript types
   # Create fetch-based client matching endpoint signatures
   ```

2. **API Client Structure** (`lib/api.ts`):
   ```typescript
   // Authentication
   export async function register(email: string, password: string): Promise<RegisterResponse>
   export async function login(email: string, password: string): Promise<LoginResponse>

   // Tasks
   export async function listTasks(userId: string, completed?: boolean): Promise<TaskListResponse>
   export async function createTask(userId: string, data: TaskCreateRequest): Promise<TaskResponse>
   export async function getTask(userId: string, taskId: number): Promise<TaskResponse>
   export async function updateTask(userId: string, taskId: number, data: TaskUpdateRequest): Promise<TaskResponse>
   export async function patchTask(userId: string, taskId: number, data: TaskPatchRequest): Promise<TaskResponse>
   export async function deleteTask(userId: string, taskId: number): Promise<void>
   ```

3. **Error Handling**:
   ```typescript
   // Handle 401 - Redirect to login
   // Handle 404 - Show "Not found" message
   // Handle 400/422 - Show validation errors
   ```

4. **JWT Token Management**:
   ```typescript
   // Token stored in httpOnly cookie (automatic)
   // Include Authorization header in all requests:
   // Authorization: Bearer <token>
   ```

### Contract Validation

**Backend Validation** (FastAPI):
```bash
# 1. Start backend server
uvicorn main:app --reload

# 2. Access auto-generated OpenAPI docs
open http://localhost:8000/docs

# 3. Compare with contracts in this directory
# - All endpoints present?
# - Schema definitions match?
# - Response codes match?
```

**Frontend Validation** (TypeScript):
```bash
# 1. Generate types from OpenAPI schemas
npx openapi-typescript auth.openapi.yaml -o lib/types/auth.ts
npx openapi-typescript tasks.openapi.yaml -o lib/types/tasks.ts

# 2. Use types in API client
# TypeScript compiler will catch mismatches
```

**Integration Testing**:
```bash
# Test actual API against contracts
pytest tests/integration/test_api_contracts.py

# Playwright E2E tests verify end-to-end flows
npx playwright test
```

## Key Design Decisions

### 1. User Data Isolation (Security Requirement)

**Problem**: How to ensure users can only access their own tasks?

**Solution**:
- user_id in URL path (`/api/{user_id}/tasks`)
- Backend extracts user_id from validated JWT
- Backend ALWAYS verifies path user_id matches authenticated user
- ALL database queries filter by `WHERE user_id = current_user.id`

**Why this approach**:
- Explicit authorization check on every request
- Fail-secure: Missing check results in 404 (safe default)
- Prevents accidental cross-user data exposure

### 2. 404 vs 403 for Authorization Failures

**Problem**: Should unauthorized access return 403 Forbidden or 404 Not Found?

**Solution**: Return 404 (not 403)

**Why**:
- 403 confirms resource exists (information leakage)
- Attacker can enumerate task IDs owned by other users
- 404 provides no confirmation (resource might not exist OR user lacks access)
- Security best practice for preventing enumeration attacks

### 3. PUT vs PATCH for Updates

**Problem**: When to use PUT vs PATCH for task updates?

**Solution**: Support both
- `PUT /tasks/{task_id}` - Full replacement (all fields required)
- `PATCH /tasks/{task_id}` - Partial update (only changed fields)

**Why**:
- PUT for full updates (e.g., edit form with all fields)
- PATCH for single-field updates (e.g., toggle completion checkbox)
- Better UX: Frontend doesn't need to send entire object for small changes

### 4. JWT in Cookie vs Authorization Header

**Problem**: Where should frontend store and send JWT token?

**Solution**: Both
- Server sets httpOnly cookie on login (XSS protection)
- Frontend sends Authorization header on requests (standard REST pattern)

**Why**:
- HttpOnly cookie: XSS protection (JavaScript can't access)
- Authorization header: Standard REST/HTTP pattern
- Better Auth handles both automatically

### 5. Error Response Format

**Problem**: How to structure error responses?

**Solution**: Two formats
- Simple errors: `{ "detail": "Error message" }`
- Validation errors: `{ "detail": [{ "loc": [...], "msg": "...", "type": "..." }] }`

**Why**:
- Matches FastAPI default error format
- Frontend can distinguish validation errors from other errors
- Validation errors include field location (helpful for form UX)

## Validation Rules Summary

### Authentication

| Field | Type | Constraints | Example |
|-------|------|-------------|---------|
| email | string | Format: email, 5-255 chars | user@example.com |
| password | string | Min 8 chars (before hashing) | securepassword123 |

### Tasks

| Field | Type | Constraints | Example |
|-------|------|-------------|---------|
| id | integer | Auto-increment, primary key | 1 |
| user_id | UUID | Foreign key to users.id | 550e8400-e29b-41d4-a716-446655440000 |
| title | string | Required, 1-200 chars | Complete project documentation |
| description | string\|null | Optional, max 1000 chars | Write comprehensive API docs |
| completed | boolean | Default: false | true |
| created_at | datetime | Auto-generated (UTC, ISO 8601) | 2025-12-12T10:00:00Z |
| updated_at | datetime | Auto-updated on change (UTC) | 2025-12-12T16:00:00Z |

## HTTP Status Code Reference

| Code | Meaning | When to Use |
|------|---------|-------------|
| 200 OK | Success (read/update) | GET, PUT, PATCH succeeded |
| 201 Created | Resource created | POST succeeded |
| 204 No Content | Success (no body) | DELETE succeeded |
| 400 Bad Request | Validation error | Business logic validation failed |
| 401 Unauthorized | Authentication failed | Missing/invalid JWT token |
| 404 Not Found | Resource not found | Resource doesn't exist OR authorization failed |
| 409 Conflict | Duplicate resource | Email already exists |
| 422 Unprocessable Entity | Malformed request | Pydantic validation failed |

## Security Checklist

Before implementation, verify these security requirements are met:

**Authentication**:
- [ ] Passwords hashed with bcrypt (cost factor 12)
- [ ] JWT tokens signed with BETTER_AUTH_SECRET
- [ ] JWT expiration set to 7 days
- [ ] Tokens stored in httpOnly cookies (XSS protection)
- [ ] Generic error messages on login failure (no email enumeration)

**Authorization**:
- [ ] ALL task endpoints require JWT authentication
- [ ] user_id in path verified against authenticated user on EVERY request
- [ ] Database queries filter by `WHERE user_id = current_user.id`
- [ ] Unauthorized access returns 404 (not 403)
- [ ] user_id extracted from JWT (NEVER from request parameters)

**Input Validation**:
- [ ] Email format validated (regex)
- [ ] Password minimum length enforced (8 chars)
- [ ] Title length validated (1-200 chars)
- [ ] Description length validated (max 1000 chars)
- [ ] SQL injection prevented (SQLModel parameterized queries)

**Data Integrity**:
- [ ] Foreign key constraint on tasks.user_id
- [ ] Cascade delete: Deleting user deletes tasks
- [ ] Timestamps auto-generated and auto-updated
- [ ] Email uniqueness enforced at database level

## Next Steps

1. **Backend Implementation**:
   - Generate FastAPI endpoints from contracts
   - Implement Pydantic schemas matching OpenAPI schemas
   - Create SQLModel models (User, Task)
   - Implement JWT authentication middleware
   - Write integration tests validating contract compliance

2. **Frontend Implementation**:
   - Generate TypeScript types from OpenAPI schemas
   - Create type-safe API client (`lib/api.ts`)
   - Implement Better Auth configuration
   - Create React components using API client
   - Write component tests and E2E tests

3. **Contract Testing**:
   - Backend: Compare auto-generated OpenAPI with these contracts
   - Frontend: TypeScript type checking validates client matches contracts
   - Integration: pytest tests verify backend matches contracts
   - E2E: Playwright tests verify end-to-end flows

4. **Documentation**:
   - FastAPI auto-generates Swagger UI from code
   - Verify Swagger UI matches these contracts
   - Keep contracts as source of truth (update if backend changes)

## References

- **OpenAPI Specification**: https://spec.openapis.org/oas/v3.0.3
- **FastAPI OpenAPI**: https://fastapi.tiangolo.com/tutorial/metadata/
- **Pydantic Validation**: https://docs.pydantic.dev/latest/
- **SQLModel**: https://sqlmodel.tiangolo.com/
- **Better Auth**: https://www.better-auth.com/docs
- **Next.js App Router**: https://nextjs.org/docs/app

## Contract Versioning

**Current Version**: 1.0.0

**Versioning Strategy**:
- MAJOR: Breaking changes to endpoint paths, request/response schemas
- MINOR: New endpoints, optional fields added
- PATCH: Documentation updates, clarifications

**Breaking Changes**:
If API contracts change incompatibly:
1. Increment MAJOR version (e.g., 1.0.0 → 2.0.0)
2. Update both frontend and backend simultaneously
3. Document migration path in CHANGELOG.md

**Non-Breaking Changes**:
If adding new endpoints or optional fields:
1. Increment MINOR version (e.g., 1.0.0 → 1.1.0)
2. Backend can deploy independently
3. Frontend can adopt new features incrementally

---

**Contract Status**: ✅ Design Complete - Ready for Implementation

**Constitutional Compliance**: ✅ All security requirements met

**Next Command**: `/sp.tasks` to generate implementation task breakdown
