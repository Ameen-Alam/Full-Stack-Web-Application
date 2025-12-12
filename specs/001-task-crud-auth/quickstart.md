# Quickstart Guide - Task Manager Full-Stack Application

**Feature**: Task CRUD Operations with Authentication
**Date**: 2025-12-12
**Estimated Setup Time**: < 10 minutes

## Overview

This guide will help you set up the Task Manager application locally using Docker Compose. You'll have a fully functional full-stack application with authentication running in under 10 minutes.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Docker Compose Stack                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Frontend   │  │   Backend    │  │   Database   │    │
│  │  Next.js 16+ │  │  FastAPI     │  │ PostgreSQL16 │    │
│  │  Port: 3000  │  │  Port: 8000  │  │  Port: 5432  │    │
│  │              │  │              │  │              │    │
│  │ • App Router │  │ • SQLModel   │  │ • Neon       │    │
│  │ • Tailwind   │  │ • JWT Auth   │  │ • Alembic    │    │
│  │ • Better Auth│  │ • OpenAPI    │  │ • Volume     │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│         │                  │                  │           │
│         └──────────────────┴──────────────────┘           │
│              HTTP + JWT Authentication                    │
└─────────────────────────────────────────────────────────────┘
```

## Prerequisites

### Required Software

1. **Docker Desktop** (version 20.10+)
   - Download: https://www.docker.com/products/docker-desktop
   - Verify: `docker --version` and `docker-compose --version`

2. **Git** (version 2.30+)
   - Download: https://git-scm.com/downloads
   - Verify: `git --version`

3. **Modern Web Browser**
   - Chrome, Firefox, Safari, or Edge (latest version)

### Optional (for direct development)

- **Node.js 20+** and **npm** (if developing frontend outside Docker)
- **Python 3.13+** and **UV** (if developing backend outside Docker)

## Quick Setup (3 Steps)

### Step 1: Clone Repository

```bash
# Clone the repository
git clone <repository-url>
cd Full-Stack-Web-Application

# Checkout feature branch (if not on main)
git checkout 001-task-crud-auth
```

### Step 2: Configure Environment Variables

Create environment files for local development:

**Backend Environment** (`.env` in root):
```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# Required variables:
# - DATABASE_URL (PostgreSQL connection string)
# - BETTER_AUTH_SECRET (shared secret for JWT validation)
# - ENVIRONMENT (development, staging, production)
```

**Example `.env` file**:
```env
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres@db:5432/tasks_db

# Authentication (CRITICAL: Change in production!)
BETTER_AUTH_SECRET=your-super-secret-key-change-in-production-min-32-chars

# Application Configuration
ENVIRONMENT=development
DEBUG=true

# CORS Configuration (for local development)
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# JWT Configuration
JWT_ALGORITHM=HS256
JWT_EXPIRATION_DAYS=7
```

**Frontend Environment** (`frontend/.env.local`):
```bash
# Copy example environment file
cp frontend/.env.local.example frontend/.env.local
```

**Example `frontend/.env.local` file**:
```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Better Auth Configuration (MUST match backend BETTER_AUTH_SECRET)
BETTER_AUTH_SECRET=your-super-secret-key-change-in-production-min-32-chars
BETTER_AUTH_URL=http://localhost:3000

# Environment
NODE_ENV=development
```

### Step 3: Start Application

```bash
# Start all services (database, backend, frontend)
docker-compose up

# Or run in detached mode (background)
docker-compose up -d

