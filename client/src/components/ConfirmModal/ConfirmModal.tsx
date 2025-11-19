import React from "react";
import { Modal, Button } from "react-bootstrap";

type Props = {
  show: boolean;
  title?: string;
  message?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: string;
  onConfirm: () => void;
  onClose: () => void;
  loading?: boolean;
};

export const ConfirmModal: React.FC<Props> = ({
  show,
  title = "Підтвердження",
  message = "Ви впевнені?",
  confirmText = "Так, підтвердити",
  cancelText = "Скасувати",
  confirmVariant = "danger",
  onConfirm,
  onClose,
  loading = false,
}) => {
  return (
    <Modal show={show} onHide={onClose} centered>
      {title && (
        <Modal.Header closeButton>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>
      )}
      <Modal.Body>{message}</Modal.Body>
      <Modal.Footer className="gap-2">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelText}
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm} disabled={loading}>
          {loading ? "Виконується..." : confirmText}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
