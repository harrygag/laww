# Firebase Authentication System - Law Firm AI Assistant

Backend authentication system for the Law Firm AI Assistant built by Morgan (Backend Developer).

## GGG-7 Implementation Complete

All acceptance criteria have been implemented:

- [x] Firebase Auth configured in project
- [x] Email/password authentication working
- [x] User signup creates profile in Firestore (users/{uid})
- [x] User login returns auth token
- [x] Password reset flow implemented
- [x] Auth context/hooks for React integration
- [x] JWT tokens refresh properly
- [x] Error handling (invalid email, weak password, user exists)

## Project Structure

```
laww-1/
├── functions/
│   └── auth.ts                    # Core authentication functions
├── src/
│   ├── config/
│   │   └── firebase.ts            # Firebase initialization & config
│   ├── contexts/
│   │   └── AuthContext.tsx        # React Context Provider
│   ├── hooks/
│   │   ├── useAuth.ts             # Main auth hook for components
│   │   └── useAuthState.ts        # Auth state listener hooks
│   ├── types/
│   │   └── auth.ts                # TypeScript types & interfaces
│   └── components/
│       └── AuthExample.tsx        # Example implementation
├── .env.example                   # Environment variables template
└── AUTH_README.md                 # This file
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Create a `.env` file in the project root:
   ```bash
   cp .env.example .env
   ```

2. Get your Firebase configuration from Firebase Console:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select project: `laww-aecab`
   - Go to Project Settings > General > Your apps
   - Copy the Firebase SDK configuration

3. Update `.env` with your actual Firebase config values:
   ```
   VITE_FIREBASE_API_KEY=your_actual_api_key
   VITE_FIREBASE_AUTH_DOMAIN=laww-aecab.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=laww-aecab
   VITE_FIREBASE_STORAGE_BUCKET=laww-aecab.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

### 3. Enable Firebase Authentication

1. Go to Firebase Console > Authentication
2. Click "Get Started"
3. Enable "Email/Password" sign-in method
4. Save changes

### 4. Run the Application

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## Authentication Functions

### Core Functions (`functions/auth.ts`)

#### `signup(email, password, displayName)`
Creates a new user account with email/password and creates a Firestore user document.

```typescript
import { signup } from './functions/auth';

await signup('user@example.com', 'password123', 'John Doe');
```

**What it does:**
1. Validates inputs (email, password length >= 6, displayName)
2. Creates Firebase Auth user
3. Updates Firebase Auth profile with display name
4. Creates Firestore document in `users/{uid}` with:
   - uid
   - email
   - displayName
   - createdAt (timestamp)
   - updatedAt (timestamp)

**Throws:** `AuthError` with friendly error messages

#### `login(email, password)`
Authenticates an existing user and returns auth token.

```typescript
import { login } from './functions/auth';

const userCredential = await login('user@example.com', 'password123');
const token = await userCredential.user.getIdToken();
```

**Returns:** UserCredential with authenticated user

#### `logout()`
Signs out the current user.

```typescript
import { logout } from './functions/auth';

await logout();
```

#### `resetPassword(email)`
Sends a password reset email to the user.

```typescript
import { resetPassword } from './functions/auth';

await resetPassword('user@example.com');
```

#### `getUserProfile(uid)`
Fetches user profile from Firestore.

```typescript
import { getUserProfile } from './functions/auth';

const profile = await getUserProfile('user-uid-here');
console.log(profile.displayName);
```

#### `updateUserProfile(uid, data)`
Updates user profile in Firestore.

```typescript
import { updateUserProfile } from './functions/auth';

await updateUserProfile('user-uid-here', {
  displayName: 'New Name',
  photoURL: 'https://...'
});
```

#### `getIdToken(forceRefresh)`
Gets the current user's ID token for authenticated API requests.

```typescript
import { getIdToken } from './functions/auth';

const token = await getIdToken(true); // force refresh
// Use token in API requests:
// Authorization: Bearer {token}
```

## React Hooks & Context

### AuthProvider

Wrap your app with `AuthProvider` to enable authentication throughout your application:

```tsx
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <YourApp />
    </AuthProvider>
  );
}
```

### useAuth Hook

The main hook for accessing authentication in components:

```tsx
import { useAuth } from './hooks/useAuth';

function MyComponent() {
  const {
    user,           // Firebase User object
    userProfile,    // Firestore user document
    loading,        // Loading state
    error,          // Error message
    signup,         // Signup function
    login,          // Login function
    logout,         // Logout function
    resetPassword,  // Reset password function
    updateProfile   // Update profile function
  } = useAuth();

  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password123');
      console.log('Logged in!');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {user ? (
        <div>
          <p>Welcome, {userProfile?.displayName}!</p>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}
```

### useAuthState Hook

Listen to auth state changes:

```tsx
import { useAuthState } from './hooks/useAuthState';

function MyComponent() {
  const { user, loading } = useAuthState();

  if (loading) return <div>Loading...</div>;

  return <div>{user ? `Hello ${user.email}` : 'Not logged in'}</div>;
}
```

