import { progress } from '../../utils/assignments';

/** Circular "3 of 5 submitted" indicator with a short summary. */
export default function OverallProgress({ submitted, total, overdue }) {
  const pct = progress(submitted, total);
  const r = 40;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  let message = 'Keep going, you’re making progress.';
  if (total === 0) message = 'No assignments yet.';
  else if (pct === 100) message = 'All caught up! Great work.';
  else if (overdue > 0) message = `${overdue} assignment${overdue > 1 ? 's are' : ' is'} overdue. Submit soon.`;

  return (
    <section
      aria-label="Overall progress"
      className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r={r} strokeWidth="10" className="fill-none stroke-slate-200 dark:stroke-slate-700" />
          <circle
            cx="50"
            cy="50"
            r={r}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className={`fill-none transition-all duration-700 ease-out ${pct === 100 ? 'stroke-emerald-500' : 'stroke-brand-600'}`}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-slate-900 dark:text-white">
          {pct}%
        </span>
      </div>
      <div>
        <p className="text-xl font-bold text-slate-900 dark:text-white" aria-live="polite">
          {submitted} of {total} submitted
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{message}</p>
      </div>
    </section>
  );
}