# View logs (if running detached)
docker-compose logs -f
```

**Expected Output**:
```
✅ Database container started (PostgreSQL 16)
✅ Running database migrations (Alembic)
✅ Backend container started (FastAPI on port 8000)
✅ Frontend container started (Next.js on port 3000)
```

**First-time setup** (database initialization):
- Migrations run automatically on first start
- Creates `users` and `tasks` tables
- Seeds no data (empty database - register first user)

## Accessing the Application

Once all containers are running, access the application:

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:3000 | Next.js application (main UI) |
| **Backend API** | http://localhost:8000 | FastAPI REST API |
| **API Documentation** | http://localhost:8000/docs | Auto-generated Swagger UI (OpenAPI) |
| **API Redoc** | http://localhost:8000/redoc | Alternative API documentation |
| **Database** | localhost:5432 | PostgreSQL (connect with pgAdmin/DBeaver) |

### First-Time User Flow

1. **Open Frontend**: Navigate to http://localhost:3000
2. **Register Account**: Click "Sign Up" and create account with email/password
3. **Login**: Use credentials to log in
4. **Dashboard**: View empty task list (no tasks yet)
5. **Create Task**: Click "Add Task" and create your first task
6. **Manage Tasks**: Update, complete, or delete tasks

## Development Workflow

### Hot Reload (Fast Iteration)

Both frontend and backend support hot reload for rapid development:

**Frontend** (Next.js):
- Edit files in `frontend/` directory
- Changes detected automatically
- Browser refreshes with Fast Refresh (< 1 second)
- Example: Edit `frontend/app/page.tsx` and see changes immediately

**Backend** (FastAPI):
- Edit files in `backend/src/` directory
- Changes detected automatically
- Uvicorn restarts server (< 2 seconds)
- Example: Edit `backend/src/routers/tasks.py` and test new endpoint

**Database** (PostgreSQL):
- Data persisted in Docker volume
- Survives container restarts
- To reset: `docker-compose down -v` (deletes volume)

### Running Tests

**Backend Tests** (pytest):
```bash
# Run all backend tests
docker-compose exec backend pytest

# Run with coverage report
docker-compose exec backend pytest --cov=src --cov-report=html

# Run specific test file
docker-compose exec backend pytest tests/test_auth.py

# Run with verbose output
docker-compose exec backend pytest -v
```

**Frontend Tests** (Jest):
```bash
# Run all frontend tests
docker-compose exec frontend npm test

# Run with coverage
docker-compose exec frontend npm test -- --coverage

# Run in watch mode (re-run on file changes)
docker-compose exec frontend npm test -- --watch
```

**E2E Tests** (Playwright):
```bash
# Run end-to-end tests
docker-compose exec frontend npx playwright test

# Run with UI (interactive)
docker-compose exec frontend npx playwright test --ui

# Run specific test file
docker-compose exec frontend npx playwright test tests/e2e/auth.spec.ts
```

### Database Migrations

**Create New Migration** (after modifying SQLModel models):
```bash
# Auto-generate migration from model changes
docker-compose exec backend alembic revision --autogenerate -m "description of change"

# Example: Add priority field to tasks
docker-compose exec backend alembic revision --autogenerate -m "add priority field to tasks"
```

**Apply Migrations**:
```bash
# Apply all pending migrations
docker-compose exec backend alembic upgrade head

# Rollback last migration
docker-compose exec backend alembic downgrade -1

# View migration history
docker-compose exec backend alembic history
```

**Reset Database** (destructive - use for development only):
```bash
# Stop containers and delete volumes
docker-compose down -v

# Restart (will run migrations from scratch)
docker-compose up
```

### Database Access

**Using Docker Exec**:
```bash
# Access PostgreSQL CLI (psql)
docker-compose exec db psql -U postgres -d tasks_db

# Example queries:
# SELECT * FROM users;
# SELECT * FROM tasks WHERE user_id = '<uuid>';
# \dt (list tables)
# \q (quit)
```

**Using Database Client** (pgAdmin, DBeaver, TablePlus):
```
Host: localhost
Port: 5432
Database: tasks_db
Username: postgres
Password: postgres
```

### Viewing Logs

**All Services**:
```bash
docker-compose logs -f
```

**Specific Service**:
```bash
# Frontend logs
docker-compose logs -f frontend

# Backend logs
docker-compose logs -f backend

# Database logs
docker-compose logs -f db
```

**Tail Last N Lines**:
```bash
docker-compose logs --tail=100 backend
```

### Stopping the Application

```bash
# Stop all containers (preserves data)
docker-compose down

