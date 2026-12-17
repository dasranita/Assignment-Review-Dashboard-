import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { dataReducer, initialState } from './dataReducer';
import { fetchAppData, resetAppData, saveAppData } from '../services/api';
import { generateId } from '../utils/assignments';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  const [saveError, setSaveError] = useState(false);
  const loadedRef = useRef(false);

  const load = useCallback(async () => {
    dispatch({ type: 'LOAD_START' });
    try {
      const data = await fetchAppData();
      dispatch({ type: 'LOAD_SUCCESS', payload: data });
      loadedRef.current = true;
    } catch (err) {
      dispatch({ type: 'LOAD_ERROR', error: err.message || 'Something went wrong.' });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Persist after every change once data has loaded.
  useEffect(() => {
    if (state.status !== 'ready' || !loadedRef.current) return;
    const ok = saveAppData({
      users: state.users,
      assignments: state.assignments,
      submissions: state.submissions,
    });
    setSaveError(!ok);
  }, [state.status, state.users, state.assignments, state.submissions]);

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'ard:data:v1' && e.newValue) {
        try {
          dispatch({ type: 'LOAD_SUCCESS', payload: JSON.parse(e.newValue) });
        } catch {
          /* ignore malformed updates from other tabs */
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const createAssignment = useCallback((adminId, fields) => {
    const assignment = {
      ...fields,
      id: generateId('as'),
      createdBy: adminId,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'CREATE_ASSIGNMENT', payload: assignment });
    return assignment;
  }, []);

  const updateAssignment = useCallback((adminId, id, changes) => {
    dispatch({ type: 'UPDATE_ASSIGNMENT', payload: { adminId, id, changes } });
  }, []);

  const deleteAssignment = useCallback((adminId, id) => {
    dispatch({ type: 'DELETE_ASSIGNMENT', payload: { adminId, id } });
  }, []);

  const submitAssignment = useCallback((studentId, assignmentId) => {
    dispatch({
      type: 'SUBMIT_ASSIGNMENT',
      payload: { studentId, assignmentId, submittedAt: new Date().toISOString() },
    });
  }, []);

  const resetDemo = useCallback(async () => {
    dispatch({ type: 'LOAD_START' });
    try {
      const data = await resetAppData();
      dispatch({ type: 'LOAD_SUCCESS', payload: data });
      loadedRef.current = true;
    } catch (err) {
      dispatch({ type: 'LOAD_ERROR', error: err.message });
    }
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      students: state.users.filter((u) => u.role === 'student'),
      saveError,
      reload: load,
      resetDemo,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      submitAssignment,
    }),
    [state, saveError, load, resetDemo, createAssignment, updateAssignment, deleteAssignment, submitAssignment],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}
