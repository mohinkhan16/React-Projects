import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContextInstance";
import { WishlistContext } from "../../context/wishlistContextInstance";
import { formatCurrency, handleImgError } from "../../utils/format";

const TripCard = ({ trip, showWishlist = true }) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { wishlistIds, toggleWishlist } = useContext(WishlistContext);
  const [saving, setSaving] = useState(false);

  const isSaved = wishlistIds.has(Number(trip.id));

  const handleWishlistClick = async (e) => {
    e.stopPropagation();
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/trips" } } });
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      await toggleWishlist(trip);
    } catch (error) {
      console.error("Wishlist toggle error:", error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="tm-trip-card">
      <div
        className="tm-trip-card-media mb-3"
        onClick={() => navigate(`/trips/${trip.id}`)}
      >
        <img
          src={trip.image}
          alt={trip.name}
          loading="lazy"
          decoding="async"
          onError={handleImgError}
        />

        <div className="position-absolute top-0 start-0 m-2 d-flex gap-2">
          {trip.category && (
            <span className="tm-trip-card-pill">{trip.category}</span>
          )}
        </div>

        <div className="position-absolute top-0 end-0 m-2 d-flex align-items-center gap-2">
          <span className="tm-trip-card-pill">
            <span style={{ color: "#f59e0b" }}>★</span> {trip.rating}
          </span>
          {showWishlist && (
            <button
              type="button"
              className={`tm-trip-card-heart ${isSaved ? "saved" : ""}`}
              aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
              onClick={handleWishlistClick}
              disabled={saving}
              title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
            >
              {isSaved ? "♥" : "♡"}
            </button>
          )}
        </div>
      </div>

      <div className="px-2 pb-1 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center small mb-1" style={{ color: "var(--tm-text-muted)" }}>
          <span className="text-truncate">📍 {trip.destination}</span>
          <span className="text-nowrap ms-2 fw-medium">{trip.duration}</span>
        </div>

        <h3
          className="fs-5 fw-bold mb-2"
          style={{ color: "var(--tm-ink)", cursor: "pointer", lineHeight: 1.3 }}
          onClick={() => navigate(`/trips/${trip.id}`)}
        >
          {trip.name}
        </h3>

        <p
          className="small mb-3 flex-grow-1"
          style={{ color: "var(--tm-text-muted)", lineHeight: 1.55 }}
        >
          {trip.overview}
        </p>

        <div className="tm-hairline-top pt-3 d-flex justify-content-between align-items-center">
          <div>
            <span className="d-block" style={{ fontSize: "0.7rem", color: "var(--tm-text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Starting from
            </span>
            <span className="fw-bold fs-5" style={{ color: "var(--tm-ink)" }}>
              {formatCurrency(trip.price)}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-sm tm-btn-primary rounded-pill px-3 py-2"
            onClick={() => navigate(`/trips/${trip.id}`)}
          >
            Explore →
          </button>
        </div>
      </div>
    </article>
  );
};

export default TripCard;