# Stop and remove volumes (deletes database data)
docker-compose down -v

# Stop and remove images (full cleanup)
docker-compose down --rmi all -v
```

### Rebuilding After Changes

**When to Rebuild**:
- Changed `Dockerfile` or `Dockerfile.dev`
- Changed `docker-compose.yml`
- Changed `package.json` or `pyproject.toml` (dependencies)

**Rebuild Commands**:
```bash
# Rebuild all services
docker-compose up --build

# Rebuild specific service
docker-compose up --build frontend

# Force rebuild (ignore cache)
docker-compose build --no-cache
```

## Project Structure

```
Full-Stack-Web-Application/
├── frontend/                         # Next.js 16+ Application
│   ├── app/                          # App Router (NOT Pages Router)
│   │   ├── layout.tsx                # Root layout (Server Component)
│   │   ├── page.tsx                  # Home/dashboard page
│   │   ├── register/                 # Registration page
│   │   ├── login/                    # Login page
│   │   └── tasks/                    # Task management pages
│   ├── components/
│   │   ├── ui/                       # Reusable UI components
│   │   ├── TaskList.tsx              # Client Component
│   │   └── TaskForm.tsx              # Client Component
│   ├── lib/
│   │   ├── api.ts                    # Type-safe API client
│   │   └── auth.ts                   # Better Auth configuration
│   ├── public/                       # Static assets
│   ├── package.json                  # Frontend dependencies
│   ├── tsconfig.json                 # TypeScript configuration
│   ├── tailwind.config.ts            # Tailwind CSS configuration
│   ├── next.config.js                # Next.js configuration
│   ├── Dockerfile.dev                # Development Dockerfile
│   └── CLAUDE.md                     # Frontend-specific agent instructions
│
├── backend/                          # FastAPI Application
│   ├── src/
│   │   ├── main.py                   # FastAPI entry point
│   │   ├── models/
│   │   │   ├── user.py               # User SQLModel
│   │   │   └── task.py               # Task SQLModel
│   │   ├── schemas/
│   │   │   ├── auth.py               # Pydantic schemas (auth)
│   │   │   └── task.py               # Pydantic schemas (tasks)
│   │   ├── routers/
│   │   │   ├── auth.py               # Authentication endpoints
│   │   │   └── tasks.py              # Task CRUD endpoints
│   │   ├── middleware/
│   │   │   └── auth.py               # JWT validation middleware
│   │   ├── utils/
│   │   │   ├── security.py           # bcrypt, JWT utils
│   │   │   └── database.py           # Database session management
│   │   └── config.py                 # Application configuration
│   ├── tests/
│   │   ├── test_auth.py              # Authentication tests
│   │   ├── test_tasks.py             # Task CRUD tests
│   │   └── conftest.py               # Pytest fixtures
│   ├── alembic/                      # Database migrations
│   │   ├── versions/                 # Migration files
│   │   └── env.py                    # Alembic configuration
│   ├── pyproject.toml                # Python dependencies (UV)
│   ├── alembic.ini                   # Alembic configuration
│   ├── Dockerfile.dev                # Development Dockerfile
│   └── CLAUDE.md                     # Backend-specific agent instructions
│
├── specs/                            # Feature specifications
│   └── 001-task-crud-auth/
│       ├── spec.md                   # Feature specification
│       ├── plan.md                   # Architecture plan
│       ├── tasks.md                  # Implementation tasks
│       ├── data-model.md             # Database schema
│       ├── research.md               # Technology research
│       ├── quickstart.md             # This file
│       └── contracts/                # API contracts (OpenAPI)
│           ├── auth.openapi.yaml     # Authentication API
│           ├── tasks.openapi.yaml    # Tasks API
│           └── README.md             # Contract documentation
│
├── .specify/                         # SpecKit Plus framework
│   ├── memory/
│   │   └── constitution.md           # Project principles
│   ├── templates/                    # Document templates
│   └── scripts/                      # Automation scripts
│
├── history/                          # Project history
│   ├── adr/                          # Architecture Decision Records
│   └── prompts/                      # Prompt History Records
│
├── docker-compose.yml                # Docker orchestration
├── .env                              # Environment variables (NOT committed)
├── .env.example                      # Example environment file
├── .gitignore                        # Git ignore rules
├── CLAUDE.md                         # Root agent instructions
└── README.md                         # Project README
```

## Common Tasks

### Add New Database Field

1. **Update SQLModel Model** (`backend/src/models/task.py`):
   ```python
   class Task(SQLModel, table=True):
       # ... existing fields ...
       priority: int = Field(default=1, ge=1, le=5)  # New field
   ```

2. **Generate Migration**:
   ```bash
   docker-compose exec backend alembic revision --autogenerate -m "add priority to tasks"
   ```

3. **Review Migration** (check `backend/alembic/versions/<hash>_add_priority_to_tasks.py`)

4. **Apply Migration**:
   ```bash
   docker-compose exec backend alembic upgrade head
   ```

5. **Update Pydantic Schemas** (`backend/src/schemas/task.py`):
   ```python
   class TaskCreate(BaseModel):
       title: str
       description: Optional[str] = None
       priority: int = 1  # Add to create schema
   ```

6. **Update Frontend Types** (regenerate from OpenAPI or manual update)

### Add New API Endpoint

1. **Define OpenAPI Contract** (`specs/001-task-crud-auth/contracts/tasks.openapi.yaml`)
2. **Implement Backend Endpoint** (`backend/src/routers/tasks.py`)
3. **Write Tests** (`backend/tests/test_tasks.py`)
4. **Update Frontend API Client** (`frontend/lib/api.ts`)
5. **Verify in Swagger UI** (http://localhost:8000/docs)

### Debug Backend Issues

```bash
# View backend logs
docker-compose logs -f backend

