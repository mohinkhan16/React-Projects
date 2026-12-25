import { Modal, Button, Spinner, Alert } from "react-bootstrap";

const ConfirmationModal = ({
  show,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  error = "",
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal show={show} onHide={() => !loading && onCancel?.()} centered size="sm">
      <Modal.Header closeButton={!loading}>
        <Modal.Title className="h5 fw-bold" style={{ color: "var(--tm-ink)" }}>
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="text-secondary mb-3">{message}</p>
        {error && (
          <Alert variant="danger" className="py-2 small">
            {error}
          </Alert>
        )}
        <div className="d-flex justify-content-end gap-2">
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={variant}
            size="sm"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner size="sm" animation="border" className="me-1" /> Working...
              </>
            ) : (
              confirmLabel
            )}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ConfirmationModal;
