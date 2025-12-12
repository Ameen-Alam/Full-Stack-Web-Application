# Frontend - Evolution of Todo Phase II

Next.js 16+ frontend application for task management with authentication.

## Technology Stack

- **Framework**: Next.js 16.0.10 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4
- **Authentication**: JWT token management
- **React**: 19.2.1

## Project Structure

```
frontend/
├── app/                          # App Router pages
│   ├── page.tsx                  # Dashboard (protected)
│   ├── login/page.tsx            # Login page
│   ├── register/page.tsx         # Registration page
│   ├── tasks/
│   │   ├── new/page.tsx          # Create task page
│   │   └── [id]/page.tsx         # Edit task page
│   ├── error.tsx                 # Global error boundary
│   ├── loading.tsx               # Global loading state
│   └── layout.tsx                # Root layout
├── components/
│   ├── ui/                       # UI primitives
│   │   ├── Button.tsx            # Reusable button
│   │   ├── Input.tsx             # Reusable input
│   │   ├── LoadingSpinner.tsx    # Loading indicator
│   │   └── ErrorMessage.tsx      # Error display
│   ├── LoginForm.tsx             # Login form (Client)
│   ├── RegisterForm.tsx          # Registration form (Client)
│   ├── TaskList.tsx              # Task list (Client)
│   ├── TaskItem.tsx              # Task item (Client)
│   ├── TaskForm.tsx              # Task form (Client)
│   ├── EmptyState.tsx            # Empty state (Server)
│   └── DeleteConfirmModal.tsx    # Delete modal (Client)
├── lib/
│   ├── api.ts                    # Type-safe API client
│   ├── auth.ts                   # Auth utilities
│   └── types.ts                  # TypeScript interfaces
└── .env.local.example            # Environment variables template
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and set:

```bash
# Backend API URL (default: http://localhost:8000)
NEXT_PUBLIC_API_URL=http://localhost:8000

# Authentication Secret (MUST match backend!)
BETTER_AUTH_SECRET=your-secret-key-min-32-chars
```

**IMPORTANT**: The `BETTER_AUTH_SECRET` must match the secret used in the backend for JWT token validation.

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Features Implemented

### Authentication
- User registration with email validation (min 8 chars password)
- User login with JWT token authentication
- Protected routes (redirect to login if not authenticated)
- Session persistence (JWT token in localStorage)
- Logout functionality

### Task Management
- View all user's tasks (sorted by creation date)
- Create new tasks (title required, description optional)
- Edit task details (title, description)
- Toggle task completion status (single click)
- Delete tasks (with confirmation modal)
- Empty state for users with no tasks

### UI/UX Features
- Responsive design (mobile-first with Tailwind CSS)
- Loading states for async operations
- Error handling with user-friendly messages
- Form validation with inline errors
- Success/error feedback after actions
- Visual distinction for completed tasks (strikethrough, checkmark)

## API Client

The application uses a type-safe API client (`lib/api.ts`) that communicates with the FastAPI backend:

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user (receives JWT token)

### Task CRUD Endpoints
- `GET /api/{user_id}/tasks` - List all user's tasks
- `POST /api/{user_id}/tasks` - Create new task
- `GET /api/{user_id}/tasks/{task_id}` - Get single task
- `PUT /api/{user_id}/tasks/{task_id}` - Update task
- `PATCH /api/{user_id}/tasks/{task_id}` - Partial update (toggle completion)
- `DELETE /api/{user_id}/tasks/{task_id}` - Delete task

### Error Handling
- 401 Unauthorized → Automatic redirect to login
- 404 Not Found → Resource not found message
- Network errors → User-friendly error messages

## Component Architecture

### Server Components (Default)
- `app/layout.tsx` - Root layout
- `app/login/page.tsx` - Login page layout
- `app/register/page.tsx` - Registration page layout
- `components/EmptyState.tsx` - Empty state message

### Client Components ('use client')
All interactive components require the `'use client'` directive:
- All forms (LoginForm, RegisterForm, TaskForm)
- Interactive lists (TaskList, TaskItem)
- Modals (DeleteConfirmModal)
- UI components with state (Button, Input)

## Development Commands

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## User Flows

### Registration Flow
1. Navigate to `/register`
2. Enter email and password (min 8 chars)
3. Submit form → Account created
4. Redirect to `/login` with success message

### Login Flow
1. Navigate to `/login`
2. Enter credentials
3. Submit form → JWT token received and stored
4. Redirect to `/` (dashboard)

### Task Creation Flow
1. Click "Create Task" button on dashboard
2. Navigate to `/tasks/new`
3. Enter title (required) and description (optional)
4. Submit form → Task created
5. Redirect to dashboard → New task appears at top

### Task Completion Toggle
1. Click checkbox next to task
2. API call updates completion status
3. Visual update (strikethrough for completed)
4. Status persists to database

### Task Editing Flow
1. Click "Edit" button on task
2. Navigate to `/tasks/{id}`
3. Modify title/description
4. Submit form → Task updated
5. Redirect to dashboard → See updated task

### Task Deletion Flow
1. Click "Delete" button on task
2. Confirmation modal appears
3. Confirm deletion → Task removed
4. Task disappears from list
5. Success message shown

## Security Features

### User Data Isolation
- All API requests include user_id verification
- Users can only access their own tasks
- Authorization enforced at API level

### Authentication
- JWT tokens stored in localStorage
- Automatic logout on 401 responses
- Session expiration handling
- Protected routes check authentication status

### Input Validation
- Client-side validation (email format, password length)
- Server-side validation via API
- XSS prevention (React escapes by default)
- SQL injection prevention (parameterized queries in backend)

## Code Quality

- **TypeScript Strict Mode**: Type safety enforced
- **Total Lines**: ~1,738 lines
- **Components**: 11 React components
- **Pages**: 8 pages (including error/loading)
- **Utilities**: 3 library files (API, auth, types)

## Next Steps

### Testing (Future)
- Unit tests with Jest
- Component tests with React Testing Library
- E2E tests with Playwright

### Enhancements (Future)
- Task filtering (by completion status)
- Task search functionality
- Task sorting options
- Task priorities
- Due dates
- Task categories

## Troubleshooting

### "User not authenticated" error
- Check that JWT token is stored in localStorage
- Verify backend is running and accessible
- Check that BETTER_AUTH_SECRET matches backend

### API connection errors
- Verify backend is running on port 8000
- Check NEXT_PUBLIC_API_URL in .env.local
- Verify CORS is configured correctly in backend

### Hot reload not working
- Restart dev server (`npm run dev`)
- Clear `.next` cache: `rm -rf .next`

## Backend Integration

This frontend requires the FastAPI backend to be running. See `../backend/README.md` for backend setup instructions.

The backend must be running on the URL specified in `NEXT_PUBLIC_API_URL` (default: http://localhost:8000).

## Deployment

### Environment Variables for Production
- Update `NEXT_PUBLIC_API_URL` to production backend URL
- Use strong secret for `BETTER_AUTH_SECRET` (min 32 chars)
- Never commit `.env.local` to version control

### Build Command
```bash
npm run build
npm start
```

## License

Part of the Evolution of Todo project - Phase II Full-Stack Web Application.