# Access backend shell
docker-compose exec backend /bin/bash

# Test endpoint with curl
curl -X GET http://localhost:8000/api/health

# Check database connection
docker-compose exec backend python -c "from src.utils.database import engine; print(engine)"
```

### Debug Frontend Issues

```bash
# View frontend logs
docker-compose logs -f frontend

# Access frontend shell
docker-compose exec frontend /bin/sh

# Check environment variables
docker-compose exec frontend env | grep NEXT_PUBLIC

# Rebuild frontend (clear cache)
docker-compose up --build frontend
```

## Production Deployment

### Environment Differences

| Aspect | Development (Local) | Production (Neon) |
|--------|---------------------|-------------------|
| Database | Docker PostgreSQL | Neon Serverless PostgreSQL |
| DATABASE_URL | postgresql://postgres:postgres@db:5432/tasks_db | postgresql://user:pass@neon-host/tasks_db?sslmode=require |
| Frontend | Docker container | Vercel / Cloud Run |
| Backend | Docker container | Cloud Run / Railway |
| BETTER_AUTH_SECRET | Dev placeholder | Strong random secret (min 32 chars) |
| DEBUG | true | false |
| CORS_ORIGINS | localhost:3000 | Production domain |

### Production Checklist

**Before deploying to production**:

- [ ] Change BETTER_AUTH_SECRET to strong random value (min 32 characters)
- [ ] Update DATABASE_URL to Neon connection string
- [ ] Set ENVIRONMENT=production
- [ ] Set DEBUG=false
- [ ] Update CORS_ORIGINS to production domain
- [ ] Review all API endpoints for security
- [ ] Run full test suite (backend + frontend + E2E)
- [ ] Run database migrations on production database
- [ ] Set up SSL/TLS certificates (HTTPS)
- [ ] Configure logging and monitoring
- [ ] Set up backup strategy for database
- [ ] Document rollback procedure

**Neon Database Setup**:
```bash
# 1. Create Neon project at https://neon.tech
# 2. Copy connection string
# 3. Update .env:
DATABASE_URL=postgresql://user:password@neon-host.neon.tech/tasks_db?sslmode=require

