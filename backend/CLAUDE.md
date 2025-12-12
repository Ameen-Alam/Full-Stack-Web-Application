# Backend Workspace Instructions - FastAPI with SQLModel

This workspace contains the FastAPI backend for the Evolution of Todo Phase II application.

## Technology Stack

- **Framework**: FastAPI 0.115+
- **Language**: Python 3.13+
- **Package Manager**: UV
- **ORM**: SQLModel (NOT raw SQLAlchemy)
- **Database**: PostgreSQL 16 (Docker local, Neon production)
- **Authentication**: JWT tokens (python-jose)
- **Password Hashing**: bcrypt (passlib)
- **Migrations**: Alembic
- **Testing**: pytest, pytest-asyncio, httpx

## Critical Requirements

### SQLModel ORM Rules

1. **Use SQLModel, NOT raw SQLAlchemy**: All database models must be SQLModel classes
2. **Type Hints Required**: All functions, parameters, return values must be type-hinted
3. **Pydantic v2 Integration**: Schemas use Pydantic v2 features
4. **Relationships**: Define foreign keys and relationships properly
5. **Field Validation**: Use `Field()` constraints (min_length, max_length)

### Security Requirements (NON-NEGOTIABLE)

1. **User Data Isolation**: ALL queries MUST filter by `user_id`
2. **Authorization**: Verify `user_id` in URL matches authenticated user
3. **JWT Validation**: All protected endpoints require valid JWT
4. **404 (not 403)**: Return 404 for unauthorized access (prevent info leakage)
5. **Password Hashing**: Always use bcrypt, NEVER plaintext
6. **SQL Injection Prevention**: SQLModel parameterized queries (automatic)

## Project Structure

```
backend/
├── src/
│   ├── main.py                # FastAPI app initialization
│   ├── config.py              # Environment variable management
│   ├── database.py            # Database connection, session
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py            # User SQLModel
│   │   └── task.py            # Task SQLModel
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── auth.py            # RegisterRequest, LoginRequest, etc.
│   │   └── task.py            # TaskCreate, TaskUpdate, TaskResponse
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py            # /api/auth/* endpoints
│   │   └── tasks.py           # /api/{user_id}/tasks/* endpoints
│   ├── middleware/
│   │   ├── __init__.py
│   │   └── auth.py            # JWT validation middleware
│   └── utils/
│       ├── __init__.py
│       ├── security.py        # bcrypt, JWT utilities
│       └── deps.py            # Dependency injection
├── tests/
│   ├── conftest.py            # pytest fixtures
│   ├── unit/
│   │   ├── test_models.py
│   │   └── test_security.py
│   └── integration/
│       ├── test_auth.py
│       ├── test_tasks.py
│       └── test_user_isolation.py  # CRITICAL: Test data isolation
├── alembic/
│   ├── versions/
│   ├── env.py
│   └── alembic.ini
├── pyproject.toml             # UV project configuration
└── .env                       # Environment variables
```

## Database Models (SQLModel)

### User Model

```python
# src/models/user.py
from sqlmodel import SQLModel, Field, Relationship
from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional

class User(SQLModel, table=True):
    __tablename__ = "users"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(unique=True, index=True, max_length=255)
    password_hash: str = Field(max_length=255)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Relationship (NOT stored in database)
    tasks: list["Task"] = Relationship(back_populates="owner", cascade_delete=True)
```

### Task Model

```python
# src/models/task.py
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

    # Relationship
    owner: User = Relationship(back_populates="tasks")
```

## Pydantic Schemas

### Authentication Schemas

```python
# src/schemas/auth.py
from pydantic import BaseModel, EmailStr, Field
from uuid import UUID

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict
```

### Task Schemas

```python
# src/schemas/task.py
from pydantic import BaseModel, Field
from uuid import UUID
from datetime import datetime
from typing import Optional

class TaskCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)

class TaskUpdateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    completed: bool

class TaskPatchRequest(BaseModel):
    completed: bool

class TaskResponse(BaseModel):
    id: int
    user_id: UUID
    title: str
    description: Optional[str]
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class TaskListResponse(BaseModel):
    tasks: list[TaskResponse]
```

## Security Utilities

### Password Hashing and JWT

```python
# src/utils/security.py
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hash password with bcrypt"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, secret_key: str, algorithm: str, expires_delta: timedelta) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    expire = datetime.utcnow() + expires_delta
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, secret_key, algorithm=algorithm)
    return encoded_jwt

def decode_access_token(token: str, secret_key: str, algorithm: str) -> dict:
    """Decode JWT access token"""
    payload = jwt.decode(token, secret_key, algorithms=[algorithm])
    return payload
```

## Dependency Injection

```python
# src/utils/deps.py
from fastapi import Depends, HTTPException, status, Cookie
from sqlmodel import Session
from typing import Optional
from uuid import UUID
from src.database import get_session
from src.utils.security import decode_access_token
from src.models.user import User
from src.config import settings

async def get_current_user(
    access_token: Optional[str] = Cookie(default=None),
    session: Session = Depends(get_session)
) -> User:
    """Extract and validate current user from JWT token"""
    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )

    try:
        payload = decode_access_token(
            access_token,
            settings.JWT_SECRET_KEY,
            settings.JWT_ALGORITHM
        )
        user_id: UUID = UUID(payload.get("sub"))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials"
        )

    user = session.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    return user
```

## API Endpoints Pattern

### Authentication Endpoint

