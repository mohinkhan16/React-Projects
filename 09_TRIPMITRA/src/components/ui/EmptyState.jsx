import Button from "react-bootstrap/Button";

const EmptyState = ({
  icon = "🧭",
  title = "Nothing here yet",
  message = "",
  actionLabel,
  onAction,
  className = "py-5",
}) => {
  return (
    <div className={`text-center px-3 ${className}`}>
      <div className="fs-1 mb-3" aria-hidden="true">
        {icon}
      </div>
      <h3 className="fw-bold mb-2" style={{ color: "var(--tm-ink)" }}>
        {title}
      </h3>
      {message && (
        <p className="text-secondary mx-auto mb-4" style={{ maxWidth: 460 }}>
          {message}
        </p>
      )}
      {actionLabel && onAction && (
        <Button className="tm-btn-primary rounded-pill px-4 py-2 border-0" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
