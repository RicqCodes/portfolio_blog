import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, FileText, Plus, Tag, X } from 'lucide-react';
import Wordmark from '@/components/Brand/Wordmark';

const NAV_LINK = 'group relative flex items-center gap-3 rounded-xl px-4 font-semibold transition-colors';
const NAV_ACTIVE = 'bg-paper/[0.08] text-paper before:absolute before:left-0 before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-amber';
const NAV_IDLE = 'text-paper/65 hover:bg-paper/[0.05] hover:text-paper';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Handle Escape key to close sidebar
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Focus the close button when sidebar opens
      closeButtonRef.current?.focus();
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const navItems = [
    { path: '/projects', label: 'Projects', icon: Container },
    { path: '/posts', label: 'Writing', icon: FileText },
    { path: '/posts/new', label: 'New post', icon: Plus },
    { path: '/tags', label: 'Tags', icon: Tag },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-night/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          role="presentation"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="sidebar-menu"
        className={`
          fixed lg:static top-0 left-0 h-full lg:h-auto w-72 sm:w-80 lg:w-60 shrink-0 z-50 lg:z-0
          transform transition-transform duration-300 ease-out lg:transform-none
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        aria-label="Sidebar navigation"
        aria-hidden={!isOpen ? 'true' : 'false'}
      >
        {/* Mobile sidebar - full screen */}
        <div ref={sidebarRef} className="flex h-full flex-col border-r border-line bg-night-2 lg:hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-line px-5 py-5">
            <Wordmark showTag={false} />
            <button
              ref={closeButtonRef}
              onClick={onClose}
              className="ws-icon-btn"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto p-4" aria-label="Mobile navigation menu">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => onClose()}
                  className={`${NAV_LINK} py-3.5 text-base ${isActive ? NAV_ACTIVE : NAV_IDLE}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-amber' : ''}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="border-t border-line p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/45">Harbour office</p>
          </div>
        </div>

        {/* Desktop sidebar - original style */}
        <nav className="ws-panel sticky top-[104px] hidden space-y-1 p-3 lg:block" aria-label="Desktop navigation menu">
          <p className="ws-kicker px-4 pb-2 pt-1">Manifest</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`${NAV_LINK} py-2.5 text-[15px] ${isActive ? NAV_ACTIVE : NAV_IDLE}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-amber' : ''}`} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
