import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile as updateFirebaseProfile,
  User as FirebaseUser,
  UserCredential,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../src/config/firebase';
import { User, AUTH_ERROR_MESSAGES } from '../src/types/auth';

/**
 * Custom error class for authentication errors
 */
export class AuthError extends Error {
  code: string;

  constructor(code: string, message?: string) {
    super(message || AUTH_ERROR_MESSAGES[code] || 'An authentication error occurred.');
    this.code = code;
    this.name = 'AuthError';
  }
}

/**
 * Sign up a new user with email and password
 * Creates Firebase Auth user and Firestore user document
 *
 * @param email - User's email address
 * @param password - User's password (min 6 characters)
 * @param displayName - User's display name
 * @returns Promise<UserCredential>
 * @throws AuthError if signup fails
 */
export async function signup(
  email: string,
  password: string,
  displayName: string
): Promise<UserCredential> {
  try {
    // Validate inputs
    if (!email || !password || !displayName) {
      throw new AuthError('auth/invalid-input', 'All fields are required.');
    }

    if (password.length < 6) {
      throw new AuthError('auth/weak-password', 'Password must be at least 6 characters.');
    }

    // Create Firebase Auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update Firebase Auth profile with display name
    await updateFirebaseProfile(user, { displayName });

    // Create Firestore user document
    const userDoc: User = {
      uid: user.uid,
      email: user.email!,
      displayName,
      photoURL: user.photoURL || undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, 'users', user.uid), {
      ...userDoc,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    console.log('User created successfully:', user.uid);
    return userCredential;
  } catch (error: any) {
    console.error('Signup error:', error);

    // Handle Firebase Auth errors
    if (error.code) {
      throw new AuthError(error.code, AUTH_ERROR_MESSAGES[error.code]);
    }

    throw new AuthError('auth/unknown', error.message || 'Failed to create account.');
  }
}

/**
 * Log in an existing user with email and password
 *
 * @param email - User's email address
 * @param password - User's password
 * @returns Promise<UserCredential>
 * @throws AuthError if login fails
 */
export async function login(
  email: string,
  password: string
): Promise<UserCredential> {
  try {
    // Validate inputs
    if (!email || !password) {
      throw new AuthError('auth/invalid-input', 'Email and password are required.');
    }

    // Sign in with Firebase Auth
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    console.log('User logged in successfully:', userCredential.user.uid);
    return userCredential;
  } catch (error: any) {
    console.error('Login error:', error);

    // Handle Firebase Auth errors
    if (error.code) {
      throw new AuthError(error.code, AUTH_ERROR_MESSAGES[error.code]);
    }

    throw new AuthError('auth/unknown', error.message || 'Failed to log in.');
  }
}

/**
 * Log out the current user
 *
 * @returns Promise<void>
 * @throws AuthError if logout fails
 */
export async function logout(): Promise<void> {
  try {
    await signOut(auth);
    console.log('User logged out successfully');
  } catch (error: any) {
    console.error('Logout error:', error);
    throw new AuthError('auth/logout-failed', 'Failed to log out.');
  }
}

/**
 * Send password reset email to user
 *
 * @param email - User's email address
 * @returns Promise<void>
 * @throws AuthError if password reset fails
 */
export async function resetPassword(email: string): Promise<void> {
  try {
    // Validate input
    if (!email) {
      throw new AuthError('auth/invalid-email', 'Email address is required.');
    }

    await sendPasswordResetEmail(auth, email);
    console.log('Password reset email sent to:', email);
  } catch (error: any) {
    console.error('Password reset error:', error);

    // Handle Firebase Auth errors
    if (error.code) {
      throw new AuthError(error.code, AUTH_ERROR_MESSAGES[error.code]);
    }

    throw new AuthError('auth/unknown', error.message || 'Failed to send password reset email.');
  }
}

/**
 * Get user profile from Firestore
 *
 * @param uid - User's Firebase Auth UID
 * @returns Promise<User | null>
 */
export async function getUserProfile(uid: string): Promise<User | null> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      console.warn('User profile not found for UID:', uid);
      return null;
    }

    const data = userDoc.data();

    // Convert Firestore timestamps to Date objects
    return {
      uid: data.uid,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt),
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate() : new Date(data.updatedAt),
    };
  } catch (error: any) {
    console.error('Error fetching user profile:', error);
    throw new AuthError('firestore/read-failed', 'Failed to fetch user profile.');
  }
}

/**
 * Update user profile in Firestore
 *
 * @param uid - User's Firebase Auth UID
 * @param data - Partial user data to update
 * @returns Promise<void>
 */
export async function updateUserProfile(
  uid: string,
  data: Partial<Omit<User, 'uid' | 'createdAt'>>
): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', uid);

    await updateDoc(userDocRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });

    console.log('User profile updated successfully:', uid);
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    throw new AuthError('firestore/write-failed', 'Failed to update user profile.');
  }
}

/**
 * Get current authenticated user
 *
 * @returns FirebaseUser | null
 */
export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}

/**
 * Check if user is authenticated
 *
 * @returns boolean
 */
export function isAuthenticated(): boolean {
  return auth.currentUser !== null;
}

/**
 * Get ID token for authenticated requests
 *
 * @param forceRefresh - Force refresh the token
 * @returns Promise<string | null>
 */
export async function getIdToken(forceRefresh = false): Promise<string | null> {
  try {
    const user = auth.currentUser;
    if (!user) {
      return null;
    }

    const token = await user.getIdToken(forceRefresh);
    return token;
  } catch (error: any) {
    console.error('Error getting ID token:', error);
    return null;
  }
}
