import Button from './Button';
import { AlertIcon, BookIcon, RefreshIcon } from './Icons';

export function EmptyState({ icon: Icon = BookIcon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 px-6 py-14 text-center animate-fade-in dark:border-slate-700">
      <div className="mb-4 rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry, onReset }) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-rose-100 p-3 text-rose-600 dark:bg-rose-500/10">
        <AlertIcon className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Couldn't load your data</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {onRetry && (
          <Button onClick={onRetry}>
            <RefreshIcon className="h-4 w-4" /> Try again
          </Button>
        )}
        {onReset && (
          <Button variant="secondary" onClick={onReset}>
            Reset demo data
          </Button>
        )}
      </div>
    </div>
  );
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Skeleton cards shown while the mock API is "loading". */
export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mb-2 h-3 w-full rounded bg-slate-200 dark:bg-slate-700" />
          <div className="mb-5 h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-700" />
          <div className="h-8 w-1/3 rounded bg-slate-200 dark:bg-slate-700" />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        ))}
      </div>
      <CardSkeleton count={3} />
    </div>
  );
}
