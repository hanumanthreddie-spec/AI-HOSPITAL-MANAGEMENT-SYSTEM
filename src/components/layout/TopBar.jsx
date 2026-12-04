import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function TopBar() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  
  // Simple title mapper based on path
  const getTitle = () => {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 1) return 'Dashboard';
    const last = parts[parts.length - 1];
    return last.charAt(0).toUpperCase() + last.slice(1).replace('-', ' ');
  };

  return (
    <header className="h-16 border-b border-default bg-paper flex items-center justify-between px-6 shrink-0">
      <h1 className="text-xl font-display text-ink">{getTitle()}</h1>
      <div className="flex items-center gap-4">
        <button 
          onClick={logout}
          className="text-sm text-slate hover:text-ink font-medium"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
