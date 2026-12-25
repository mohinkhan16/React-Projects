import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { Container, Row, Col, Button, Modal, Form } from "react-bootstrap";
import { firebaseDB } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/authContextInstance";
import { trips } from "../../data/Trip";
import { createNotificationRecord } from "../../services/notificationService";
import {
  FALLBACK_IMAGE,
  canCancelBooking,
  formatCurrency,
  formatDate,
  getFirebaseErrorMessage,
  getTimestampMillis,
  handleImgError,
  normalizeStatus,
} from "../../utils/format";
import StatusBadge from "../ui/StatusBadge";
import EmptyState from "../ui/EmptyState";
import LoadingSpinner from "../ui/LoadingSpinner";
import ConfirmationModal from "../ui/ConfirmationModal";

const STATUS_TABS = ["All", "Pending", "Confirmed", "Completed", "Cancelled"];

const resolveBookingTrip = (booking) => {
  const localTrip = trips.find((t) => Number(t.id) === Number(booking.tripId));
  return {
    name: booking.tripName || localTrip?.name || "Trip unavailable",
    destination:
      booking.destination || localTrip?.destination || "Destination unavailable",
    image: booking.tripImage || localTrip?.image || FALLBACK_IMAGE,
    duration: localTrip?.duration || "Custom itinerary",
    existsInCatalog: Boolean(localTrip),
  };
};

