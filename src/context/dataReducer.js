// Pure reducer for assignments + submissions. Kept separate from React so it is easy to test.

export const initialState = {
  status: 'loading', // 'loading' | 'ready' | 'error'
  error: null,
  users: [],
  assignments: [],
  submissions: {},
};

export function dataReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, status: 'loading', error: null };

    case 'LOAD_SUCCESS': {
      const { users, assignments, submissions } = action.payload;
      return { ...state, status: 'ready', error: null, users, assignments, submissions };
    }

    case 'LOAD_ERROR':
      return { ...state, status: 'error', error: action.error };

    case 'CREATE_ASSIGNMENT': {
      const a = action.payload;
      return {
        ...state,
        assignments: [a, ...state.assignments],
        submissions: { ...state.submissions, [a.id]: {} },
      };
    }

    case 'UPDATE_ASSIGNMENT': {
      const { id, changes, adminId } = action.payload;
      const existing = state.assignments.find((a) => a.id === id);
      if (!existing || existing.createdBy !== adminId) return state; // only the owner may edit

      const updated = { ...existing, ...changes, id, createdBy: existing.createdBy };

      // Drop submissions of students who were un-assigned.
      const subs = { ...(state.submissions[id] || {}) };
      Object.keys(subs).forEach((studentId) => {
        if (!updated.assignedTo.includes(studentId)) delete subs[studentId];
      });

      return {
        ...state,
        assignments: state.assignments.map((a) => (a.id === id ? updated : a)),
        submissions: { ...state.submissions, [id]: subs },
      };
    }

    case 'DELETE_ASSIGNMENT': {
      const { id, adminId } = action.payload;
      const existing = state.assignments.find((a) => a.id === id);
      if (!existing || existing.createdBy !== adminId) return state;
      const { [id]: _removed, ...restSubs } = state.submissions;
      return {
        ...state,
        assignments: state.assignments.filter((a) => a.id !== id),
        submissions: restSubs,
      };
    }

    case 'SUBMIT_ASSIGNMENT': {
      const { assignmentId, studentId, submittedAt } = action.payload;
      const assignment = state.assignments.find((a) => a.id === assignmentId);
      if (!assignment || !assignment.assignedTo.includes(studentId)) return state;
      const current = state.submissions[assignmentId] || {};
      if (current[studentId]) return state; // already submitted
      return {
        ...state,
        submissions: {
          ...state.submissions,
          [assignmentId]: { ...current, [studentId]: submittedAt },
        },
      };
    }

    default:
      return state;
  }
}
