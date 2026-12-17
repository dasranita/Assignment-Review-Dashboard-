import { useEffect, useMemo, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import { validateAssignment } from '../../utils/assignments';

const emptyForm = { title: '', description: '', dueDate: '', driveLink: '', assignedTo: [] };

const inputCls = (hasError) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-white ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/30'
      : 'border-slate-300 focus:border-brand-500 focus:ring-brand-500/30 dark:border-slate-700'
  }`;

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}

/** Create / edit form. `initial` = existing assignment when editing, null when creating. */
export default function AssignmentFormModal({ open, onClose, onSave, initial, students }) {
  const [form, setForm] = useState(emptyForm);
  const [mode, setMode] = useState('all'); // 'all' | 'selected'
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);

  const allIds = useMemo(() => students.map((s) => s.id), [students]);

  // Reset the form each time the modal opens.
  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        title: initial.title,
        description: initial.description,
        dueDate: initial.dueDate,
        driveLink: initial.driveLink,
        assignedTo: initial.assignedTo,
      });
      setMode(initial.assignedTo.length === allIds.length ? 'all' : 'selected');
    } else {
      setForm({ ...emptyForm, assignedTo: allIds });
      setMode('all');
    }
    setErrors({});
    setTouched(false);
  }, [open, initial, allIds]);

  const payload = { ...form, assignedTo: mode === 'all' ? allIds : form.assignedTo };

  // Live re-validation after the first submit attempt.
  useEffect(() => {
    if (touched) setErrors(validateAssignment(payload));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, mode, touched]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleStudent = (id) =>
    setForm((f) => ({
      ...f,
      assignedTo: f.assignedTo.includes(id) ? f.assignedTo.filter((x) => x !== id) : [...f.assignedTo, id],
    }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    const errs = validateAssignment(payload);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({
      title: payload.title.trim(),
      description: payload.description.trim(),
      dueDate: payload.dueDate,
      driveLink: payload.driveLink.trim(),
      assignedTo: payload.assignedTo,
    });
  };

  const removedWithSubmissions =
    initial && mode === 'selected' ? initial.assignedTo.filter((id) => !form.assignedTo.includes(id)) : [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit assignment' : 'New assignment'}
      description={initial ? 'Update the details below.' : 'Students will see it on their dashboard right away.'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="assignment-form">
            {initial ? 'Save changes' : 'Create assignment'}
          </Button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field id="title" label="Title" error={errors.title}>
          <input
            id="title"
            value={form.title}
            onChange={set('title')}
            className={inputCls(errors.title)}
            placeholder="e.g. React Hooks Lab"
            aria-invalid={!!errors.title}
            aria-describedby={errors.title ? 'title-error' : undefined}
            data-autofocus
          />
        </Field>

        <Field id="description" label="Description" error={errors.description}>
          <textarea
            id="description"
            rows={3}
            value={form.description}
            onChange={set('description')}
            className={inputCls(errors.description)}
            placeholder="What should students do?"
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="dueDate" label="Due date" error={errors.dueDate}>
            <input
              id="dueDate"
              type="date"
              value={form.dueDate}
              onChange={set('dueDate')}
              className={inputCls(errors.dueDate)}
              aria-invalid={!!errors.dueDate}
              aria-describedby={errors.dueDate ? 'dueDate-error' : undefined}
            />
          </Field>
          <Field id="driveLink" label="Drive link" error={errors.driveLink} hint="Where students upload their work.">
            <input
              id="driveLink"
              type="url"
              value={form.driveLink}
              onChange={set('driveLink')}
              className={inputCls(errors.driveLink)}
              placeholder="https://drive.google.com/…"
              aria-invalid={!!errors.driveLink}
              aria-describedby={errors.driveLink ? 'driveLink-error' : undefined}
            />
          </Field>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Assign to</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'all', label: `All students (${students.length})` },
              { value: 'selected', label: 'Selected students' },
            ].map((o) => (
              <label
                key={o.value}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition ${
                  mode === o.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="assign-mode"
                  value={o.value}
                  checked={mode === o.value}
                  onChange={() => setMode(o.value)}
                  className="h-4 w-4 text-brand-600 focus:ring-brand-500"
                />
                {o.label}
              </label>
            ))}
          </div>

          {mode === 'selected' && (
            <div className="mt-3 animate-fade-in">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{form.assignedTo.length} selected</span>
                <div className="flex gap-3">
                  <button type="button" className="font-medium text-brand-600 hover:underline dark:text-brand-400" onClick={() => setForm((f) => ({ ...f, assignedTo: allIds }))}>
                    Select all
                  </button>
                  <button type="button" className="font-medium text-brand-600 hover:underline dark:text-brand-400" onClick={() => setForm((f) => ({ ...f, assignedTo: [] }))}>
                    Clear
                  </button>
                </div>
              </div>
              <ul className="grid max-h-56 gap-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-2 dark:border-slate-700">
                {students.map((s) => (
                  <li key={s.id}>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <input
                        type="checkbox"
                        checked={form.assignedTo.includes(s.id)}
                        onChange={() => toggleStudent(s.id)}
                        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      <Avatar name={s.name} size="sm" />
                      <span className="truncate text-sm text-slate-700 dark:text-slate-200">{s.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {errors.assignedTo && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.assignedTo}</p>}
          {removedWithSubmissions.length > 0 && (
            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              Removing students also removes their submission status for this assignment.
            </p>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}
