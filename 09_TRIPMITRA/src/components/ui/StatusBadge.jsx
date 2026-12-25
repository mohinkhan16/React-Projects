import { normalizeStatus } from "../../utils/format";

const STYLES = {
  Confirmed: { bg: "#e6f2ec", color: "#1d5c40", dot: "#246b4b" },
  Completed: { bg: "#e7eef8", color: "#1d4ed8", dot: "#2563eb" },
  Cancelled: { bg: "#faeaea", color: "#9c2f2f", dot: "#b53838" },
  Pending: { bg: "#fbf1e3", color: "#8c570e", dot: "#c47d19" },
};

const StatusBadge = ({ status, className = "" }) => {
  const label = normalizeStatus(status);
  const s = STYLES[label] || STYLES.Pending;

  return (
    <span
      className={`d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 fw-semibold ${className}`}
      style={{
        backgroundColor: s.bg,
        color: s.color,
        fontSize: "0.75rem",
        letterSpacing: "0.02em",
      }}
    >
      <span
        className="rounded-circle d-inline-block"
        style={{ width: 6, height: 6, backgroundColor: s.dot }}
      />
      {label}
    </span>
  );
};

export default StatusBadge;
