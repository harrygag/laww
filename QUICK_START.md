# Quick Start Guide - Firebase Authentication

**For Frontend Developers (Alex - GGG-6/GGG-8)**

## Setup (5 minutes)

### 1. Get Firebase Credentials
```bash
# Ask Morgan or get from Firebase Console:
# https://console.firebase.google.com/project/laww-aecab
```

### 2. Create .env file
```bash
cp .env.example .env
# Edit .env with your Firebase credentials
```

### 3. Install & Run
```bash
npm install
npm run dev
```

## Using Auth in Components

### Wrap your app (ALREADY DONE in main.tsx)
```tsx
import { AuthProvider } from './contexts/AuthContext';

<AuthProvider>
  <App />
</AuthProvider>
```

### In any component
```tsx
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const { user, login, logout, signup, loading, error } = useAuth();

  // Signup
  const handleSignup = async () => {
    await signup('user@example.com', 'password123', 'John Doe');
  };

  // Login
  const handleLogin = async () => {
    await login('user@example.com', 'password123');
  };

  // Logout
  const handleLogout = async () => {
    await logout();
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {user ? (
        <div>
          <p>Logged in as: {user.email}</p>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <div>
          <button onClick={handleLogin}>Login</button>
          <button onClick={handleSignup}>Sign Up</button>
        </div>
      )}
    </div>
  );
}
```

### Protected Routes
```tsx
import { useIsAuthenticated } from './hooks/useAuthState';
import { Navigate } from 'react-router-dom';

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

### Authenticated API Calls
```tsx
import { useIdToken } from './hooks/useAuthState';

function ApiComponent() {
  const { token } = useIdToken();

  useEffect(() => {
    if (token) {
      fetch('/api/data', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
    }
  }, [token]);
}
```

## Available Hooks

### useAuth()
Main hook with all auth methods
```tsx
const {
  user,           // Firebase User object or null
  userProfile,    // Firestore user profile or null
  loading,        // boolean
  error,          // string or null
  signup,         // (email, password, displayName) => Promise<void>
  login,          // (email, password) => Promise<void>
  logout,         // () => Promise<void>
  resetPassword,  // (email) => Promise<void>
  updateProfile   // (data) => Promise<void>
} = useAuth();
```

### useAuthState()
Listen to auth state changes
```tsx
const { user, loading } = useAuthState();
```

### useIsAuthenticated()
Check if user is logged in
```tsx
const isAuthenticated = useIsAuthenticated(); // boolean
```

### useIdToken()
Get JWT token for API requests
```tsx
const { token, loading, error } = useIdToken();
```

## User Object Structure

### Firebase User (user)
```tsx
{
  uid: string,
  email: string,
  displayName: string,
  photoURL: string,
  emailVerified: boolean
}
```

### Firestore User Profile (userProfile)
```tsx
{
  uid: string,
  email: string,
  displayName: string,
  photoURL?: string,
  createdAt: Date,
  updatedAt: Date
}
```

## Error Handling

All auth functions throw errors with user-friendly messages:

```tsx
try {
  await login(email, password);
} catch (error) {
  // Error messages:
  // - "An account with this email already exists."
  // - "Please enter a valid email address."
  // - "Password should be at least 6 characters."
  // - "No account found with this email."
  // - "Incorrect password. Please try again."
  // - "Invalid email or password."
  console.error(error.message);
}
```

## Testing

### Example Component
See working example: `src/components/AuthExample.tsx`

### Run the app
```bash
npm run dev
# Open http://localhost:5173
```

### Test Flow
1. Sign up with new email
2. Check Firebase Console > Authentication (user appears)
3. Check Firestore > users collection (document created)
4. Login with credentials
5. Test password reset
6. Logout

## Common Patterns

### Login Form
```tsx
function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, error } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      // Error already set in context
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input value={password} onChange={e => setPassword(e.target.value)} type="password" />
      <button type="submit">Login</button>
    </form>
  );
}
```

### Signup Form
```tsx
function SignupForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const { signup, error } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await signup(email, password, name);
      navigate('/dashboard');
    } catch (err) {
      // Error already set in context
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" />
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" />
      <button type="submit">Sign Up</button>
    </form>
  );
}
```

### User Profile Display
```tsx
function UserProfile() {
  const { user, userProfile, logout } = useAuth();

  return (
    <div>
      <h2>Profile</h2>
      <p>Email: {user?.email}</p>
      <p>Name: {userProfile?.displayName}</p>
      <p>Member since: {userProfile?.createdAt.toLocaleDateString()}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Files You Need to Know

### Auth Functions (backend logic)
- `functions/auth.ts` - All auth functions (signup, login, etc.)

### React Integration
- `src/contexts/AuthContext.tsx` - Provider component
- `src/hooks/useAuth.ts` - Main hook
- `src/hooks/useAuthState.ts` - State listener hooks

### Configuration
- `src/config/firebase.ts` - Firebase initialization
- `.env` - Your Firebase credentials

### Types
- `src/types/auth.ts` - TypeScript interfaces

### Example
- `src/components/AuthExample.tsx` - Working example

## Documentation

- **Full Docs:** `AUTH_README.md`
- **Architecture:** `ARCHITECTURE.md`
- **Summary:** `IMPLEMENTATION_SUMMARY.md`
- **This Guide:** `QUICK_START.md`

## Help

- **Example component:** `src/components/AuthExample.tsx`
- **Firebase Console:** https://console.firebase.google.com/project/laww-aecab
- **Ask Morgan:** Backend authentication issues

---

**Ready to build your UI!** 🚀
All the auth logic is done - just add your beautiful interface!