const MyBooking = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [filterTab, setFilterTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchBookings = async () => {
      if (!user?.uid) {
        if (active) setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg("");

      try {
        const indexedQuery = query(
          collection(firebaseDB, "bookings"),
          where("userId", "==", user.uid),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(indexedQuery);
        if (!active) return;
        setBookings(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      } catch (error) {
        if (!active) return;

        if (error?.code === "failed-precondition") {
          try {
            const fallbackQuery = query(
              collection(firebaseDB, "bookings"),
              where("userId", "==", user.uid)
            );
            const fallbackSnap = await getDocs(fallbackQuery);
            if (!active) return;
            const sorted = fallbackSnap.docs
              .map((item) => ({ id: item.id, ...item.data() }))
              .sort(
                (a, b) =>
                  getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
              );
            setBookings(sorted);
            return;
          } catch (fallbackErr) {
            if (!active) return;
            setErrorMsg(getFirebaseErrorMessage(fallbackErr));
            return;
          }
        }

        setErrorMsg(getFirebaseErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchBookings();
    return () => {
      active = false;
    };
  }, [user?.uid, reloadKey]);

  const enrichedBookings = useMemo(() => {
    return bookings.map((booking) => ({
      ...booking,
      displayStatus: normalizeStatus(booking.status),
      cancellable: canCancelBooking(booking),
      tripInfo: resolveBookingTrip(booking),
    }));
  }, [bookings]);

  const metrics = useMemo(() => {
    const active = enrichedBookings.filter((b) => b.displayStatus !== "Cancelled");
    const totalValue = active.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
    const pendingCount = enrichedBookings.filter((b) => b.displayStatus === "Pending").length;
    return {
      total: enrichedBookings.length,
      activeCount: active.length,
      pendingCount,
      totalValue,
    };
  }, [enrichedBookings]);

  const visibleBookings = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();

    const filtered = enrichedBookings.filter((booking) => {
      const matchesTab = filterTab === "All" || booking.displayStatus === filterTab;
      const matchesSearch =
        !term ||
        booking.tripInfo.name.toLowerCase().includes(term) ||
        booking.tripInfo.destination.toLowerCase().includes(term) ||
        booking.id.toLowerCase().includes(term);
      return matchesTab && matchesSearch;
    });

    if (sortBy === "travel-asc") {
      return [...filtered].sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort((a, b) => Number(b.totalPrice || 0) - Number(a.totalPrice || 0));
    }
    if (sortBy === "price-asc") {
      return [...filtered].sort((a, b) => Number(a.totalPrice || 0) - Number(b.totalPrice || 0));
    }
    return [...filtered].sort(
      (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
    );
  }, [enrichedBookings, filterTab, searchQuery, sortBy]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancelling || !canCancelBooking(cancelTarget)) return;
    setCancelling(true);
    setCancelError("");

    try {
      await updateDoc(doc(firebaseDB, "bookings", cancelTarget.id), {
        status: "Cancelled",
        updatedAt: serverTimestamp(),
      });

      setBookings((prev) =>
        prev.map((b) =>
          b.id === cancelTarget.id ? { ...b, status: "Cancelled" } : b
        )
      );

      createNotificationRecord({
        userId: user.uid,
        email: cancelTarget.email || user.email,
        type: "booking_cancelled",
        title: `Booking Cancelled: ${cancelTarget.tripInfo.name}`,
        message: `Your booking (#${cancelTarget.id.slice(0, 6)}) scheduled for ${cancelTarget.date} has been cancelled.`,
        bookingId: cancelTarget.id,
      });

      setCancelTarget(null);
    } catch (error) {
      setCancelError(getFirebaseErrorMessage(error));
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      {/* Editorial Header */}
      <section className="pt-5 pb-4 tm-hairline-bottom" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
        <Container className="py-2">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
            <div>
              <p className="tm-eyebrow mb-2">Traveller Account</p>
              <h1 className="tm-serif display-4 fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
                My Journeys
              </h1>
              <p className="mb-0" style={{ color: "var(--tm-text-muted)" }}>
                Manage active reservations, review receipts, and track trip status.
              </p>
            </div>
            <Button className="tm-btn-primary rounded-pill px-4 py-2" onClick={() => navigate("/trips")}>
              Plan another trip →
            </Button>
          </div>
        </Container>
      </section>

      <Container className="py-5">
        {loading && <LoadingSpinner text="Loading your journeys..." />}

        {!loading && errorMsg && (
          <EmptyState
            icon="⚠️"
            title="Unable to Load Bookings"
            message={errorMsg}
            actionLabel="Try Again"
            onAction={() => setReloadKey((k) => k + 1)}
          />
        )}

        {!loading && !errorMsg && enrichedBookings.length === 0 && (
          <EmptyState
            icon="🧳"
            title="No Journeys Booked Yet"
            message="Explore our curated domestic and international routes to plan your first TripMitra escape."
            actionLabel="Explore Destinations"
            onAction={() => navigate("/trips")}
          />
        )}

        {!loading && !errorMsg && enrichedBookings.length > 0 && (
          <>
            {/* Hairline KPI Strip */}
            <Row className="g-4 pb-4 mb-4 tm-hairline-bottom">
              {[
                { label: "Total Reservations", value: metrics.total },
                { label: "Active Trips", value: metrics.activeCount },
                { label: "Awaiting Confirmation", value: metrics.pendingCount },
                { label: "Active Trip Value", value: formatCurrency(metrics.totalValue) },
              ].map((m, idx) => (
                <Col sm={6} lg={3} key={m.label} className={idx > 0 ? "border-start tm-hairline" : ""}>
                  <div className="ps-md-3">
                    <div className="text-uppercase fw-semibold" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                      {m.label}
                    </div>
                    <div className="tm-serif fs-2 fw-medium mt-1" style={{ color: "var(--tm-ink)" }}>
                      {m.value}
                    </div>
                  </div>
                </Col>
              ))}
            </Row>

            {/* Filter Strip */}
            <Row className="g-3 align-items-center mb-4">
              <Col lg={6}>
                <div className="d-flex flex-wrap gap-2">
                  {STATUS_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`tm-pill-btn border ${filterTab === tab ? "active border-dark" : "tm-hairline"}`}
                      onClick={() => setFilterTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </Col>
              <Col lg={3} sm={6}>
                <Form.Control
                  type="search"
                  placeholder="Search trip or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="tm-input-clean"
                />
              </Col>
              <Col lg={3} sm={6}>
                <Form.Select
                  size="sm"
                  className="border-0 bg-transparent fw-semibold"
                  aria-label="Sort bookings"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Sort: Newest First</option>
                  <option value="travel-asc">Travel Date: Soonest</option>
                  <option value="price-desc">Amount: High → Low</option>
                  <option value="price-asc">Amount: Low → High</option>
                </Form.Select>
              </Col>
            </Row>

            {visibleBookings.length === 0 ? (
              <EmptyState
                icon="🔍"
                title="No Matching Bookings"
                message="Try adjusting your status tab or search term."
                actionLabel="Reset Filters"
                onAction={() => {
                  setFilterTab("All");
                  setSearchQuery("");
                  setSortBy("newest");
                }}
              />
            ) : (
              <div className="d-grid gap-3">
                {visibleBookings.map((booking) => (
                  <div key={booking.id} className="tm-booking-row overflow-hidden">
                    <Row className="g-0 align-items-center">
                      <Col md={3} lg={2}>
                        <img
                          src={booking.tripInfo.image}
                          alt={booking.tripInfo.name}
                          loading="lazy"
                          className="w-100 object-fit-cover"
                          style={{ height: 150 }}
                          onError={handleImgError}
                        />
                      </Col>

                      <Col md={6} lg={7} className="p-3 p-md-4">
                        <div className="d-flex align-items-center flex-wrap gap-2 mb-2">
                          <StatusBadge status={booking.displayStatus} />
                          <span className="small font-monospace" style={{ color: "var(--tm-text-muted)" }}>
                            REF #{booking.id.slice(0, 6).toUpperCase()}
                          </span>
                        </div>
                        <h4 className="tm-serif fs-4 fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
                          {booking.tripInfo.name}
                        </h4>
                        <div className="small d-flex flex-wrap gap-3" style={{ color: "var(--tm-text-muted)" }}>
                          <span>{booking.tripInfo.destination}</span>
                          <span>· {formatDate(booking.date, "TBD")}</span>
                          <span>· {Number(booking.members) || 1} traveller(s)</span>
                        </div>
                      </Col>

                      <Col md={3} className="p-3 p-md-4 text-md-end border-start tm-hairline">
                        <div className="text-uppercase small" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                          Total Fare
                        </div>
                        <div className="tm-serif fs-4 fw-medium mb-2" style={{ color: "var(--tm-ink)" }}>
                          {formatCurrency(booking.totalPrice)}
                        </div>
                        <Button
                          size="sm"
                          className="tm-btn-primary rounded-pill px-4"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          Manage
                        </Button>
                      </Col>
                    </Row>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </Container>

      {/* Details Modal */}
      <Modal show={Boolean(selectedBooking)} onHide={() => setSelectedBooking(null)} centered>
        {selectedBooking && (
          <>
            <Modal.Header closeButton className="border-0 pb-0">
              <Modal.Title className="tm-serif fs-4 fw-medium" style={{ color: "var(--tm-ink)" }}>
                {selectedBooking.tripInfo.name}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="font-monospace small" style={{ color: "var(--tm-text-muted)" }}>
                  {selectedBooking.id}
                </span>
                <StatusBadge status={selectedBooking.displayStatus} />
              </div>

              <div className="tm-perforation my-3" />

              <Row className="g-3 small">
                <Col sm={6}>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Traveller</span>
                  <strong>{selectedBooking.name || "—"}</strong>
                </Col>
                <Col sm={6}>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Travel Date</span>
                  <strong>{formatDate(selectedBooking.date, "TBD")}</strong>
                </Col>
                <Col sm={6}>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Email</span>
                  <strong className="text-break">{selectedBooking.email || "—"}</strong>
                </Col>
                <Col sm={6}>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Phone</span>
                  <strong>{selectedBooking.phone || "—"}</strong>
                </Col>
                <Col sm={6}>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Travellers</span>
                  <strong>{Number(selectedBooking.members) || 1}</strong>
                </Col>
                <Col sm={6}>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Total Fare</span>
                  <strong style={{ color: "var(--tm-ink)" }}>{formatCurrency(selectedBooking.totalPrice)}</strong>
                </Col>
                {selectedBooking.specialRequests && (
                  <Col xs={12}>
                    <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Special Requests</span>
                    <span>{selectedBooking.specialRequests}</span>
                  </Col>
                )}
              </Row>

              <div className="d-flex flex-wrap justify-content-between gap-2 mt-4 pt-3 tm-hairline-top">
                <div className="d-flex gap-2">
                  {selectedBooking.tripInfo.existsInCatalog && (
                    <Button
                      variant="outline-dark"
                      size="sm"
                      className="rounded-pill px-3"
                      onClick={() => {
                        const tid = selectedBooking.tripId;
                        setSelectedBooking(null);
                        navigate(`/trips/${tid}`);
                      }}
                    >
                      View trip
                    </Button>
                  )}
                  <Button
                    variant="outline-dark"
                    size="sm"
                    className="rounded-pill px-3"
                    onClick={() => {
                      const bid = selectedBooking.id;
                      setSelectedBooking(null);
                      navigate(`/booking-confirmation/${bid}`);
                    }}
                  >
                    Receipt / Pay
                  </Button>
                </div>

                {selectedBooking.cancellable ? (
                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="rounded-pill px-3"
                    onClick={() => {
                      setCancelTarget(selectedBooking);
                      setCancelError("");
                      setSelectedBooking(null);
                    }}
                  >
                    Cancel booking
                  </Button>
                ) : (
                  <small className="align-self-center" style={{ color: "var(--tm-text-muted)" }}>
                    Cancellation closed
                  </small>
                )}
              </div>
            </Modal.Body>
          </>
        )}
      </Modal>

      <ConfirmationModal
        show={Boolean(cancelTarget)}
        title="Cancel this reservation?"
        message={`"${cancelTarget?.tripInfo?.name}" scheduled for ${cancelTarget?.date} will be marked as Cancelled.`}
        confirmLabel="Confirm Cancel"
        cancelLabel="Keep Booking"
        loading={cancelling}
        error={cancelError}
        onConfirm={handleConfirmCancel}
        onCancel={() => !cancelling && setCancelTarget(null)}
      />
    </div>
  );
};

export default MyBooking;
