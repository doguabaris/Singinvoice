import { Icon } from "./Icon";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";

export function Modal({ open, title, description, onClose, children, size = "medium" }) {
  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent className={`modal modal-${size} max-w-none`} showCloseButton={false}>
        <DialogHeader className="modal-header">
          <div>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">
            <Icon name="close" />
          </button>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