# 4. Run migrations
alembic upgrade head
```

## Troubleshooting

### Port Already in Use

**Problem**: Port 3000, 8000, or 5432 already in use

**Solution**:
```bash
# Find process using port
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill process or change port in docker-compose.yml
```

### Database Connection Refused

**Problem**: Backend can't connect to database

**Solution**:
```bash
# Check if database container is running
docker-compose ps

# Check database logs
docker-compose logs db

# Restart database
docker-compose restart db

# Verify DATABASE_URL in .env matches docker-compose.yml
```

### Frontend Can't Reach Backend

**Problem**: API calls fail with CORS or connection errors

**Solution**:
```bash
# 1. Check NEXT_PUBLIC_API_URL in frontend/.env.local
# Should be: http://localhost:8000

# 2. Verify backend is running
curl http://localhost:8000/docs

# 3. Check CORS_ORIGINS in backend .env
# Should include: http://localhost:3000
```

### Migrations Fail

**Problem**: Alembic migration fails or is stuck

**Solution**:
```bash
# Check current migration version
docker-compose exec backend alembic current

# View migration history
docker-compose exec backend alembic history

# If stuck, reset database (DEVELOPMENT ONLY - DESTRUCTIVE)
docker-compose down -v
docker-compose up

# For production, diagnose specific error and create manual migration
```

### Hot Reload Not Working

**Problem**: Code changes not reflected in running application

**Solution**:
```bash
# Frontend: Check volume mounts in docker-compose.yml
# Should have: ./frontend:/app

# Backend: Check volume mounts
# Should have: ./backend/src:/app/src

# Rebuild containers
docker-compose up --build
```

### Authentication Token Issues

**Problem**: JWT token invalid or not being sent

**Solution**:
```bash
# 1. Verify BETTER_AUTH_SECRET matches in frontend/.env.local and backend .env
# 2. Check token in browser DevTools > Application > Cookies
# 3. Verify Authorization header in Network tab
# 4. Check backend logs for JWT validation errors
```

## Performance Optimization

### Development Performance

**Slow Docker Builds**:
- Use Docker BuildKit: `DOCKER_BUILDKIT=1 docker-compose build`
- Add `.dockerignore` to exclude node_modules, .git, etc.

**Slow Hot Reload**:
- Use volume mounts for code (already configured)
- Exclude node_modules from volume mounts
- Use native file watching (nodemon, uvicorn --reload)

**Database Performance**:
- Indexes already created on foreign keys and frequently queried fields
- Use connection pooling (configured in SQLAlchemy)
- Monitor slow queries with `EXPLAIN ANALYZE` in psql

## Next Steps

After completing quickstart setup:

1. **Explore API Documentation**: http://localhost:8000/docs
2. **Review API Contracts**: `specs/001-task-crud-auth/contracts/`
3. **Read Implementation Plan**: `specs/001-task-crud-auth/plan.md`
4. **Check Tasks Breakdown**: `specs/001-task-crud-auth/tasks.md` (generate with `/sp.tasks`)
5. **Review Constitution**: `.specify/memory/constitution.md`

## Additional Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **FastAPI Documentation**: https://fastapi.tiangolo.com/
- **SQLModel Documentation**: https://sqlmodel.tiangolo.com/
- **Better Auth Documentation**: https://www.better-auth.com/docs
- **Docker Compose Documentation**: https://docs.docker.com/compose/
- **PostgreSQL Documentation**: https://www.postgresql.org/docs/16/
- **Neon Documentation**: https://neon.tech/docs

## Support

If you encounter issues not covered in this guide:

1. Check container logs: `docker-compose logs -f`
2. Verify environment variables in `.env` files
3. Review error messages in browser DevTools console
4. Check API responses in Network tab
5. Test endpoints directly with Swagger UI (http://localhost:8000/docs)

---

**Quickstart Status**: ✅ Complete - Ready for Development

**Estimated Setup Time**: < 10 minutes (first time), < 2 minutes (subsequent)

**Next Command**: `/sp.tasks` to generate implementation task breakdown
