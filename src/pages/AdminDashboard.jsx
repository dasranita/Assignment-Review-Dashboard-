import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { filterAndSort, getAdminAssignments, progress } from '../utils/assignments';
import Button from '../components/common/Button';
import ConfirmDialog from '../components/common/ConfirmDialog';
import FilterBar from '../components/common/FilterBar';
import StatCard from '../components/common/StatCard';
import { EmptyState } from '../components/common/States';
import { BookIcon, CheckCircleIcon, PlusIcon, SearchIcon, UsersIcon } from '../components/common/Icons';
import AdminAssignmentCard from '../components/admin/AdminAssignmentCard';
import AssignmentFormModal from '../components/admin/AssignmentFormModal';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All assignments' },
  { value: 'incomplete', label: 'Still collecting' },
  { value: 'complete', label: 'All submitted' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past-due', label: 'Past due date' },
];

const SORT_OPTIONS = [
  { value: 'due-asc', label: 'Soonest due' },
  { value: 'due-desc', label: 'Latest due' },
  { value: 'newest', label: 'Recently created' },
  { value: 'progress', label: 'Lowest completion' },
  { value: 'title', label: 'Title A–Z' },
];

export default function AdminDashboard() {
  const { currentUser } = useAuth();
  const { assignments, submissions, students, createAssignment, updateAssignment, deleteAssignment } = useData();
  const { notify } = useToast();

  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('due-asc');
  const debouncedQuery = useDebounce(query);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  // Admins see only the assignments they created.
  const mine = useMemo(
    () => getAdminAssignments(assignments, submissions, currentUser.id),
    [assignments, submissions, currentUser.id],
  );

  const visible = useMemo(
    () => filterAndSort(mine, { query: debouncedQuery, status, sortBy }),
    [mine, debouncedQuery, status, sortBy],
  );

  const stats = useMemo(() => {
    const done = mine.reduce((s, a) => s + a.submittedCount, 0);
    const total = mine.reduce((s, a) => s + a.totalCount, 0);
    return { done, total, rate: progress(done, total) };
  }, [mine]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (a) => {
    setEditing(a);
    setFormOpen(true);
  };

  const handleSave = (fields) => {
    if (editing) {
      updateAssignment(currentUser.id, editing.id, fields);
      notify('Assignment updated');
    } else {
      createAssignment(currentUser.id, fields);
      notify('Assignment created');
    }
    setFormOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    deleteAssignment(currentUser.id, deleting.id);
    notify(`Deleted "${deleting.title}"`, 'info');
    setDeleting(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome, {currentUser.name}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your assignments and track class submissions.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full sm:w-auto">
          <PlusIcon className="h-4 w-4" /> New assignment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={BookIcon} label="Assignments created" value={mine.length} tone="brand" />
        <StatCard icon={UsersIcon} label="Students enrolled" value={students.length} tone="amber" />
        <StatCard icon={CheckCircleIcon} label={`Overall completion (${stats.done}/${stats.total})`} value={`${stats.rate}%`} tone="green" />
      </div>

      <section aria-labelledby="admin-assignments" className="space-y-4">
        <h2 id="admin-assignments" className="text-lg font-semibold text-slate-900 dark:text-white">
          Your assignments
        </h2>

        {mine.length === 0 ? (
          <EmptyState
            title="No assignments yet"
            message="Create your first assignment and assign it to all or selected students."
            action={
              <Button onClick={openCreate}>
                <PlusIcon className="h-4 w-4" /> Create assignment
              </Button>
            }
          />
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
                message="Try a different search term or filter."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setQuery('');
                      setStatus('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <div className="grid items-start gap-4 lg:grid-cols-2">
                {visible.map((a, i) => (
                  <AdminAssignmentCard
                    key={a.id}
                    index={i}
                    assignment={a}
                    students={students}
                    submissions={submissions}
                    totalStudents={students.length}
                    onEdit={openEdit}
                    onDelete={setDeleting}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <AssignmentFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
        initial={editing}
        students={students}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete assignment?"
        message={
          deleting
            ? `"${deleting.title}" and all ${deleting.submittedCount} submission record(s) will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
