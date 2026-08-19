"use client";

import { Icon } from "./Icon";
import { Modal } from "./Modal";
import { Button } from "./ui/button";

export function DeleteDialog({ open, title, message, busy, onCancel, onConfirm }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} size="small">
      <div className="delete-message">
        <span className="danger-icon"><Icon name="trash" size={22} /></span>
        <p>{message}</p>
      </div>
      <div className="modal-actions">
        <Button variant="outline" className="button button-secondary" type="button" onClick={onCancel} disabled={busy}>Cancel</Button>
        <Button variant="destructive" className="button button-danger" type="button" onClick={onConfirm} disabled={busy}>
          {busy ? "Deleting..." : "Delete"}
        </Button>
      </div>
    </Modal>
  );
}
