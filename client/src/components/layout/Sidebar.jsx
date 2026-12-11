import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, MessageSquare, Clock, LogOut, Feather, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import DarkModeToggle from '../common/DarkModeToggle';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/resume', icon: FileText, label: 'Resume Review' },
  { path: '/interview', icon: MessageSquare, label: 'Interview Practice' },
  { path: '/history', icon: Clock, label: 'Archive' },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile top bar */}
      <header className="fixed top-0 left-0 right-0 h-14 z-40 lg:hidden bg-[#FAF9F6]/95 dark:bg-surface-950/95 backdrop-blur-md border-b border-[#E5E2DC] dark:border-surface-800 px-4 flex items-center justify-between">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 text-[#1C1917] dark:text-surface-200"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#C2410C] flex items-center justify-center">
            <Feather className="w-3.5 h-3.5 text-[#FAF9F6]" />
          </div>
          <span className="font-serif font-semibold text-base text-[#1C1917] dark:text-white tracking-tight">
            Viva Mind
          </span>
        </div>

        <DarkModeToggle />
      </header>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-[#1C1917]/30 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 z-50 flex flex-col transition-transform duration-300 ease-out
          bg-[#FFFFFF] dark:bg-surface-900 border-r border-[#E5E2DC] dark:border-surface-800
          lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand */}
        <div className="px-6 py-6 border-b border-[#E5E2DC] dark:border-surface-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#C2410C] flex items-center justify-center shrink-0">
              <Feather className="w-4 h-4 text-[#FAF9F6]" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold text-[#1C1917] dark:text-white leading-none tracking-tight">
                Viva Mind
              </h1>
              <p className="text-[11px] text-[#57534E] dark:text-surface-400 mt-1">
                Editorial Career Studio
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
            Workspace
          </p>
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150
                ${isActive
                  ? 'bg-[#FFF7ED] dark:bg-primary-900/30 text-[#C2410C] dark:text-primary-400 border border-[#FED7AA] dark:border-primary-800/60'
                  : 'text-[#57534E] dark:text-surface-400 hover:bg-[#FAF9F6] dark:hover:bg-surface-800 hover:text-[#1C1917] dark:hover:text-white border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="p-4 border-t border-[#E5E2DC] dark:border-surface-800 space-y-3">
          {/* User info */}
          <div className="flex items-center gap-3 px-2.5 py-2 rounded-lg bg-[#FAF9F6] dark:bg-surface-800/70 border border-[#E5E2DC] dark:border-surface-800">
            <div className="w-8 h-8 rounded-md bg-[#1C1917] dark:bg-[#C2410C] flex items-center justify-center text-[#FAF9F6] text-xs font-semibold shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#1C1917] dark:text-white truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-[11px] text-[#57534E] dark:text-surface-400 truncate">
                {user?.email || ''}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between px-1">
            <DarkModeToggle />
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-red-950/30 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
