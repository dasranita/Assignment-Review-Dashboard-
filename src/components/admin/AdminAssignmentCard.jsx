import { useId, useState } from 'react';
import ProgressBar from '../common/ProgressBar';
import StudentStatusList from './StudentStatusList';
import { CalendarIcon, ChevronDownIcon, EditIcon, ExternalIcon, TrashIcon, UsersIcon } from '../common/Icons';
import { formatDate, formatDueLabel, isOverdue } from '../../utils/assignments';

export default function AdminAssignmentCard({ assignment, students, submissions, totalStudents, onEdit, onDelete, index = 0 }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const { title, description, dueDate, driveLink, submittedCount, totalCount } = assignment;
  const past = isOverdue(dueDate);
  const complete = totalCount > 0 && submittedCount === totalCount;

  return (
    <article
      className="rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md animate-slide-up dark:border-slate-800 dark:bg-slate-900"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
      aria-labelledby={`admin-title-${assignment.id}`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id={`admin-title-${assignment.id}`} className="font-semibold text-slate-900 dark:text-white">
              {title}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              onClick={() => onEdit(assignment)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:hover:bg-slate-800"
              aria-label={`Edit ${title}`}
              title="Edit"
            >
              <EditIcon className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(assignment)}
              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-rose-500/10"
              aria-label={`Delete ${title}`}
              title="Delete"
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 ${
              past && !complete ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            {formatDate(dueDate)} · {past ? 'Past due' : formatDueLabel(dueDate)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <UsersIcon className="h-3.5 w-3.5" />
            {totalCount === totalStudents ? 'All students' : `${totalCount} selected`}
          </span>
          <a
            href={driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-brand-600 hover:underline dark:text-brand-400"
          >
            <ExternalIcon className="h-3.5 w-3.5" />
            Drive folder<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        <div className="mt-4">
          <ProgressBar value={submittedCount} max={totalCount} label="Class completion" />
        </div>
      </div>

      <button
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-3 border-t text-left border-slate-100 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/50 rounded-b-2xl"
      >
        {expanded ? 'Hide' : 'View'} student status ({submittedCount} submitted, {totalCount - submittedCount} not submitted)
        <ChevronDownIcon className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div id={panelId} className="border-t border-slate-100 px-5 pb-2 animate-fade-in dark:border-slate-800">
          <StudentStatusList assignment={assignment} students={students} submissions={submissions} />
        </div>
      )}
    </article>
  );
}
