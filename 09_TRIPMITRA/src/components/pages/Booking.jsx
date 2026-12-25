import { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
} from "react-bootstrap";
import { firebaseDB } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/authContextInstance";
import { getAllTrips } from "../../services/tripService";
import { createNotificationRecord } from "../../services/notificationService";
import {
  formatCurrency,
  getFirebaseErrorMessage,
  getTodayLocalISO,
  handleImgError,
} from "../../utils/format";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";

const Booking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useContext(AuthContext);

  const [trip, setTrip] = useState(null);
  const [loadingTrip, setLoadingTrip] = useState(true);

  const [edits, setEdits] = useState({
    date: "",
    members: "1",
    specialRequests: "",
  });

  const formData = {
    name: edits.name ?? (profile?.displayName || user?.displayName || ""),
    email: edits.email ?? (user?.email || ""),
    phone: edits.phone ?? (profile?.phone || ""),
    date: edits.date,
    members: edits.members,
    specialRequests: edits.specialRequests,
  };

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    const loadTrip = async () => {
      const list = await getAllTrips();
      if (active) {
        setTrip(list.find((t) => Number(t.id) === Number(id)) || null);
        setLoadingTrip(false);
      }
    };
    loadTrip();
    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setEdits((prev) => ({
      ...prev,
      [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value,
    }));
  };

  const totalPrice = Number(trip?.price || 0) * Number(formData.members || 1);
  const minDate = getTodayLocalISO();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !trip) return;

    if (!user?.uid) {
      navigate("/login", { state: { from: { pathname: `/booking/${id}` } } });
      return;
    }

    if (formData.name.trim().length < 2) {
      setErrorMsg("Please enter a valid full name.");
      return;
    }
    if (!/^[0-9]{10}$/.test(formData.phone)) {
      setErrorMsg("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!formData.date || formData.date < minDate) {
      setErrorMsg("Please select today or a future travel date.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const booking = {
        userId: user.uid,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        date: formData.date,
        members: Number(formData.members),
        specialRequests: formData.specialRequests.trim(),

        tripId: Number(trip.id),
        tripName: trip.name,
        destination: trip.destination,

        price: Number(trip.price),
        totalPrice,

        status: "Pending",
        paymentStatus: "unpaid",
        createdAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(firebaseDB, "bookings"), booking);

      createNotificationRecord({
        userId: user.uid,
        email: booking.email,
        type: "booking_created",
        title: `Booking Received: ${trip.name}`,
        message: `Your booking request (#${docRef.id.slice(0, 6)}) for ${booking.date} (${booking.members} traveller(s)) totalling ${formatCurrency(totalPrice)} is currently Pending confirmation.`,
        bookingId: docRef.id,
      });

      navigate(`/booking-confirmation/${docRef.id}`, { replace: true });
    } catch (error) {
      setErrorMsg(getFirebaseErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingTrip) {
    return <LoadingSpinner text="Preparing reservation..." fullHeight />;
  }

  if (!trip) {
    return (
      <Container className="py-5">
        <EmptyState
          icon="🧭"
          title="Trip Not Found"
          message="We could not find the travel package you wanted to book."
          actionLabel="Explore Trips"
          onAction={() => navigate("/trips")}
        />
      </Container>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      <Container className="py-5">
        {/* Progress Header */}
        <div className="mb-5">
          <button
            type="button"
            className="btn btn-link text-decoration-none p-0 small fw-semibold mb-3"
            style={{ color: "var(--tm-text-muted)" }}
            onClick={() => navigate(-1)}
          >
            ← Back to journey
          </button>

          <p className="tm-eyebrow mb-2">Reservation · Step 02 of 03</p>
          <h1 className="tm-serif display-5 fw-medium mb-2" style={{ color: "var(--tm-ink)" }}>
            Complete your reservation
          </h1>
          <div className="d-flex align-items-center gap-3 small mt-3 flex-wrap" style={{ color: "var(--tm-text-muted)" }}>
            <span>01. Selected journey</span>
            <span>—</span>
            <strong style={{ color: "var(--tm-ink)" }}>02. Traveller details</strong>
            <span>—</span>
            <span>03. Confirmation</span>
          </div>
        </div>

        <Row className="g-5 align-items-start">
          {/* Left Minimalist Form */}
          <Col lg={7}>
            <Card className="border tm-hairline rounded-4 bg-white p-4 p-md-5">
              <h4 className="tm-serif fs-3 fw-medium mb-4" style={{ color: "var(--tm-ink)" }}>
                Traveller information
              </h4>

              {errorMsg && (
                <Alert variant="danger" dismissible onClose={() => setErrorMsg("")} className="small rounded-3">
                  {errorMsg}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row className="g-4">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                        Full Name
                      </Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        placeholder="Enter full name"
                        value={formData.name}
                        onChange={handleChange}
                        className="tm-input-clean"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                        Email Address
                      </Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="tm-input-clean"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                        Phone Number
                      </Form.Label>
                      <Form.Control
                        type="tel"
                        name="phone"
                        placeholder="10-digit mobile"
                        value={formData.phone}
                        onChange={handleChange}
                        className="tm-input-clean"
                        required
                        pattern="[0-9]{10}"
                        maxLength={10}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                        Travellers
                      </Form.Label>
                      <Form.Select
                        name="members"
                        value={formData.members}
                        onChange={handleChange}
                        className="tm-input-clean"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "Traveller" : "Travellers"}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>

                  <Col md={12}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                        Preferred Travel Date
                      </Form.Label>
                      <Form.Control
                        type="date"
                        name="date"
                        min={minDate}
                        value={formData.date}
                        onChange={handleChange}
                        className="tm-input-clean"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                        Special Requests (Optional)
                      </Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="specialRequests"
                        maxLength={500}
                        placeholder="Dietary needs, room preferences, pickup notes, or celebrations..."
                        value={formData.specialRequests}
                        onChange={handleChange}
                        className="mt-1"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-grid mt-4 pt-2">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={submitting}
                    className="tm-btn-accent rounded-pill py-3"
                  >
                    {submitting ? (
                      <>
                        <Spinner size="sm" animation="border" className="me-2" />
                        Confirming reservation...
                      </>
                    ) : (
                      `Confirm Reservation · ${formatCurrency(totalPrice)} →`
                    )}
                  </Button>
                </div>

                <p className="small text-center mt-3 mb-0" style={{ color: "var(--tm-text-muted)" }}>
                  Your reservation is saved privately under your Firebase account. Final online payment amounts are verified server-side.
                </p>
              </Form>
            </Card>
          </Col>

          {/* Right Obsidian Sticky Summary Pass */}
          <Col lg={5}>
            <Card
              className="border-0 rounded-4 overflow-hidden text-white sticky-top"
              style={{ top: 96, backgroundColor: "var(--tm-pine)" }}
            >
              <div style={{ height: 220, position: "relative" }}>
                <img
                  src={trip.image}
                  alt={trip.name}
                  className="w-100 h-100 object-fit-cover"
                  onError={handleImgError}
                />
                <div
                  className="position-absolute inset-0 w-100 h-100"
                  style={{
                    top: 0,
                    left: 0,
                    background: "linear-gradient(to top, rgba(15,31,28,1) 0%, transparent 60%)",
                  }}
                />
              </div>

              <Card.Body className="p-4 pt-2">
                <p className="tm-eyebrow mb-1" style={{ color: "#5eead4" }}>
                  {trip.destination}
                </p>
                <h3 className="fs-3 fw-bold mb-1">{trip.name}</h3>
                <p className="small text-white-50 mb-3">
                  {trip.duration} · {trip.difficulty} · ★ {trip.rating}
                </p>

                <div className="my-3" style={{ borderTop: "1px dashed rgba(255,255,255,0.2)" }} />

                <div className="d-grid gap-2 small">
                  <div className="d-flex justify-content-between">
                    <span className="text-white-50">Price per person</span>
                    <span>{formatCurrency(trip.price)}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-white-50">Travellers</span>
                    <span>{formData.members}</span>
                  </div>
                  {formData.date && (
                    <div className="d-flex justify-content-between">
                      <span className="text-white-50">Travel date</span>
                      <span>{formData.date}</span>
                    </div>
                  )}
                </div>

                <div className="my-3" style={{ borderTop: "1px dashed rgba(255,255,255,0.2)" }} />

                <div className="d-flex justify-content-between align-items-baseline">
                  <span className="small text-white-50 text-uppercase" style={{ letterSpacing: "0.08em" }}>
                    Estimated Total
                  </span>
                  <span className="fs-2 fw-bold text-white">
                    {formatCurrency(totalPrice)}
                  </span>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Booking;
