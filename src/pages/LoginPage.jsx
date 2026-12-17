import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
import Avatar from '../components/common/Avatar';
import { BookIcon, MoonIcon, SunIcon, UsersIcon } from '../components/common/Icons';

/** Mock login: pick a role, then pick one of the seeded users. */
export default function LoginPage() {
  const { users, resetDemo } = useData();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [role, setRole] = useState('student');

  const list = users.filter((u) => u.role === role);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-brand-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="flex justify-end p-4">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-slate-500 hover:bg-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>

      <main className="flex flex-1 items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/30">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome to AssignHub</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Demo login: choose a role and a user to continue.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div role="tablist" aria-label="Choose a role" className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {[
                { value: 'student', label: 'Student', Icon: BookIcon },
                { value: 'admin', label: 'Professor', Icon: UsersIcon },
              ].map(({ value, label, Icon }) => (
                <button
                  key={value}
                  role="tab"
                  aria-selected={role === value}
                  onClick={() => setRole(value)}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                    role === value
                      ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>

            <ul className="space-y-2" role="tabpanel" aria-label={`${role === 'admin' ? 'Professor' : 'Student'} accounts`}>
              {list.map((u) => (
                <li key={u.id}>
                  <button
                    onClick={() => login(u.id)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:hover:border-brand-500/50 dark:hover:bg-brand-500/5"
                  >
                    <Avatar name={u.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{u.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{u.dept || u.email}</p>
                    </div>
                    <span className="text-xs font-medium text-brand-600 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 dark:text-brand-400">
                      Sign in →
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No real authentication. Data is saved in your browser.{' '}
            <button onClick={resetDemo} className="font-medium text-brand-600 underline-offset-2 hover:underline dark:text-brand-400">
              Reset demo data
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
