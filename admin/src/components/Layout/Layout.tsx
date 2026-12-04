import { useState, type ReactNode } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: ReactNode;
}

const SKIP_LINK =
  'sr-only focus:not-sr-only focus:absolute focus:top-4 focus:z-50 focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:font-bold focus:text-ink';

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className={`${SKIP_LINK} focus:left-4`}>
        Skip to main content
      </a>
      <a href="#sidebar-menu" className={`${SKIP_LINK} focus:left-48`}>
        Skip to navigation
      </a>

      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="mx-auto flex w-full max-w-7xl gap-8 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main id="main-content" className="min-w-0 flex-1" role="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
