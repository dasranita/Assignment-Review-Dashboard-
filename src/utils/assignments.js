// Pure helpers ("selectors") used by both dashboards.

const DAY = 24 * 60 * 60 * 1000;

/** Start of today in local time (so an assignment due today is not overdue). */
function startOfToday(now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseDue(dueDate) {
  // dueDate is "YYYY-MM-DD"; treat it as the end of that local day.
  const [y, m, d] = dueDate.split('-').map(Number);
  return new Date(y, m - 1, d, 23, 59, 59, 999);
}

export function isOverdue(dueDate, now = new Date()) {
  return parseDue(dueDate) < now;
}

/** Whole days until due (0 = due today, negative = overdue). */
export function daysUntil(dueDate, now = new Date()) {
  const [y, m, d] = dueDate.split('-').map(Number);
  const due = new Date(y, m - 1, d);
  return Math.round((due - startOfToday(now)) / DAY);
}

export function formatDueLabel(dueDate, now = new Date()) {
  const n = daysUntil(dueDate, now);
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  if (n > 1) return `Due in ${n} days`;
  if (n === -1) return 'Overdue by 1 day';
  return `Overdue by ${Math.abs(n)} days`;
}

export function formatDate(dueDate) {
  const [y, m, d] = dueDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Assignments visible to a student, each with that student's own status. */
export function getStudentAssignments(assignments, submissions, studentId, now = new Date()) {
  return assignments
    .filter((a) => a.assignedTo.includes(studentId))
    .map((a) => {
      const submittedAt = submissions[a.id]?.[studentId] || null;
      let status = 'pending';
      if (submittedAt) status = 'submitted';
      else if (isOverdue(a.dueDate, now)) status = 'overdue';
      return { ...a, submittedAt, status };
    });
}

/** Assignments created by an admin, each with class-level progress. */
export function getAdminAssignments(assignments, submissions, adminId) {
  return assignments
    .filter((a) => a.createdBy === adminId)
    .map((a) => {
      const subs = submissions[a.id] || {};
      const submittedCount = a.assignedTo.filter((id) => subs[id]).length;
      return { ...a, submittedCount, totalCount: a.assignedTo.length };
    });
}

export function progress(done, total) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

/**
 * Filter + sort a list of assignments.
 * @param {Array} list
 * @param {{query?: string, status?: string, sortBy?: string}} opts
 *   status: 'all' | 'pending' | 'submitted' | 'overdue' (student) or 'complete' | 'incomplete' (admin)
 *   sortBy: 'due-asc' | 'due-desc' | 'title' | 'newest' | 'progress'
 */
export function filterAndSort(list, { query = '', status = 'all', sortBy = 'due-asc' } = {}, now = new Date()) {
  const q = query.trim().toLowerCase();
  let out = list.filter((a) => {
    if (q && !`${a.title} ${a.description}`.toLowerCase().includes(q)) return false;
    switch (status) {
      case 'all':
        return true;
      case 'pending':
      case 'submitted':
      case 'overdue':
        return a.status === status;
      case 'complete':
        return a.totalCount > 0 && a.submittedCount === a.totalCount;
      case 'incomplete':
        return a.submittedCount < a.totalCount;
      case 'past-due':
        return isOverdue(a.dueDate, now);
      case 'upcoming':
        return !isOverdue(a.dueDate, now);
      default:
        return true;
    }
  });

  const byDue = (a, b) => a.dueDate.localeCompare(b.dueDate);
  const sorters = {
    'due-asc': byDue,
    'due-desc': (a, b) => byDue(b, a),
    title: (a, b) => a.title.localeCompare(b.title),
    newest: (a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''),
    progress: (a, b) => progress(a.submittedCount, a.totalCount) - progress(b.submittedCount, b.totalCount),
  };
  out = [...out].sort(sorters[sortBy] || byDue);
  return out;
}

/** Validate the assignment form. Returns an object of field -> message. */
export function validateAssignment({ title, description, dueDate, driveLink, assignedTo }) {
  const errors = {};
  if (!title?.trim()) errors.title = 'Title is required.';
  else if (title.trim().length > 100) errors.title = 'Keep the title under 100 characters.';
  if (!description?.trim()) errors.description = 'Description is required.';
  if (!dueDate) errors.dueDate = 'Pick a due date.';
  if (!driveLink?.trim()) {
    errors.driveLink = 'A Drive link is required for submissions.';
  } else {
    try {
      const url = new URL(driveLink.trim());
      if (!/^https?:$/.test(url.protocol)) throw new Error();
    } catch {
      errors.driveLink = 'Enter a valid URL starting with https://';
    }
  }
  if (!assignedTo?.length) errors.assignedTo = 'Assign to at least one student.';
  return errors;
}

export function generateId(prefix = 'as') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
