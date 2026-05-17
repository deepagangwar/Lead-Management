import { LogOut, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';
import { ThemeToggle } from '../ui/ThemeToggle';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function getRoleLabel(isAdmin: boolean): string {
  return isAdmin ? 'Admin' : 'Sales';
}

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg dark:border-slate-800/80 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex shrink-0 cursor-pointer items-center gap-2.5 font-semibold text-slate-900 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-500/25">
            <Target className="h-5 w-5" />
          </span>
          <span className="hidden text-lg tracking-tight sm:inline">Smart Leads</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeToggle variant="pill" className="hidden sm:inline-flex" />
          <ThemeToggle variant="icon" className="sm:hidden" />

          {user && (
            <>
              <div
                className="hidden h-8 w-px bg-slate-200 sm:block dark:bg-slate-700"
                aria-hidden
              />

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-3 dark:border-slate-700 dark:bg-slate-800/60 sm:pr-4">
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white',
                      isAdmin
                        ? 'bg-gradient-to-br from-violet-500 to-brand-600'
                        : 'bg-gradient-to-br from-cyan-500 to-brand-600'
                    )}
                    aria-hidden
                  >
                    {getInitials(user.name)}
                  </div>

                  <div className="hidden min-w-0 sm:block">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold leading-tight text-slate-900 dark:text-slate-100">
                        {user.name}
                      </p>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                          isAdmin
                            ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300'
                            : 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300'
                        )}
                      >
                        {getRoleLabel(isAdmin)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={logout}
                  title="Logout"
                  className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 sm:px-3"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
