import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { AuthContextType } from '../types/auth';

/**
 * Custom hook to access authentication context
 *
 * Usage:
 * ```tsx
 * function MyComponent() {
 *   const { user, login, logout, signup } = useAuth();
 *
 *   const handleLogin = async () => {
 *     try {
 *       await login('user@example.com', 'password123');
 *     } catch (error) {
 *       console.error('Login failed:', error);
 *     }
 *   };
 *
 *   return (
 *     <div>
 *       {user ? (
 *         <p>Welcome, {user.email}</p>
 *       ) : (
 *         <button onClick={handleLogin}>Log In</button>
 *       )}
 *     </div>
 *   );
 * }
 * ```
 *
 * @returns AuthContextType - Authentication context with user state and methods
 * @throws Error if used outside of AuthProvider
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
