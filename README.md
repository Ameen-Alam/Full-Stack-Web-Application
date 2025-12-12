# The Evolution of Todo - Phase II: Full-Stack Web Application

A production-ready full-stack task management application built with Next.js 16+, FastAPI, and PostgreSQL.

## Features

- User authentication with JWT tokens (7-day expiration)
- Complete CRUD operations for tasks
- User data isolation (strict security)
- Real-time hot reload during development
- Docker Compose orchestration
- Production-ready deployment to Neon PostgreSQL

## Technology Stack

**Frontend:**
- Next.js 16+ (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- Better Auth (JWT plugin)
- React Server Components

**Backend:**
- FastAPI 0.115+
- SQLModel ORM
- Python 3.13+
- UV package manager
- PostgreSQL 16

**Database:**
- Local: PostgreSQL 16 (Docker)
- Production: Neon Serverless PostgreSQL

## Quick Start

### Prerequisites

- Docker Desktop 24+
- Git

### Setup

1. Clone repository:
```bash
git clone <repo-url>
cd Full-Stack-Web-Application
```

2. Copy environment templates:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

3. Start all services:
```bash
docker-compose up
```

4. Access application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Database: localhost:5432 (postgres/postgres)

### Development Workflow

**Run tests:**
```bash
# Backend tests
docker-compose exec backend pytest

# Frontend tests
docker-compose exec frontend npm test
```

**Database migrations:**
```bash
# Create migration
docker-compose exec backend alembic revision --autogenerate -m "description"

# Apply migrations
docker-compose exec backend alembic upgrade head
```

**Access database:**
```bash
docker-compose exec db psql -U postgres -d tasks_db
```

## Project Structure

```
/
├── frontend/              # Next.js 16+ App Router
│   ├── app/              # App Router pages
│   ├── components/       # React components
│   ├── lib/             # API client, utilities
│   └── tests/           # Jest, Playwright tests
├── backend/              # FastAPI application
│   ├── src/
│   │   ├── models/      # SQLModel database models
│   │   ├── schemas/     # Pydantic schemas
│   │   ├── routers/     # API endpoints
│   │   └── middleware/  # JWT authentication
│   ├── tests/           # pytest tests
│   └── alembic/         # Database migrations
├── specs/                # Feature specifications
├── history/
│   ├── adr/             # Architecture Decision Records
│   └── prompts/         # Prompt History Records
└── docker-compose.yml    # Local development orchestration
```

## User Stories

**Phase II delivers 7 user stories:**

1. **User Registration (P1)**: Create account with email/password
2. **User Login (P1)**: Authenticate with JWT tokens
3. **View All Tasks (P2)**: Display user's tasks with data isolation
4. **Create New Task (P2)**: Add tasks with title and description
5. **Toggle Complete/Incomplete (P3)**: Mark tasks done/undone
6. **Update Task (P3)**: Edit task title and description
7. **Delete Task (P4)**: Permanently remove tasks

## Security

**Critical Requirements:**
- All database queries filter by user_id (strict data isolation)
- JWT validation on all protected endpoints
- Passwords hashed with bcrypt (never plaintext)
- 404 responses for unauthorized access (prevent information leakage)
- SQL injection prevention via parameterized queries
- XSS prevention via input sanitization

## Performance

- API response time: <200ms (p95)
- Hot reload: <3 seconds for code changes
- Indexed queries: user_id, completed, email
- Connection pooling enabled
- Server Components reduce JavaScript bundle size

## Testing

**Coverage Target**: 80%+ for frontend and backend

**Test Types:**
- Unit tests (pytest, Jest)
- Integration tests (API contracts, user isolation)
- E2E tests (Playwright - full user flows)

## Deployment

### Production Environment Variables

**Backend (.env):**
```bash
DATABASE_URL=postgresql://user:pass@neon-host.neon.tech/tasks_db?sslmode=require
BETTER_AUTH_SECRET=your-production-secret-key
JWT_SECRET_KEY=your-production-jwt-secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_DAYS=7
```

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_API_URL=https://your-backend-api.com
BETTER_AUTH_SECRET=your-production-secret-key
```

### Deploy to Production

1. Build Docker images
2. Deploy backend container to Railway/Cloud Run
3. Deploy frontend to Vercel
4. Configure Neon PostgreSQL connection
5. Run migrations: `alembic upgrade head`
6. Set environment variables in deployment platforms

## Documentation

- **Specification**: [specs/001-task-crud-auth/spec.md](specs/001-task-crud-auth/spec.md)
- **Architecture Plan**: [specs/001-task-crud-auth/plan.md](specs/001-task-crud-auth/plan.md)
- **API Contracts**: [specs/001-task-crud-auth/contracts/](specs/001-task-crud-auth/contracts/)
- **Data Model**: [specs/001-task-crud-auth/data-model.md](specs/001-task-crud-auth/data-model.md)
- **Quickstart Guide**: [specs/001-task-crud-auth/quickstart.md](specs/001-task-crud-auth/quickstart.md)

## Contributing

This project follows Spec-Driven Development (SDD):
1. Write specification first
2. Create architecture plan and ADRs
3. Generate tasks
4. Implement with TDD (red-green-refactor)
5. Maintain 80%+ test coverage

## License

MIT
