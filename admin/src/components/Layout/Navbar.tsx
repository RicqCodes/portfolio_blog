import { useAuth } from '@/contexts/AuthContext';
import { LogOut, Menu, User } from 'lucide-react';
import Wordmark from '@/components/Brand/Wordmark';

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth();

  return (
    <nav
      className="sticky top-0 z-30 border-b border-line bg-night/85 backdrop-blur-xl backdrop-saturate-150"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onMenuClick}
            className="ws-icon-btn -ml-2 lg:hidden"
            aria-label="Open navigation menu"
            aria-controls="sidebar-menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <Wordmark />
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 md:flex"
            role="status"
            aria-label={`Logged in as ${user?.username || 'user'}`}
          >
            <User className="h-3.5 w-3.5 text-amber" aria-hidden="true" />
            <span className="font-mono text-xs text-paper/80">{user?.username}</span>
          </div>
          <button onClick={logout} className="ws-btn ws-btn-secondary ws-btn-sm" aria-label="Log out of the admin">
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Log out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
