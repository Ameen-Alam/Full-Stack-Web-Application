# Data Model: Task CRUD Operations with Authentication

**Feature**: Task CRUD Operations with Authentication
**Date**: 2025-12-12
**Database**: PostgreSQL 16 (SQLModel ORM)

## Overview

The data model consists of two primary entities: **User** and **Task**. The relationship is one-to-many: one user owns many tasks. All task queries must filter by user_id to ensure data isolation.

## Entity Definitions

### User Entity

**Table Name**: `users`

**Purpose**: Represents an authenticated account in the system. Users can register, log in, and manage their personal tasks.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, NOT NULL, DEFAULT gen_random_uuid() | Unique identifier for user |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL, INDEX | User's email address (login credential) |
| `password_hash` | VARCHAR(255) | NOT NULL | bcrypt hashed password (NEVER plaintext) |
| `created_at` | TIMESTAMP WITH TIME ZONE | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Account creation timestamp (UTC) |
| `updated_at` | TIMESTAMP WITH TIME ZONE | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp (UTC, auto-updated) |

**Indexes**:
- PRIMARY KEY on `id`
- UNIQUE INDEX on `email` (fast authentication lookup)

**Constraints**:
- Email must be unique (enforced at database level)
- Email format validated at application layer (regex)
- Password minimum 8 characters (validated at application layer)
- Password hashed with bcrypt before storage

**SQLModel Definition** (simplified):
```python
from sqlmodel import SQLModel, Field
from uuid import UUID, uuid4
from datetime import datetime

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True, index=True, max_length=255)
    password_hash: str = Field(max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship (not stored in DB, SQLModel only)
    tasks: list["Task"] = Relationship(back_populates="owner", cascade_delete=True)
```

**Validation Rules**:
- Email: Must match regex pattern `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`
- Password: Minimum 8 characters (application layer), hashed with bcrypt cost factor 12

---

### Task Entity

**Table Name**: `tasks`

**Purpose**: Represents a todo item belonging to a specific user. Tasks have a title, optional description, and completion status.

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY, AUTO_INCREMENT, NOT NULL | Unique identifier for task |
| `user_id` | UUID | FOREIGN KEY (users.id), NOT NULL, INDEX | Owner reference (foreign key to users table) |
| `title` | VARCHAR(200) | NOT NULL | Task title (1-200 characters) |
| `description` | TEXT | NULLABLE | Optional task description (max 1000 characters) |
| `completed` | BOOLEAN | NOT NULL, DEFAULT FALSE, INDEX | Completion status (true = completed, false = incomplete) |
| `created_at` | TIMESTAMP WITH TIME ZONE | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Task creation timestamp (UTC) |
| `updated_at` | TIMESTAMP WITH TIME ZONE | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last update timestamp (UTC, auto-updated on modifications) |

**Indexes**:
- PRIMARY KEY on `id`
- FOREIGN KEY INDEX on `user_id` (efficient filtering by owner)
- INDEX on `completed` (optimize status filtering)

**Constraints**:
- user_id references users.id (foreign key)
- ON DELETE CASCADE: Deleting user deletes all their tasks
- Title length: 1-200 characters (validated at application layer)
- Description length: max 1000 characters (validated at application layer)

**SQLModel Definition** (simplified):
```python
from sqlmodel import SQLModel, Field, Relationship
from uuid import UUID
from datetime import datetime
from typing import Optional

class Task(SQLModel, table=True):
    __tablename__ = "tasks"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: UUID = Field(foreign_key="users.id", index=True)
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool = Field(default=False, index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship (not stored in DB, SQLModel only)
    owner: User = Relationship(back_populates="tasks")
```

**Validation Rules**:
- Title: Required, 1-200 characters
- Description: Optional, max 1000 characters
- Completed: Boolean only (true/false, no intermediate states)
- user_id: Must exist in users table (foreign key constraint)

---

## Relationships

### User → Tasks (One-to-Many)

**Relationship Type**: One User has Many Tasks

**Implementation**:
- Foreign key `tasks.user_id` references `users.id`
- Cascade delete: When user is deleted, all their tasks are deleted (ON DELETE CASCADE)
- SQLModel Relationship for ORM navigation

**Query Pattern** (CRITICAL - User Data Isolation):
```python
# CORRECT: Always filter by user_id
tasks = session.exec(
    select(Task).where(Task.user_id == current_user.id)
).all()

# WRONG: Never query without user_id filter
tasks = session.exec(select(Task)).all()  # ❌ VIOLATES DATA ISOLATION
```

---

## State Transitions

### Task Completion States

**States**:
- `completed = False` (default): Task is incomplete
- `completed = True`: Task is complete

**Transitions**:
1. **Create Task**: Task created with `completed = False`
2. **Mark Complete**: `completed = False` → `completed = True`
3. **Mark Incomplete**: `completed = True` → `completed = False`

**Invariants**:
- No intermediate states (only true/false)
- Each toggle updates `updated_at` timestamp
- Completion status persists across sessions

**State Diagram**:
```
[New Task] → completed = False
    ↓                    ↑
    ↓                    ↑
    ↓  Mark Complete     ↑  Mark Incomplete
    ↓                    ↑
    ↓                    ↑
    ↓ → completed = True ↑
```