```python
# src/routers/auth.py
from fastapi import APIRouter, HTTPException, status, Response, Depends
from sqlmodel import Session, select
from datetime import timedelta
from src.schemas.auth import RegisterRequest, LoginRequest, AuthResponse
from src.models.user import User
from src.utils.security import hash_password, verify_password, create_access_token
from src.database import get_session
from src.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
def register(request: RegisterRequest, session: Session = Depends(get_session)):
    """Register new user"""
    # Check if email exists
    existing_user = session.exec(select(User).where(User.email == request.email)).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists"
        )

    # Create user
    user = User(
        email=request.email,
        password_hash=hash_password(request.password)
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    return {"id": str(user.id), "email": user.email, "message": "Account created successfully"}

@router.post("/login", response_model=AuthResponse)
def login(request: LoginRequest, response: Response, session: Session = Depends(get_session)):
    """Authenticate user and issue JWT token"""
    # Get user by email
    user = session.exec(select(User).where(User.email == request.email)).first()
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Create access token
    access_token_expires = timedelta(days=settings.ACCESS_TOKEN_EXPIRE_DAYS)
    access_token = create_access_token(
        data={"sub": str(user.id)},
        secret_key=settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
        expires_delta=access_token_expires
    )

    # Set httpOnly cookie
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=settings.ACCESS_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        samesite="lax"
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": str(user.id), "email": user.email}
    }
```

### Task Endpoints with User Isolation

```python
# src/routers/tasks.py
from fastapi import APIRouter, HTTPException, status, Depends
from sqlmodel import Session, select
from uuid import UUID
from src.schemas.task import TaskCreateRequest, TaskResponse, TaskListResponse
from src.models.task import Task
from src.models.user import User
from src.database import get_session
from src.utils.deps import get_current_user

router = APIRouter(prefix="/api/{user_id}/tasks", tags=["tasks"])

@router.get("", response_model=TaskListResponse)
def list_tasks(
    user_id: UUID,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """List all tasks for authenticated user (MUST filter by user_id)"""
    # CRITICAL: Verify user_id matches authenticated user
    if user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")

    # CRITICAL: Filter by user_id for data isolation
    tasks = session.exec(
        select(Task)
        .where(Task.user_id == current_user.id)
        .order_by(Task.created_at.desc())
    ).all()

    return {"tasks": tasks}

@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    user_id: UUID,
    request: TaskCreateRequest,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Create new task (MUST associate with authenticated user)"""
    # CRITICAL: Verify user_id matches authenticated user
    if user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")

    # Create task with authenticated user's ID
    task = Task(
        user_id=current_user.id,
        title=request.title,
        description=request.description
    )
    session.add(task)
    session.commit()
    session.refresh(task)

    return task

@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    user_id: UUID,
    task_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Get single task (MUST verify ownership)"""
    if user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")

    task = session.exec(
        select(Task)
        .where(Task.id == task_id)
        .where(Task.user_id == current_user.id)  # CRITICAL: User isolation
    ).first()

    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Resource not found")

    return task
```

## Configuration Management

```python
# src/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str
    BETTER_AUTH_SECRET: str
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_DAYS: int = 7

    class Config:
        env_file = ".env"

settings = Settings()
```

## Database Connection

```python
# src/database.py
from sqlmodel import create_engine, Session, SQLModel
from src.config import settings

engine = create_engine(settings.DATABASE_URL, echo=True)

def get_session():
    """Dependency for database session"""
    with Session(engine) as session:
        yield session

def init_db():
    """Initialize database tables"""
    SQLModel.metadata.create_all(engine)
```

## Testing Pattern

### Integration Test (User Isolation - CRITICAL)

```python
# tests/integration/test_user_isolation.py
import pytest
from fastapi.testclient import TestClient
from src.main import app

client = TestClient(app)

def test_user_cannot_access_another_users_tasks(test_db, create_test_users):
    """Test that users cannot see other users' tasks"""
    user1, user2 = create_test_users

    # User 1 creates a task
    task_response = client.post(
        f"/api/{user1.id}/tasks",
        json={"title": "User 1 Task"},
        cookies={"access_token": user1.token}
    )
    assert task_response.status_code == 201

    # User 2 tries to access User 1's tasks (MUST return 404)
    response = client.get(
        f"/api/{user1.id}/tasks",
        cookies={"access_token": user2.token}
    )
    assert response.status_code == 404
```

## Environment Variables

**Required in `.env`:**
```bash
DATABASE_URL=postgresql://postgres:postgres@db:5432/tasks_db
BETTER_AUTH_SECRET=your-secret-key-change-in-production
JWT_SECRET_KEY=your-jwt-secret-key-change-in-production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_DAYS=7
```

## Development Commands

```bash
# Run development server (hot reload)
uv run uvicorn src.main:app --reload

# Run tests
uv run pytest

# Run tests with coverage
uv run pytest --cov=src --cov-report=html

# Create migration
uv run alembic revision --autogenerate -m "description"

# Apply migrations
uv run alembic upgrade head

# Downgrade migration
uv run alembic downgrade -1
```

## Critical Checklist

Before deploying ANY endpoint:

- [ ] User data isolation: ALL queries filter by `user_id`
- [ ] Authorization: Verify `user_id` in URL matches authenticated user
- [ ] JWT validation: Protected endpoints require valid token
- [ ] 404 (not 403): Unauthorized access returns 404
- [ ] Password hashing: NEVER store plaintext passwords
- [ ] Input validation: Use Pydantic schemas
- [ ] Type hints: All functions fully typed
- [ ] Tests: Unit + integration coverage
- [ ] User isolation test: Verify cross-user access returns 404

## Reference Documentation

- FastAPI: https://fastapi.tiangolo.com/
- SQLModel: https://sqlmodel.tiangolo.com/
- Pydantic v2: https://docs.pydantic.dev/latest/
- Alembic: https://alembic.sqlalchemy.org/
