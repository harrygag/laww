# Firebase Authentication Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Law Firm AI Assistant                       │
│                   Firebase Authentication System                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                        React Application                        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                      AuthProvider                         │  │
│  │              (src/contexts/AuthContext.tsx)              │  │
│  │                                                           │  │
│  │  • Listens to Firebase Auth state changes                │  │
│  │  • Fetches Firestore user profile                        │  │
│  │  • Provides auth state to all components                 │  │
│  │  • Manages loading and error states                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│              ┌───────────────┴───────────────┐                 │
│              │                               │                 │
│  ┌───────────▼──────────┐        ┌──────────▼──────────────┐  │
│  │   React Components   │        │    React Hooks          │  │
│  │                      │        │                         │  │
│  │  • Login UI          │        │  • useAuth()            │  │
│  │  • Signup UI         │        │  • useAuthState()       │  │
│  │  • Dashboard         │        │  • useIsAuthenticated() │  │
│  │  • Protected Routes  │        │  • useIdToken()         │  │
│  └──────────────────────┘        └─────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
            ┌─────────────────┴─────────────────┐
            │                                   │
┌───────────▼──────────┐           ┌───────────▼──────────────┐
│   Auth Functions     │           │  Firebase Services       │
│  (functions/auth.ts) │           │  (src/config/firebase.ts)│
│                      │           │                          │
│  • signup()          │           │  • Firebase Auth         │
│  • login()           │◄──────────│  • Firestore Database    │
│  • logout()          │           │  • Initialized App       │
│  • resetPassword()   │           │                          │
│  • getUserProfile()  │           └──────────────────────────┘
│  • updateProfile()   │                       │
│  • getIdToken()      │                       │
└──────────────────────┘                       │
            │                                   │
            │                                   │
            └───────────────┬───────────────────┘
                            │
                ┌───────────▼────────────┐
                │   Firebase Cloud       │
                │                        │
                │  ┌──────────────────┐  │
                │  │  Authentication  │  │
                │  │  • Email/Password│  │
                │  │  • JWT Tokens    │  │
                │  │  • User Sessions │  │
                │  └──────────────────┘  │
                │                        │
                │  ┌──────────────────┐  │
                │  │    Firestore     │  │
                │  │                  │  │
                │  │  users/{uid}     │  │
                │  │    - email       │  │
                │  │    - displayName │  │
                │  │    - photoURL    │  │
                │  │    - createdAt   │  │
                │  │    - updatedAt   │  │
                │  └──────────────────┘  │
                └────────────────────────┘
```

## Authentication Flow Diagram

### User Signup Flow

```
User Input (email, password, displayName)
    │
    ▼
┌────────────────────────────────┐
│  Component calls:              │
│  signup(email, password, name) │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  functions/auth.ts             │
│  ─────────────────             │
│  1. Validate inputs            │
│  2. Call Firebase Auth API     │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  Firebase Authentication       │
│  ────────────────────          │
│  Creates user account          │
│  Returns UserCredential        │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  Update Auth Profile           │
│  ────────────────────          │
│  Set displayName               │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  Create Firestore Document     │
│  ──────────────────────        │
│  users/{uid} = {               │
│    uid, email, displayName,    │
│    createdAt, updatedAt        │
│  }                             │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  AuthContext Listener          │
│  ─────────────────────         │
│  Detects auth state change     │
│  Fetches user profile          │
│  Updates React state           │
└────────────────┬───────────────┘
                 │
                 ▼
         User Authenticated
         Components Re-render
```

### User Login Flow

```
User Input (email, password)
    │
    ▼
┌────────────────────────────────┐
│  Component calls:              │
│  login(email, password)        │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  functions/auth.ts             │
│  ─────────────────             │
│  1. Validate inputs            │
│  2. Call Firebase Auth API     │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  Firebase Authentication       │
│  ────────────────────          │
│  Verifies credentials          │
│  Returns UserCredential + JWT  │
└────────────────┬───────────────┘
                 │
                 ▼
┌────────────────────────────────┐
│  AuthContext Listener          │
│  ─────────────────────         │
│  Detects auth state change     │
│  Fetches Firestore profile     │
│  Updates React state           │
└────────────────┬───────────────┘
                 │
                 ▼
         User Authenticated
         JWT Token Available
         Components Re-render
```

## Component Integration Patterns

### Pattern 1: Using useAuth Hook

```tsx
import { useAuth } from '@/hooks/useAuth';

function LoginPage() {
  const { login, error, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      // Error is already set in context
      console.error('Login failed');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
    </form>
  );
}
```

### Pattern 2: Protected Routes

```tsx
import { useIsAuthenticated } from '@/hooks/useAuthState';

function ProtectedRoute({ children }) {
  const isAuthenticated = useIsAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
}

// Usage
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

### Pattern 3: Authenticated API Calls