---

## Database Schema (SQL)

### Create Tables (PostgreSQL 16)

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Index on email for fast authentication lookup
CREATE INDEX idx_users_email ON users(email);

-- Tasks table
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_title_length CHECK (LENGTH(title) >= 1 AND LENGTH(title) <= 200),
    CONSTRAINT chk_description_length CHECK (description IS NULL OR LENGTH(description) <= 1000)
);

-- Indexes for performance
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_completed ON tasks(completed);

-- Trigger for auto-updating updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

---

## Data Integrity Rules

### User Data Isolation (CRITICAL SECURITY REQUIREMENT)

**Rule**: ALL task queries MUST filter by authenticated user's user_id

**Enforcement**:
1. Backend extracts `user_id` from validated JWT token
2. Dependency injection provides `current_user: User` to endpoints
3. All SQLModel queries include `.where(Task.user_id == current_user.id)`
4. Unauthorized access attempts return 404 (not 403) to prevent information leakage

**Example Queries**:

```python
# List user's tasks
tasks = session.exec(
    select(Task)
    .where(Task.user_id == current_user.id)
    .order_by(Task.created_at.desc())
).all()

# Get single task (with authorization check)
task = session.exec(
    select(Task)
    .where(Task.id == task_id)
    .where(Task.user_id == current_user.id)  # CRITICAL: User isolation
).first()

if not task:
    raise HTTPException(status_code=404, detail="Resource not found")  # Not 403
```

### Referential Integrity

**Foreign Key Constraint**:
- `tasks.user_id` MUST reference existing `users.id`
- Invalid user_id insertion prevented by database
- User deletion cascades to tasks (ON DELETE CASCADE)

**Orphaned Data Prevention**:
- PostgreSQL foreign key constraint ensures no orphaned tasks
- Cascade delete removes all user tasks when user deleted

---

## Migration Strategy

### Alembic Migrations

**Migration Files** (Alembic):
1. `001_create_users_table.py`: Create users table with indexes
2. `002_create_tasks_table.py`: Create tasks table with foreign key, indexes
3. `003_add_updated_at_triggers.py`: Add auto-update triggers

**Migration Commands**:
```bash
# Generate migration
alembic revision --autogenerate -m "create users and tasks tables"

# Apply migrations (development)
alembic upgrade head

# Apply migrations (production - Neon)
DATABASE_URL=postgresql://neon-connection-string alembic upgrade head
```

### Environment Parity

**Local Development** (Docker PostgreSQL):
```
DATABASE_URL=postgresql://postgres:postgres@db:5432/tasks_db
```

**Production** (Neon):
```
DATABASE_URL=postgresql://user:pass@neon-host.neon.tech/tasks_db?sslmode=require
```

**Schema Compatibility**:
- Same PostgreSQL 16 version
- Same SQL schema definition
- Same Alembic migrations
- Only connection string changes between environments

---

## Performance Considerations

### Query Optimization

**Indexed Columns**:
- `users.email`: UNIQUE INDEX (authentication lookups)
- `tasks.user_id`: FOREIGN KEY INDEX (filter user's tasks)
- `tasks.completed`: INDEX (status filtering)

**Expected Query Patterns**:
1. **User Login**: `SELECT * FROM users WHERE email = ?` (indexed)
2. **List User Tasks**: `SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC` (indexed)
3. **Get Single Task**: `SELECT * FROM tasks WHERE id = ? AND user_id = ?` (indexed on user_id)
4. **Filter Completed Tasks**: `SELECT * FROM tasks WHERE user_id = ? AND completed = TRUE` (indexed)

**N+1 Query Prevention**:
- SQLModel relationship loading (eager vs lazy)
- Avoid querying tasks in loop - use single query with WHERE IN

**Future Optimizations** (Phase III+):
- Pagination for task lists (LIMIT/OFFSET or cursor-based)
- Connection pooling configuration (already in SQLAlchemy)
- Query result caching (Redis - deferred)

---

## Security Considerations

### Password Security

**Storage**: NEVER store plaintext passwords
- Hash with bcrypt (cost factor 12)
- Store only `password_hash` in database
- Original password discarded after hashing

**Authentication Flow**:
1. User submits email + password
2. Backend retrieves user by email
3. Compare submitted password with `password_hash` using bcrypt.verify()
4. If match: Issue JWT token
5. If no match: Return generic "Invalid email or password" error

### User Data Isolation

**Query Filtering** (MANDATORY):
- ALL task queries include `WHERE user_id = current_user.id`
- Backend extracts user_id from validated JWT
- Never trust user_id from request parameters

**Authorization Failures**:
- Return 404 "Resource not found" (NOT 403 "Forbidden")
- Prevents information leakage (attacker can't enumerate IDs)

**SQL Injection Prevention**:
- SQLModel uses parameterized queries (automatic protection)
- Never concatenate SQL strings with user input

---

## Conclusion

The data model consists of two entities (User, Task) with a one-to-many relationship. Critical security requirements include user data isolation (ALL queries filter by user_id) and proper password hashing (bcrypt). Database schema is PostgreSQL 16 compatible with Docker (local) and Neon (production) environments.

**Next Steps**: Generate API contracts (contracts/), create quickstart.md
