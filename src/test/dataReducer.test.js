import { describe, expect, it } from 'vitest';
import { dataReducer, initialState } from '../context/dataReducer';

const base = {
  ...initialState,
  status: 'ready',
  users: [],
  assignments: [
    { id: 'x', title: 'X', createdBy: 'a1', assignedTo: ['s1', 's2'], dueDate: '2099-01-01' },
  ],
  submissions: { x: { s1: '2026-01-01T00:00:00Z' } },
};

describe('dataReducer', () => {
  it('creates an assignment with an empty submission map', () => {
    const next = dataReducer(base, {
      type: 'CREATE_ASSIGNMENT',
      payload: { id: 'y', title: 'Y', createdBy: 'a1', assignedTo: ['s1'] },
    });
    expect(next.assignments[0].id).toBe('y');
    expect(next.submissions.y).toEqual({});
  });

  it('only lets the owner edit, and drops submissions of un-assigned students', () => {
    const blocked = dataReducer(base, {
      type: 'UPDATE_ASSIGNMENT',
      payload: { id: 'x', adminId: 'a2', changes: { title: 'Hacked' } },
    });
    expect(blocked).toBe(base);

    const next = dataReducer(base, {
      type: 'UPDATE_ASSIGNMENT',
      payload: { id: 'x', adminId: 'a1', changes: { title: 'New', assignedTo: ['s2'] } },
    });
    expect(next.assignments[0].title).toBe('New');
    expect(next.submissions.x).toEqual({});
  });

  it('only lets the owner delete', () => {
    expect(dataReducer(base, { type: 'DELETE_ASSIGNMENT', payload: { id: 'x', adminId: 'a2' } })).toBe(base);
    const next = dataReducer(base, { type: 'DELETE_ASSIGNMENT', payload: { id: 'x', adminId: 'a1' } });
    expect(next.assignments).toHaveLength(0);
    expect(next.submissions.x).toBeUndefined();
  });

  it('records a submission only for assigned students, once', () => {
    const ok = dataReducer(base, {
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: 'x', studentId: 's2', submittedAt: 'now' },
    });
    expect(ok.submissions.x.s2).toBe('now');

    const notAssigned = dataReducer(base, {
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: 'x', studentId: 's9', submittedAt: 'now' },
    });
    expect(notAssigned).toBe(base);

    const again = dataReducer(base, {
      type: 'SUBMIT_ASSIGNMENT',
      payload: { assignmentId: 'x', studentId: 's1', submittedAt: 'later' },
    });
    expect(again).toBe(base);
  });
});
