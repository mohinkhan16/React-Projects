import Spinner from "react-bootstrap/Spinner";

const LoadingSpinner = ({ text = "Loading...", fullHeight = false }) => {
  return (
    <div
      className={`d-flex flex-column justify-content-center align-items-center text-center py-5 ${
        fullHeight ? "min-vh-50" : ""
      }`}
      role="status"
      aria-live="polite"
    >
      <Spinner
        animation="border"
        style={{ color: "var(--tm-ink)", width: "2.5rem", height: "2.5rem" }}
      />
      {text && <p className="text-secondary mt-3 mb-0">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
