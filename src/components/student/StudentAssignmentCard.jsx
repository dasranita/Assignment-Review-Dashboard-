import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { CalendarIcon, CheckIcon, ExternalIcon } from '../common/Icons';
import { formatDate, formatDateTime, formatDueLabel } from '../../utils/assignments';

export default function StudentAssignmentCard({ assignment, onSubmitClick, index = 0 }) {
  const { title, description, dueDate, driveLink, status, submittedAt } = assignment;
  const overdue = status === 'overdue';
  const submitted = status === 'submitted';

  return (
    <article
      className={`flex flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md animate-slide-up dark:bg-slate-900 ${
        overdue ? 'border-rose-300 dark:border-rose-500/40' : 'border-slate-200 dark:border-slate-800'
      }`}
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
      aria-labelledby={`title-${assignment.id}`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h3 id={`title-${assignment.id}`} className="font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
        <StatusBadge status={status} />
      </div>

      <p className="mb-4 line-clamp-3 flex-1 text-sm text-slate-600 dark:text-slate-400">{description}</p>

      <div className="mb-4 space-y-2 text-sm">
        <div className={`flex items-center gap-2 ${overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-400'}`}>
          <CalendarIcon className="h-4 w-4 shrink-0" />
          <span>
            {formatDate(dueDate)}
            {!submitted && <span className="font-medium"> · {formatDueLabel(dueDate)}</span>}
          </span>
        </div>
        <a
          href={driveLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded dark:text-brand-400"
        >
          <ExternalIcon className="h-4 w-4" />
          Open Drive submission folder
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      {submitted ? (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <CheckIcon className="h-4 w-4" />
          Submitted on {formatDateTime(submittedAt)}
        </div>
      ) : (
        <Button variant={overdue ? 'danger' : 'primary'} onClick={() => onSubmitClick(assignment)} className="w-full">
          <CheckIcon className="h-4 w-4" />
          Yes, I have submitted
        </Button>
      )}
    </article>
  );
}
