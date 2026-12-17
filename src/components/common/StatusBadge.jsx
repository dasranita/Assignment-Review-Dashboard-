import { AlertIcon, CheckCircleIcon, ClockIcon } from './Icons';

const config = {
  submitted: {
    label: 'Submitted',
    cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30',
    Icon: CheckCircleIcon,
  },
  pending: {
    label: 'Not submitted',
    cls: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30',
    Icon: ClockIcon,
  },
  overdue: {
    label: 'Overdue',
    cls: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/30',
    Icon: AlertIcon,
  },
};

export default function StatusBadge({ status }) {
  const { label, cls, Icon } = config[status] || config.pending;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${cls}`}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </span>
  );
}
