import Avatar from '../common/Avatar';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime, isOverdue } from '../../utils/assignments';

/** Per-student submission status for one assignment. */
export default function StudentStatusList({ assignment, students, submissions }) {
  const subs = submissions[assignment.id] || {};
  const past = isOverdue(assignment.dueDate);

  const rows = assignment.assignedTo
    .map((id) => students.find((s) => s.id === id))
    .filter(Boolean)
    .map((s) => ({
      ...s,
      submittedAt: subs[s.id] || null,
      status: subs[s.id] ? 'submitted' : past ? 'overdue' : 'pending',
    }))
    // submitted first, then by name
    .sort((a, b) => (!!b.submittedAt - !!a.submittedAt) || a.name.localeCompare(b.name));

  if (!rows.length) {
    return <p className="py-3 text-sm text-slate-500">No students assigned.</p>;
  }

  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800" aria-label={`Student status for ${assignment.title}`}>
      {rows.map((s) => (
        <li key={s.id} className="flex items-center gap-3 py-2.5">
          <Avatar name={s.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">{s.name}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {s.submittedAt ? `Submitted ${formatDateTime(s.submittedAt)}` : s.email}
            </p>
          </div>
          <StatusBadge status={s.status} />
        </li>
      ))}
    </ul>
  );
}
