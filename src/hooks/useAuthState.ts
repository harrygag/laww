import { useState, useEffect } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';

/**
 * Custom hook to listen to Firebase auth state changes
 * Returns the current user and loading state
 *
 * Usage:
 * ```tsx
 * function MyComponent() {
 *   const { user, loading } = useAuthState();
 *
 *   if (loading) {
 *     return <div>Loading...</div>;
 *   }
 *
 *   return (
 *     <div>
 *       {user ? (
 *         <p>Logged in as: {user.email}</p>
 *       ) : (
 *         <p>Not logged in</p>
 *       )}
 *     </div>
 *   );
 * }
 * ```
 *
 * @returns Object with user and loading state
 */
export function useAuthState() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return { user, loading };
}

/**
 * Custom hook to check if user is authenticated
 * Returns boolean indicating authentication status
 *
 * Usage:
 * ```tsx
 * function ProtectedRoute() {
 *   const isAuthenticated = useIsAuthenticated();
 *
 *   if (!isAuthenticated) {
 *     return <Navigate to="/login" />;
 *   }
 *
 *   return <Dashboard />;
 * }
 * ```
 *
 * @returns boolean - true if user is authenticated, false otherwise
 */
export function useIsAuthenticated(): boolean {
  const { user, loading } = useAuthState();
  return !loading && user !== null;
}

/**
 * Custom hook to get current user's ID token
 * Automatically refreshes token when it expires
 *
 * Usage:
 * ```tsx
 * function ApiComponent() {
 *   const { token, loading, error } = useIdToken();
 *
 *   useEffect(() => {
 *     if (token) {
 *       // Make authenticated API request
 *       fetch('/api/data', {
 *         headers: { Authorization: `Bearer ${token}` }
 *       });
 *     }
 *   }, [token]);
 *
 *   return <div>...</div>;
 * }
 * ```
 *
 * @param forceRefresh - Force refresh the token on mount
 * @returns Object with token, loading, and error state
 */
export function useIdToken(forceRefresh = false) {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const getToken = async () => {
      try {
        setLoading(true);
        setError(null);

        const user = auth.currentUser;
        if (!user) {
          setToken(null);
          setLoading(false);
          return;
        }

        const idToken = await user.getIdToken(forceRefresh);
        if (isMounted) {
          setToken(idToken);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to get ID token');
          setToken(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Get token on mount
    getToken();

    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        getToken();
      } else {
        setToken(null);
        setLoading(false);
      }
    });

    // Cleanup
    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [forceRefresh]);

  return { token, loading, error };
}
