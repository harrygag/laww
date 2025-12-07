import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { auth } from '../../services/firebase';
import { signOut } from 'firebase/auth';

export const Header = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-700">
      <div className="flex items-center justify-between px-6 py-4">
        <Link to="/workzone" className="flex items-center gap-3">
          <div className="text-2xl font-bold">
            <span className="text-blue-400">LAW</span>
            <span className="text-slate-300">W</span>
          </div>
        </Link>

        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-6">
            <Link 
              to="/workzone" 
              className="text-slate-300 hover:text-white transition-colors"
            >
              Workzone
            </Link>
            <Link 
              to="/cases" 
              className="text-slate-300 hover:text-white transition-colors"
            >
              Cases
            </Link>
            <Link 
              to="/hipaa-zone" 
              className="text-slate-300 hover:text-white transition-colors"
            >
              HIPAA Zone
            </Link>
          </nav>

          <div className="flex items-center gap-4 border-l border-slate-700 pl-6">
            <span className="text-sm text-slate-400">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
