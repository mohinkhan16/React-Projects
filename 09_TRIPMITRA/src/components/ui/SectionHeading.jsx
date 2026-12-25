const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  align = "left",
  light = false,
  action = null,
  className = "mb-5",
}) => {
  const isCenter = align === "center";

  return (
    <div
      className={`d-flex flex-column flex-md-row ${
        isCenter
          ? "align-items-center text-center justify-content-center"
          : "align-items-md-end justify-content-between text-start"
      } gap-3 ${className}`}
    >
      <div style={isCenter ? { maxWidth: 640 } : { maxWidth: 600 }}>
        {eyebrow && (
          <p className="tm-eyebrow mb-2" style={light ? { color: "#5eead4" } : undefined}>
            {eyebrow}
          </p>
        )}
        <h2
          className={`fw-bold mb-2 ${light ? "text-white" : ""}`}
          style={{
            fontSize: "clamp(1.9rem, 3.6vw, 2.75rem)",
            lineHeight: 1.12,
            letterSpacing: "-0.03em",
            color: light ? "#ffffff" : "var(--tm-ink)",
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className="mb-0"
            style={{
              color: light ? "rgba(250,248,245,0.68)" : "var(--tm-text-muted)",
              fontSize: "1rem",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
};

export default SectionHeading;
