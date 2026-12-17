import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { AlertIcon } from '../common/Icons';
import { isOverdue } from '../../utils/assignments';

/**
 * Step 2 of the submission flow. Step 1 is the "Yes, I have submitted" button on the card.
 * The student must tick a checkbox before the final confirm is enabled.
 */
export default function SubmitConfirmDialog({ assignment, onClose, onConfirm }) {
  const [checked, setChecked] = useState(false);

  useEffect(() => setChecked(false), [assignment?.id]);

  if (!assignment) return null;
  const late = isOverdue(assignment.dueDate);

  return (
    <Modal
      open={!!assignment}
      onClose={onClose}
      title="Confirm submission"
      description="This can't be undone. Your professor will see this assignment as submitted."
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="success" onClick={onConfirm} disabled={!checked}>
            Confirm submission
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Assignment</p>
          <p className="mt-0.5 font-medium text-slate-900 dark:text-white">{assignment.title}</p>
        </div>

        {late && (
          <div className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            This assignment is past its due date and will be marked as a late submission.
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            data-autofocus
          />
          I confirm I have uploaded my work to the Drive link for this assignment.
        </label>
      </div>
    </Modal>
  );
}
