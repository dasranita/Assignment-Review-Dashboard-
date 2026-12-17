import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { filterAndSort, getStudentAssignments } from '../utils/assignments';
import FilterBar from '../components/common/FilterBar';
import StatCard from '../components/common/StatCard';
import { EmptyState } from '../components/common/States';
import { AlertIcon, CheckCircleIcon, ClockIcon, SearchIcon } from '../components/common/Icons';
import Button from '../components/common/Button';
import OverallProgress from '../components/student/OverallProgress';
import StudentAssignmentCard from '../components/student/StudentAssignmentCard';
import SubmitConfirmDialog from '../components/student/SubmitConfirmDialog';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Not submitted' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'submitted', label: 'Submitted' },
];

const SORT_OPTIONS = [
  { value: 'due-asc', label: 'Soonest due' },
  { value: 'due-desc', label: 'Latest due' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'newest', label: 'Recently added' },
];

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const { assignments, submissions, submitAssignment } = useData();
  const { notify } = useToast();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('due-asc');
  const [confirming, setConfirming] = useState(null); // assignment awaiting final confirmation
  const debouncedQuery = useDebounce(query);

  // Only this student's assignments (each user sees only their own data).
  const mine = useMemo(
    () => getStudentAssignments(assignments, submissions, currentUser.id),
    [assignments, submissions, currentUser.id],
  );

  const visible = useMemo(
    () => filterAndSort(mine, { query: debouncedQuery, status, sortBy }),
    [mine, debouncedQuery, status, sortBy],
  );

  const counts = useMemo(
    () => ({
      submitted: mine.filter((a) => a.status === 'submitted').length,
      pending: mine.filter((a) => a.status === 'pending').length,
      overdue: mine.filter((a) => a.status === 'overdue').length,
    }),
    [mine],
  );

  const handleConfirm = () => {
    submitAssignment(currentUser.id, confirming.id);
    notify(`"${confirming.title}" marked as submitted`);
    setConfirming(null);
  };

  const clearFilters = () => {
    setQuery('');
    setStatus('all');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Hi, {currentUser.name.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Here are your assignments and their status.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <OverallProgress submitted={counts.submitted} total={mine.length} overdue={counts.overdue} />
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <StatCard icon={CheckCircleIcon} label="Submitted" value={counts.submitted} tone="green" stacked />
          <StatCard icon={ClockIcon} label="Pending" value={counts.pending} tone="amber" stacked />
          <StatCard icon={AlertIcon} label="Overdue" value={counts.overdue} tone="rose" stacked />
        </div>
      </div>

      <section aria-labelledby="my-assignments" className="space-y-4">
        <h2 id="my-assignments" className="text-lg font-semibold text-slate-900 dark:text-white">
          My assignments
        </h2>

        {mine.length === 0 ? (
          <EmptyState title="No assignments yet" message="When a professor assigns work to you, it will show up here." />
        ) : (
          <>
            <FilterBar
              query={query}
              onQuery={setQuery}
              status={status}
              onStatus={setStatus}
              statusOptions={STATUS_OPTIONS}
              sortBy={sortBy}
              onSort={setSortBy}
              sortOptions={SORT_OPTIONS}
            />
            {visible.length === 0 ? (
              <EmptyState
                icon={SearchIcon}
                title="No matching assignments"
                message="Try a different search term or status filter."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {visible.map((a, i) => (
                  <StudentAssignmentCard key={a.id} assignment={a} index={i} onSubmitClick={setConfirming} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <SubmitConfirmDialog assignment={confirming} onClose={() => setConfirming(null)} onConfirm={handleConfirm} />
    </div>
  );
}