### useIsAuthenticated Hook

Check if user is authenticated:

```tsx
import { useIsAuthenticated } from './hooks/useAuthState';

function ProtectedRoute() {
  const isAuthenticated = useIsAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <Dashboard />;
}
```

### useIdToken Hook

Get ID token for authenticated API requests:

```tsx
import { useIdToken } from './hooks/useAuthState';

function ApiComponent() {
  const { token, loading, error } = useIdToken();

  useEffect(() => {
    if (token) {
      // Make authenticated API request
      fetch('/api/data', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    }
  }, [token]);

  return <div>...</div>;
}
```

## Error Handling

All authentication functions throw `AuthError` with user-friendly messages:

```typescript
try {
  await signup('invalid', 'short', 'Name');
} catch (error) {
  if (error instanceof AuthError) {
    console.log(error.message); // "Password should be at least 6 characters."
    console.log(error.code);    // "auth/weak-password"
  }
}
```

### Error Codes

- `auth/email-already-in-use` - Account with this email exists
- `auth/invalid-email` - Invalid email address
- `auth/weak-password` - Password too short (< 6 chars)
- `auth/user-not-found` - No account with this email
- `auth/wrong-password` - Incorrect password
- `auth/invalid-credential` - Invalid email or password
- `auth/too-many-requests` - Too many failed attempts
- `auth/network-request-failed` - Network error

## Firestore User Schema

Each authenticated user has a document in `users/{uid}`:

```typescript
{
  uid: string;              // Firebase Auth UID
  email: string;            // User's email
  displayName: string;      // User's display name
  photoURL?: string;        // Optional profile photo URL
  createdAt: Timestamp;     // Account creation time
  updatedAt: Timestamp;     // Last update time
}
```

## Security Rules

Firestore security rules (already configured in `firestore.rules`):

```javascript
// Users can only read/write their own user document
match /users/{userId} {
  allow read: if request.auth.uid == userId;
  allow write: if request.auth.uid == userId
    && request.resource.data.keys().hasAll(['email', 'displayName']);
  allow create: if request.auth.uid == userId;
}
```

## JWT Token Management

Firebase automatically handles JWT token refresh:

1. Tokens are valid for 1 hour
2. Firebase SDK automatically refreshes tokens
3. Use `getIdToken(true)` to force refresh
4. Use `useIdToken()` hook for automatic token management in React

## Testing the Auth System

### Manual Testing

1. Start the dev server:
   ```bash
   npm run dev
   ```

2. Open browser to `http://localhost:5173`

3. Test signup:
   - Enter display name, email, password (min 6 chars)
   - Click "Sign Up"
   - Check Firebase Console > Authentication for new user
   - Check Firestore > users collection for user document

4. Test login:
   - Enter email and password
   - Click "Log In"
   - Should see user info displayed

5. Test password reset:
   - Enter email
   - Click "Reset Password"
   - Check email inbox for reset link

6. Test logout:
   - Click "Log Out"
   - Should return to login/signup form

### Error Testing

Test error handling:

1. **Weak password**: Try password with < 6 characters
2. **Duplicate email**: Try signing up with existing email
3. **Invalid email**: Try invalid email format
4. **Wrong password**: Try logging in with wrong password
5. **User not found**: Try logging in with non-existent email

## Integration with Frontend (GGG-6)

The frontend team (Alex) can use this auth system by:

1. Importing `AuthProvider` and wrapping the app
2. Using `useAuth()` hook in components
3. Creating login/signup UI components
4. Using `useIsAuthenticated()` for protected routes
5. Using `useIdToken()` for authenticated API calls

Example integration:

```tsx
// App.tsx
import { AuthProvider } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
```

## Next Steps

- [ ] Frontend team creates UI for login/signup (GGG-6 or GGG-8)
- [ ] Add email verification flow (optional)
- [ ] Add Google/OAuth authentication (optional)
- [ ] Add user role management (optional)
- [ ] Integration testing with n8n workflows

## Troubleshooting

### Firebase initialization error
- Check that `.env` file exists with correct values
- Verify Firebase project ID matches `laww-aecab`

### "Firebase: Error (auth/api-key-not-valid)"
- Update `VITE_FIREBASE_API_KEY` in `.env` with actual API key from Firebase Console

### User document not created
- Check Firestore rules allow creation
- Check browser console for errors
- Verify `firestore.rules` is deployed

### Token refresh issues
- Firebase automatically refreshes tokens
- Use `getIdToken(true)` to force refresh if needed

## Support

For issues or questions:
- Check Firebase Console for auth/Firestore errors
- Review browser console logs
- Check `firestore.rules` for permission issues

---

**Built by:** Morgan (Backend Developer)
**Ticket:** GGG-7
**Firebase Project:** laww-aecab
**Status:** Complete and ready for frontend integration
