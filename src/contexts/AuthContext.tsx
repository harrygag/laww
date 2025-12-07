import { createContext, useEffect, useState, ReactNode } from 'react';
import { User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import {
  signup as signupUser,
  login as loginUser,
  logout as logoutUser,
  resetPassword as resetUserPassword,
  getUserProfile,
  updateUserProfile,
  AuthError,
} from '../../functions/auth';
import { User, AuthContextType } from '../types/auth';

// Create Auth Context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * AuthProvider component
 * Provides authentication state and methods to all child components
 *
 * Usage:
 * ```tsx
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 * ```
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Auth state changed:', firebaseUser?.uid || 'No user');

      setUser(firebaseUser);

      // Fetch user profile from Firestore if user is authenticated
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUserProfile(profile);
        } catch (err: any) {
          console.error('Error loading user profile:', err);
          setError(err.message || 'Failed to load user profile');
        }
      } else {
        setUserProfile(null);
      }

      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  /**
   * Sign up a new user
   */
  const signup = async (email: string, password: string, displayName: string): Promise<void> => {
    try {
      setError(null);
      setLoading(true);
      await signupUser(email, password, displayName);
      // User state will be updated via onAuthStateChanged listener
    } catch (err: any) {
      const errorMessage = err instanceof AuthError ? err.message : 'Failed to create account';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log in an existing user
   */
  const login = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setLoading(true);
      await loginUser(email, password);
      // User state will be updated via onAuthStateChanged listener
    } catch (err: any) {
      const errorMessage = err instanceof AuthError ? err.message : 'Failed to log in';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log out the current user
   */
  const logout = async (): Promise<void> => {
    try {
      setError(null);
      await logoutUser();
      // User state will be updated via onAuthStateChanged listener
    } catch (err: any) {
      const errorMessage = err instanceof AuthError ? err.message : 'Failed to log out';
      setError(errorMessage);
      throw err;
    }
  };

  /**
   * Send password reset email
   */
  const resetPassword = async (email: string): Promise<void> => {
    try {
      setError(null);
      await resetUserPassword(email);
    } catch (err: any) {
      const errorMessage = err instanceof AuthError ? err.message : 'Failed to send password reset email';
      setError(errorMessage);
      throw err;
    }
  };

  /**
   * Update user profile
   */
  const updateProfile = async (data: Partial<User>): Promise<void> => {
    try {
      setError(null);

      if (!user) {
        throw new Error('No user is currently authenticated');
      }

      await updateUserProfile(user.uid, data);

      // Refresh user profile
      const updatedProfile = await getUserProfile(user.uid);
      setUserProfile(updatedProfile);
    } catch (err: any) {
      const errorMessage = err instanceof AuthError ? err.message : 'Failed to update profile';
      setError(errorMessage);
      throw err;
    }
  };

  const value: AuthContextType = {
    user,
    userProfile,
    loading,
    error,
    signup,
    login,
    logout,
    resetPassword,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
