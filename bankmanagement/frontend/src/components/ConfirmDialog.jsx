import { AlertTriangle } from "lucide-react";

export default function ConfirmDialog({ open, account, onCancel, onConfirm, busy }) {
  if (!open || !account) return null;

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !busy) onCancel();
    }}>
      <section className="confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
        <div className="dialog-icon"><AlertTriangle size={23} /></div>
        <h2 id="delete-title">Delete this account?</h2>
        <p>
          Account <strong>{account.accountNumber}</strong> belonging to{" "}
          <strong>{account.accountHolderName}</strong> will be permanently removed.
        </p>
        <div className="dialog-actions">
          <button className="button button-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className="button button-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "Deleting..." : "Delete account"}
          </button>
        </div>
      </section>
    </div>
  );
}
