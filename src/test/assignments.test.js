import { describe, expect, it } from 'vitest';
import {
  daysUntil,
  filterAndSort,
  getAdminAssignments,
  getStudentAssignments,
  isOverdue,
  progress,
  validateAssignment,
} from '../utils/assignments';

const now = new Date(2026, 5, 15, 12, 0); // 15 Jun 2026, noon local

const assignments = [
  { id: '1', title: 'Alpha', description: 'react hooks', dueDate: '2026-06-20', createdBy: 'a1', assignedTo: ['s1', 's2'], createdAt: '2026-06-01' },
  { id: '2', title: 'Beta', description: 'sql', dueDate: '2026-06-10', createdBy: 'a1', assignedTo: ['s1'], createdAt: '2026-06-02' },
  { id: '3', title: 'Gamma', description: 'math', dueDate: '2026-06-18', createdBy: 'a2', assignedTo: ['s2'], createdAt: '2026-06-03' },
];
const submissions = { 1: { s1: 'x' }, 2: {}, 3: {} };

describe('date helpers', () => {
  it('is not overdue on the due date itself', () => {
    expect(isOverdue('2026-06-15', now)).toBe(false);
    expect(isOverdue('2026-06-14', now)).toBe(true);
  });
  it('counts days until due', () => {
    expect(daysUntil('2026-06-15', now)).toBe(0);
    expect(daysUntil('2026-06-18', now)).toBe(3);
    expect(daysUntil('2026-06-13', now)).toBe(-2);
  });
});

describe('selectors', () => {
  it('gives a student only their own assignments with status', () => {
    const list = getStudentAssignments(assignments, submissions, 's1', now);
    expect(list.map((a) => [a.id, a.status])).toEqual([
      ['1', 'submitted'],
      ['2', 'overdue'],
    ]);
  });

  it('gives an admin only the assignments they created, with counts', () => {
    const list = getAdminAssignments(assignments, submissions, 'a1');
    expect(list.map((a) => a.id)).toEqual(['1', '2']);
    expect(list[0]).toMatchObject({ submittedCount: 1, totalCount: 2 });
  });

  it('computes percentage safely', () => {
    expect(progress(3, 5)).toBe(60);
    expect(progress(0, 0)).toBe(0);
  });

  it('filters by search and status and sorts by due date', () => {
    const list = getStudentAssignments(assignments, submissions, 's1', now);
    expect(filterAndSort(list, { query: 'HOOKS' }, now).map((a) => a.id)).toEqual(['1']);
    expect(filterAndSort(list, { status: 'overdue' }, now).map((a) => a.id)).toEqual(['2']);
    expect(filterAndSort(list, { sortBy: 'due-asc' }, now).map((a) => a.id)).toEqual(['2', '1']);
    expect(filterAndSort(list, { sortBy: 'due-desc' }, now).map((a) => a.id)).toEqual(['1', '2']);
  });
});

describe('validateAssignment', () => {
  it('flags missing fields and bad URLs', () => {
    const errs = validateAssignment({ title: '', description: '', dueDate: '', driveLink: 'nope', assignedTo: [] });
    expect(Object.keys(errs).sort()).toEqual(['assignedTo', 'description', 'driveLink', 'dueDate', 'title']);
  });
  it('accepts a valid form', () => {
    expect(
      validateAssignment({
        title: 'T',
        description: 'D',
        dueDate: '2026-07-01',
        driveLink: 'https://drive.google.com/x',
        assignedTo: ['s1'],
      }),
    ).toEqual({});
  });
});
