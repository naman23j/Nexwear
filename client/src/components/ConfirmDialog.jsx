import { MdWarning } from 'react-icons/md';

/**
 * Reusable confirm/delete dialog
 */
export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false }) {
  if (!isOpen) return null;

  return (
    <div className="theme-overlay fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="theme-modal-surface border rounded-2xl w-full max-w-sm p-6">
        <div className="flex items-start gap-4">
          <div className="theme-avatar rounded-full p-2 shrink-0 border">
            <MdWarning className="text-2xl" />
          </div>
          <div>
            <h3 className="font-semibold theme-text-primary text-base">{title}</h3>
            <p className="text-sm theme-text-secondary mt-1">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 mt-6 justify-end">
          <button onClick={onClose} className="btn-secondary text-sm">
            Cancel
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            className={danger ? 'btn-danger text-sm' : 'btn-primary text-sm'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