```tsx
import { useIdToken } from '@/hooks/useAuthState';

function DataComponent() {
  const { token, loading } = useIdToken();

  useEffect(() => {
    if (token) {
      fetch('/api/data', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }).then(res => res.json())
        .then(data => setData(data));
    }
  }, [token]);

  if (loading) return <div>Loading...</div>;
  return <div>{/* Display data */}</div>;
}
```

## File Dependency Graph

```
index.html
    │
    └─► main.tsx
            │
            └─► App.tsx
                    │
                    ├─► AuthProvider (contexts/AuthContext.tsx)
                    │       │
                    │       ├─► firebase.ts (config)
                    │       ├─► auth.ts (functions)
                    │       └─► auth.ts (types)
                    │
                    └─► Components
                            │
                            ├─► useAuth() ──────────┐
                            ├─► useAuthState() ─────┤
                            ├─► useIsAuthenticated()├─► Access AuthContext
                            └─► useIdToken() ───────┘
```

## Security Architecture

```
┌────────────────────────────────────────────────────┐
│                  Client Side                       │
│                                                    │
│  ┌──────────────────────────────────────────────┐ │
│  │  React App                                   │ │
│  │  ────────────                                │ │
│  │  • Stores JWT token in memory                │ │
│  │  • No localStorage (secure)                  │ │
│  │  • Token auto-refreshes                      │ │
│  │  • HTTPS only in production                  │ │
│  └──────────────────────────────────────────────┘ │
│                                                    │
└────────────────────────────────────────────────────┘
                        │
                        │ HTTPS
                        │
┌────────────────────────▼────────────────────────────┐
│               Firebase Cloud                        │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  Authentication Service                      │  │
│  │  ──────────────────────                      │  │
│  │  • Validates credentials                     │  │
│  │  • Issues JWT tokens                         │  │
│  │  • Manages sessions                          │  │
│  │  • Password hashing (bcrypt)                 │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  Firestore Security Rules                    │  │
│  │  ─────────────────────────                   │  │
│  │  match /users/{userId} {                     │  │
│  │    allow read: if request.auth.uid == userId │  │
│  │    allow write: if request.auth.uid == userId│  │
│  │      && validated fields                     │  │
│  │  }                                           │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Data Flow

```
┌───────────┐     ┌──────────┐     ┌──────────┐     ┌───────────┐
│           │     │          │     │          │     │           │
│   User    ├────►│  React   ├────►│  Auth    ├────►│ Firebase  │
│  Action   │     │Component │     │ Function │     │   Cloud   │
│           │     │          │     │          │     │           │
└───────────┘     └──────────┘     └──────────┘     └─────┬─────┘
                                                           │
                                                           │
                  ┌────────────────────────────────────────┘
                  │
                  ▼
          ┌───────────────┐
          │   Firebase    │
          │ Auth/Firestore│
          │   Response    │
          └───────┬───────┘
                  │
                  ▼
          ┌───────────────┐
          │  AuthContext  │
          │  onAuthState  │
          │   Changed     │
          └───────┬───────┘
                  │
                  ▼
          ┌───────────────┐
          │  Update React │
          │     State     │
          └───────┬───────┘
                  │
                  ▼
          ┌───────────────┐
          │  Components   │
          │  Re-render    │
          └───────────────┘
```

## Error Handling Flow

```
User Action (signup/login)
    │
    ▼
Auth Function (functions/auth.ts)
    │
    ├─► Success ──────────────────► Update AuthContext ──► UI Success
    │
    └─► Error
            │
            ▼
        AuthError thrown
            │
            ├─► auth/email-already-in-use
            ├─► auth/weak-password
            ├─► auth/invalid-email
            ├─► auth/user-not-found
            ├─► auth/wrong-password
            └─► auth/network-request-failed
                    │
                    ▼
            Friendly Error Message
                    │
                    ▼
            Set error in AuthContext
                    │
                    ▼
            Display to User in UI
```

## Token Lifecycle

```
User Logs In
    │
    ▼
Firebase Issues JWT Token
    │
    ├─► Token stored in memory (not localStorage)
    ├─► Valid for 1 hour
    └─► Contains user claims
            │
            ▼
    Token used for API requests
            │
            ├─► Attached to requests as Bearer token
            ├─► Validated by Firebase/Backend
            └─► Auto-refreshed before expiration
                    │
                    ├─► Firebase SDK handles refresh
                    ├─► New token issued seamlessly
                    └─► No user interruption
                            │
                            ▼
    User Logs Out
    Token invalidated
    Memory cleared
```

---

**Architecture designed for:**
- Security (JWT tokens, Firestore rules)
- Scalability (Firebase cloud services)
- Developer Experience (React hooks, TypeScript)
- Maintainability (Separation of concerns)
- Performance (Auto token refresh, efficient state management)
