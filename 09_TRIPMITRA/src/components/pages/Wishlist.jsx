import { useContext, useState } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { WishlistContext } from "../../context/wishlistContextInstance";
import { formatCurrency, handleImgError } from "../../utils/format";
import EmptyState from "../ui/EmptyState";
import LoadingSpinner from "../ui/LoadingSpinner";

const Wishlist = () => {
  const { items, loading, removeItem } = useContext(WishlistContext);
  const navigate = useNavigate();
  const [removingId, setRemovingId] = useState(null);

  const handleRemove = async (tripId) => {
    setRemovingId(tripId);
    try {
      await removeItem(tripId);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      <section className="pt-5 pb-4 tm-hairline-bottom" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
        <Container className="py-2">
          <p className="tm-eyebrow mb-2">Saved Collection</p>
          <h1 className="tm-serif display-4 fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
            My Wishlist
          </h1>
          <p className="mb-0" style={{ color: "var(--tm-text-muted)" }}>
            Destinations saved privately to your TripMitra account.
          </p>
        </Container>
      </section>

      <Container className="py-5">
        {loading ? (
          <LoadingSpinner text="Loading saved destinations..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon="♡"
            title="No Saved Destinations Yet"
            message="Tap the heart icon on any destination photo to keep track of trips you want to take."
            actionLabel="Explore Destinations"
            onAction={() => navigate("/trips")}
          />
        ) : (
          <Row xs={1} sm={2} lg={3} className="g-4 g-lg-5">
            {items.map((item) => (
              <Col key={item.id}>
                <article className="tm-trip-card">
                  <div
                    className="tm-trip-card-media mb-3"
                    onClick={() => navigate(`/trips/${item.tripId}`)}
                  >
                    <img
                      src={item.image}
                      alt={item.tripName}
                      loading="lazy"
                      onError={handleImgError}
                    />
                    <div className="position-absolute top-0 end-0 m-3 d-flex align-items-center gap-2">
                      <span className="tm-trip-card-pill">★ {item.rating}</span>
                      <button
                        type="button"
                        className="tm-trip-card-heart saved"
                        aria-label="Remove from wishlist"
                        disabled={removingId === item.tripId}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemove(item.tripId);
                        }}
                      >
                        ♥
                      </button>
                    </div>
                  </div>
                  <div className="d-flex justify-content-between small mb-1" style={{ color: "var(--tm-text-muted)" }}>
                    <span>{item.destination}</span>
                    <span>{item.duration}</span>
                  </div>
                  <h3
                    className="tm-serif fs-4 fw-medium mb-3 flex-grow-1"
                    style={{ color: "var(--tm-ink)", cursor: "pointer" }}
                    onClick={() => navigate(`/trips/${item.tripId}`)}
                  >
                    {item.tripName}
                  </h3>
                  <div className="tm-hairline-top pt-3 d-flex justify-content-between align-items-center">
                    <span className="fw-bold fs-5" style={{ color: "var(--tm-ink)" }}>
                      {formatCurrency(item.price)}
                    </span>
                    <Button
                      size="sm"
                      className="tm-btn-primary rounded-pill px-4"
                      onClick={() => navigate(`/trips/${item.tripId}`)}
                    >
                      View →
                    </Button>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default Wishlist;
