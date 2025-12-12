# Frontend Workspace Instructions - Next.js 16+ App Router

This workspace contains the Next.js 16+ frontend for the Evolution of Todo Phase II application.

## Technology Stack

- **Framework**: Next.js 16+ (App Router - NOT Pages Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Authentication**: Better Auth with JWT plugin
- **State Management**: React Server Components + Client Components
- **Testing**: Jest (components), Playwright (E2E)

## Critical Requirements

### Next.js App Router Rules

1. **Default to Server Components**: All components are Server Components unless they need interactivity
2. **Client Components Only When Needed**: Use `'use client'` directive for:
   - Forms with `onSubmit`, `onClick`, event handlers
   - Components using React hooks (`useState`, `useEffect`, `useContext`)
   - Interactive elements (buttons with onClick, input fields)
3. **Server Components for**:
   - Data fetching (async components)
   - Static content
   - Layout components
   - Pages without interactivity

### Component Structure

```typescript
// Server Component (default - no directive needed)
// app/page.tsx
export default async function HomePage() {
  const tasks = await fetchTasks(); // Can be async
  return <TaskList tasks={tasks} />;
}

// Client Component (requires 'use client' directive)
// components/TaskForm.tsx
'use client';

import { useState } from 'react';

export default function TaskForm() {
  const [title, setTitle] = useState('');
  // ... interactive logic
}
```

## Project Structure

```
frontend/
├── app/                        # App Router (NOT pages/)
│   ├── layout.tsx             # Root layout (Server Component)
│   ├── page.tsx               # Home/dashboard page
│   ├── register/
│   │   └── page.tsx           # Registration page
│   ├── login/
│   │   └── page.tsx           # Login page
│   ├── tasks/
│   │   ├── page.tsx           # Task list page
│   │   ├── [id]/
│   │   │   └── page.tsx       # Task detail/edit page
│   │   └── new/
│   │       └── page.tsx       # Create task page
│   ├── error.tsx              # Global error boundary
│   └── loading.tsx            # Global loading state
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ErrorMessage.tsx
│   ├── TaskList.tsx           # Client Component (interactive)
│   ├── TaskItem.tsx           # Client Component (toggle, delete)
│   ├── TaskForm.tsx           # Client Component (form)
│   ├── RegisterForm.tsx       # Client Component (form)
│   ├── LoginForm.tsx          # Client Component (form)
│   └── EmptyState.tsx         # Server Component
├── lib/
│   ├── api.ts                 # Type-safe API client
│   ├── auth.ts                # Better Auth configuration
│   └── types.ts               # TypeScript interfaces
└── tests/
    ├── components/            # Jest component tests
    ├── integration/           # Integration tests
    └── e2e/                   # Playwright E2E tests
```

## API Client Pattern

**Location**: `lib/api.ts`

```typescript
// Type-safe API client for backend communication
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface Task {
  id: number;
  user_id: string;
  title: string;
  description?: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export async function listTasks(userId: string): Promise<Task[]> {
  const response = await fetch(`${API_URL}/api/${userId}/tasks`, {
    credentials: 'include', // Include JWT cookie
  });
  if (!response.ok) throw new Error('Failed to fetch tasks');
  const data = await response.json();
  return data.tasks;
}

export async function createTask(userId: string, task: { title: string; description?: string }): Promise<Task> {
  const response = await fetch(`${API_URL}/api/${userId}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(task),
  });
  if (!response.ok) throw new Error('Failed to create task');
  return response.json();
}

// ... other API methods
```

## Better Auth Configuration

**Location**: `lib/auth.ts`

```typescript
import { betterAuth } from 'better-auth';
import { jwtPlugin } from 'better-auth/plugins';

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  plugins: [
    jwtPlugin({
      expiresIn: '7d', // 7-day token expiration
    }),
  ],
});
```

## Component Guidelines

### Forms (Always Client Components)

```typescript
'use client';

import { useState } from 'react';
import { createTask } from '@/lib/api';

export default function TaskForm({ userId }: { userId: string }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await createTask(userId, { title });
      // Redirect or update UI
    } catch (err) {
      setError('Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={200}
      />
      {error && <p className="text-red-500">{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Task'}
      </button>
    </form>
  );
}
```

### Tailwind CSS Styling

**Always use Tailwind classes, never inline styles or CSS modules**

```typescript
<div className="container mx-auto px-4 py-8">
  <h1 className="text-3xl font-bold mb-4">My Tasks</h1>
  <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">
    Create Task
  </button>
</div>
```

## Environment Variables

**Required in `.env.local`:**
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
BETTER_AUTH_SECRET=your-secret-key-change-in-production
```

## Testing

### Component Tests (Jest)

```typescript
// tests/components/TaskForm.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import TaskForm from '@/components/TaskForm';

test('renders task form', () => {
  render(<TaskForm userId="123" />);
  expect(screen.getByRole('textbox')).toBeInTheDocument();
});
```

### E2E Tests (Playwright)

```typescript
// tests/e2e/task-crud.spec.ts
import { test, expect } from '@playwright/test';

test('user can create task', async ({ page }) => {
  await page.goto('http://localhost:3000/login');
  // Login flow
  await page.goto('http://localhost:3000/tasks/new');
  await page.fill('input[name="title"]', 'Test Task');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/tasks/);
});
```

## Development Commands

```bash
# Start development server (hot reload)
npm run dev

# Run tests
npm test

# Run E2E tests
npm run test:e2e

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Critical Security Rules

1. **Never expose secrets in client-side code**
2. **Use NEXT_PUBLIC_ prefix only for safe env vars**
3. **Validate all user input (client and server)**
4. **Sanitize output to prevent XSS**
5. **Send JWT token in httpOnly cookie (handled by Better Auth)**

## Common Patterns

### Protected Route (Server Component)

```typescript
// app/tasks/page.tsx
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function TasksPage() {
  const session = await auth.getSession();

  if (!session) {
    redirect('/login');
  }

  // Fetch user's tasks
  const tasks = await fetchTasks(session.user.id);

  return <TaskList tasks={tasks} />;
}
```

### Error Handling

```typescript
// app/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="text-center py-8">
      <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
```

## Next Steps for Implementation

1. Create `lib/api.ts` with all backend API methods
2. Create `lib/auth.ts` with Better Auth configuration
3. Build authentication pages (login, register)
4. Build task management pages (list, create, edit)
5. Create reusable UI components
6. Add error handling and loading states
7. Write tests (Jest + Playwright)
8. Verify security (user data isolation, input validation)

## Reference Documentation

- Next.js App Router: https://nextjs.org/docs/app
- Better Auth: https://www.better-auth.com/docs
- Tailwind CSS: https://tailwindcss.com/docs
- TypeScript: https://www.typescriptlang.org/docs/
