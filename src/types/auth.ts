import { User as FirebaseUser } from 'firebase/auth';

// Extended user interface for Firestore user document
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Auth context state
export interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: User | null;
  loading: boolean;
  error: string | null;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

// Auth error types
export enum AuthErrorCode {
  EMAIL_ALREADY_IN_USE = 'auth/email-already-in-use',
  INVALID_EMAIL = 'auth/invalid-email',
  WEAK_PASSWORD = 'auth/weak-password',
  USER_NOT_FOUND = 'auth/user-not-found',
  WRONG_PASSWORD = 'auth/wrong-password',
  TOO_MANY_REQUESTS = 'auth/too-many-requests',
  NETWORK_ERROR = 'auth/network-request-failed',
  INVALID_CREDENTIAL = 'auth/invalid-credential',
}

// Friendly error messages
export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  [AuthErrorCode.EMAIL_ALREADY_IN_USE]: 'An account with this email already exists.',
  [AuthErrorCode.INVALID_EMAIL]: 'Please enter a valid email address.',
  [AuthErrorCode.WEAK_PASSWORD]: 'Password should be at least 6 characters.',
  [AuthErrorCode.USER_NOT_FOUND]: 'No account found with this email.',
  [AuthErrorCode.WRONG_PASSWORD]: 'Incorrect password. Please try again.',
  [AuthErrorCode.TOO_MANY_REQUESTS]: 'Too many failed attempts. Please try again later.',
  [AuthErrorCode.NETWORK_ERROR]: 'Network error. Please check your connection.',
  [AuthErrorCode.INVALID_CREDENTIAL]: 'Invalid email or password.',
};
