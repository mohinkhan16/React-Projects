import { useCallback, useContext, useEffect, useState } from "react";
import { Card, Form, Button, Alert, Row, Col, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContextInstance";
import {
  calculateRatingStats,
  deleteReview,
  getEligibleBookingsForReview,
  getTripReviews,
  submitReview,
  updateReview,
} from "../../services/reviewService";
import { formatDate, getFirebaseErrorMessage } from "../../utils/format";
import LoadingSpinner from "./LoadingSpinner";
import ConfirmationModal from "./ConfirmationModal";

const StarSelector = ({ value, onChange }) => (
  <div className="d-flex gap-1" role="group" aria-label="Star rating">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        onClick={() => onChange(star)}
        className="btn btn-link p-0 text-decoration-none fs-3 lh-1"
        style={{ color: star <= value ? "var(--tm-accent)" : "#cbd5e1" }}
        aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
      >
        ★
      </button>
    ))}
  </div>
);

const TripReviews = ({ trip }) => {
  const { user, isAdmin } = useContext(AuthContext);
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [eligibleBookings, setEligibleBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formFeedback, setFormFeedback] = useState({ type: "", text: "" });

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const reviewList = await getTripReviews(trip.id);
      setReviews(reviewList);

      if (user?.uid) {
        try {
          const eligible = await getEligibleBookingsForReview(user.uid, trip.id);
          setEligibleBookings(eligible);
          setSelectedBookingId((prev) => prev || eligible[0]?.id || "");
        } catch {
          setEligibleBookings([]);
        }
      } else {
        setEligibleBookings([]);
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [trip.id, user]);

  useEffect(() => {
    let active = true;
    getTripReviews(trip.id)
      .then(async (reviewList) => {
        if (!active) return;
        setReviews(reviewList);
        if (user?.uid) {
          try {
            const eligible = await getEligibleBookingsForReview(user.uid, trip.id);
            if (!active) return;
            setEligibleBookings(eligible);
            setSelectedBookingId((prev) => prev || eligible[0]?.id || "");
          } catch {
            if (active) setEligibleBookings([]);
          }
        } else {
          setEligibleBookings([]);
        }
      })
      .catch((err) => {
        if (active) setError(getFirebaseErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [trip.id, user]);

  const stats = calculateRatingStats(reviews);

  const handleCreateReview = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || submitting) return;
    setSubmitting(true);
    setFormFeedback({ type: "", text: "" });

    try {
      await submitReview({
        user,
        bookingId: selectedBookingId,
        tripId: trip.id,
        tripName: trip.name,
        rating,
        comment,
      });
      setComment("");
      setRating(5);
      setSelectedBookingId("");
      setFormFeedback({ type: "success", text: "Thank you! Your review has been published." });
      await loadData();
    } catch (err) {
      setFormFeedback({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (review) => {
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingReviewId || submitting) return;
    setSubmitting(true);
    setFormFeedback({ type: "", text: "" });
    try {
      await updateReview(editingReviewId, {
        rating: editRating,
        comment: editComment,
      });
      setEditingReviewId(null);
      setFormFeedback({ type: "success", text: "Review updated." });
      await loadData();
    } catch (err) {
      setFormFeedback({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteReview(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setFormFeedback({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading traveller reviews..." />;
  }

  return (
    <div className="d-grid gap-4">
      {/* Rating Overview */}
      <Card className="border-0 shadow-sm rounded-4 p-4">
        <Row className="align-items-center g-3">
          <Col sm="auto" className="text-center">
            <div className="display-5 fw-bold mb-0" style={{ color: "var(--tm-ink)" }}>
              {stats.count > 0 ? stats.average.toFixed(1) : trip.rating}
            </div>
            <div style={{ color: "var(--tm-accent)" }}>
              {"★".repeat(Math.round(stats.count > 0 ? stats.average : trip.rating))}
            </div>
          </Col>
          <Col>
            <h6 className="fw-bold mb-1" style={{ color: "var(--tm-ink)" }}>
              {stats.count > 0
                ? `Based on ${stats.count} verified traveller review${stats.count > 1 ? "s" : ""}`
                : "No verified reviews yet"}
            </h6>
            <p className="text-secondary small mb-0">
              {stats.count > 0
                ? "Reviews are submitted only by travellers with completed bookings."
                : `Catalog rating: ${trip.rating} ★. Be the first to review after completing this trip.`}
            </p>
          </Col>
        </Row>
      </Card>

      {error && <Alert variant="danger">{error}</Alert>}
      {formFeedback.text && (
        <Alert
          variant={formFeedback.type}
          dismissible
          onClose={() => setFormFeedback({ type: "", text: "" })}
        >
          {formFeedback.text}
        </Alert>
      )}

      {/* Review Submission Form (Only for eligible completed bookings) */}
      {user ? (
        eligibleBookings.length > 0 ? (
          <Card className="border-0 shadow-sm rounded-4 p-4">
            <h5 className="fw-bold mb-3" style={{ color: "var(--tm-ink)" }}>
              Share Your Experience
            </h5>
            <Form onSubmit={handleCreateReview}>
              {eligibleBookings.length > 1 && (
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Completed Booking</Form.Label>
                  <Form.Select
                    value={selectedBookingId}
                    onChange={(e) => setSelectedBookingId(e.target.value)}
                  >
                    {eligibleBookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        Travel date: {b.date} (#{b.id.slice(0, 6)})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              )}

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold d-block">Your Rating</Form.Label>
                <StarSelector value={rating} onChange={setRating} />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Your Review</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  minLength={10}
                  maxLength={800}
                  placeholder="Tell future travellers about your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </Form.Group>

              <Button
                type="submit"
                className="tm-btn-accent rounded-pill px-4 border-0"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Publish Review"}
              </Button>
            </Form>
          </Card>
        ) : (
          <Alert variant="light" className="border rounded-4 small mb-0">
            Only travellers with a <strong>Completed</strong> booking for this trip (not yet reviewed) can submit a review.
          </Alert>
        )
      ) : (
        <Alert variant="light" className="border rounded-4 d-flex justify-content-between align-items-center flex-wrap gap-2 mb-0">
          <span className="small mb-0">Sign in to check your eligibility and review completed trips.</span>
          <Button size="sm" variant="outline-dark" className="rounded-pill px-3" onClick={() => navigate("/login")}>
            Login
          </Button>
        </Alert>
      )}

      {/* Review List */}
      {reviews.length > 0 && (
        <div className="d-grid gap-3">
          {reviews.map((review) => {
            const isOwner = user?.uid === review.userId;
            const isEditing = editingReviewId === review.id;

            return (
              <Card key={review.id} className="border-0 shadow-sm rounded-4 p-4">
                {isEditing ? (
                  <Form onSubmit={handleSaveEdit}>
                    <StarSelector value={editRating} onChange={setEditRating} />
                    <Form.Control
                      as="textarea"
                      rows={3}
                      className="my-3"
                      minLength={10}
                      maxLength={800}
                      value={editComment}
                      onChange={(e) => setEditComment(e.target.value)}
                      required
                    />
                    <div className="d-flex gap-2">
                      <Button type="submit" size="sm" className="tm-btn-primary border-0 rounded-pill px-3" disabled={submitting}>
                        Save Changes
                      </Button>
                      <Button size="sm" variant="outline-secondary" className="rounded-pill px-3" onClick={() => setEditingReviewId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </Form>
                ) : (
                  <>
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <div className="fw-bold d-flex align-items-center gap-2" style={{ color: "var(--tm-ink)" }}>
                          {review.userName || "Traveller"}
                          <Badge bg="success" pill className="fw-normal" style={{ fontSize: "0.7rem" }}>
                            Verified Trip
                          </Badge>
                        </div>
                        <small className="text-secondary">{formatDate(review.createdAt, "Recently")}</small>
                      </div>
                      <div style={{ color: "var(--tm-accent)" }}>
                        {"★".repeat(Number(review.rating || 0))}
                      </div>
                    </div>
                    <p className="text-secondary mb-0">{review.comment}</p>
                    {(isOwner || isAdmin) && (
                      <div className="d-flex gap-2 mt-3 pt-2 border-top">
                        {isOwner && (
                          <Button
                            size="sm"
                            variant="outline-dark"
                            className="rounded-pill px-3"
                            onClick={() => handleStartEdit(review)}
                          >
                            Edit
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline-danger"
                          className="rounded-pill px-3"
                          onClick={() => setDeleteTarget(review)}
                        >
                          Delete
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title="Delete Review?"
        message="This review will be permanently removed."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default TripReviews;
