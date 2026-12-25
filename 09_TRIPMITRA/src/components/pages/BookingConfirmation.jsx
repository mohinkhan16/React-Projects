import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { Container, Card, Row, Col, Button, Alert, Badge } from "react-bootstrap";
import { firebaseDB } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/authContextInstance";
import { isBackendConfigured, postApi } from "../../services/apiClient";
import { formatCurrency, formatDate, getFirebaseErrorMessage } from "../../utils/format";
import StatusBadge from "../ui/StatusBadge";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payState, setPayState] = useState({ busy: false, type: "", text: "" });

  useEffect(() => {
    let active = true;
    const loadBooking = async () => {
      try {
        const snap = await getDoc(doc(firebaseDB, "bookings", bookingId));
        if (!active) return;
        if (!snap.exists()) {
          setError("Booking reference not found.");
        } else {
          const data = { id: snap.id, ...snap.data() };
          if (user && data.userId !== user.uid) {
            setError("You do not have permission to view this booking.");
          } else {
            setBooking(data);
          }
        }
      } catch (err) {
        if (active) setError(getFirebaseErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadBooking();
    return () => {
      active = false;
    };
  }, [bookingId, user]);

  const handleOnlinePayment = async () => {
    if (!booking || payState.busy) return;
    setPayState({ busy: true, type: "", text: "" });

    try {
      const token = await user?.getIdToken();
      const orderRes = await postApi(
        "/api/payments/create-order",
        { bookingId: booking.id },
        token
      );

      if (!orderRes.configured) {
        setPayState({
          busy: false,
          type: "info",
          text: "Online Razorpay payment requires your trusted backend server (VITE_API_BASE_URL + Razorpay keys). No payment was charged or simulated.",
        });
        return;
      }

      if (!orderRes.ok) {
        setPayState({
          busy: false,
          type: "danger",
          text: orderRes.error || "Unable to initiate secure payment order.",
        });
        return;
      }

      if (!window.Razorpay) {
        setPayState({
          busy: false,
          type: "warning",
          text: "Razorpay Checkout script is not loaded yet. Add https://checkout.razorpay.com/v1/checkout.js to index.html after configuring backend keys.",
        });
        return;
      }

      const options = {
        key: orderRes.data.keyId,
        amount: orderRes.data.amount,
        currency: orderRes.data.currency || "INR",
        name: "TripMitra",
        description: booking.tripName,
        order_id: orderRes.data.orderId,
        prefill: {
          name: booking.name,
          email: booking.email,
          contact: booking.phone,
        },
        handler: async (response) => {
          const verifyRes = await postApi(
            "/api/payments/verify",
            {
              bookingId: booking.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
            token
          );

          if (verifyRes.ok) {
            setBooking((prev) => ({
              ...prev,
              status: "Confirmed",
              paymentStatus: "paid",
              paymentId: response.razorpay_payment_id,
            }));
            setPayState({
              busy: false,
              type: "success",
              text: "Payment verified securely and booking confirmed!",
            });
          } else {
            setPayState({
              busy: false,
              type: "danger",
              text: verifyRes.error || "Payment verification failed.",
            });
          }
        },
        modal: {
          ondismiss: () =>
            setPayState({
              busy: false,
              type: "warning",
              text: "Payment checkout was closed before completion.",
            }),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setPayState({
        busy: false,
        type: "danger",
        text: err?.message || "Payment initiation failed.",
      });
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading boarding pass..." fullHeight />;
  }

  if (error || !booking) {
    return (
      <Container className="py-5">
        <EmptyState
          icon="📄"
          title="Booking Unavailable"
          message={error || "We could not load this booking."}
          actionLabel="Go to My Bookings"
          onAction={() => navigate("/my-bookings")}
        />
      </Container>
    );
  }

  const isPaid = booking.paymentStatus === "paid";

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }} className="py-5">
      <Container style={{ maxWidth: 780 }}>
        <p className="tm-eyebrow text-center mb-2">Reservation Pass · Step 03 of 03</p>
        <h1 className="tm-serif display-5 fw-medium text-center mb-4" style={{ color: "var(--tm-ink)" }}>
          Your journey is logged
        </h1>

        {/* Boarding Pass Receipt */}
        <Card className="border tm-hairline rounded-4 overflow-hidden bg-white">
          <div className="p-4 p-md-5 text-white" style={{ backgroundColor: "var(--tm-pine)" }}>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
              <div>
                <p className="tm-eyebrow mb-1" style={{ color: "#5eead4" }}>
                  TripMitra Boarding Pass
                </p>
                <h2 className="tm-serif fs-2 fw-medium mb-1">{booking.tripName}</h2>
                <span className="small text-white-50">{booking.destination}</span>
              </div>
              <StatusBadge status={booking.status} />
            </div>
          </div>

          <Card.Body className="p-4 p-md-5">
            <Row className="g-4 small">
              <Col sm={6}>
                <span className="d-block text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Booking Reference
                </span>
                <strong className="font-monospace">{booking.id}</strong>
              </Col>
              <Col sm={6}>
                <span className="d-block text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Traveller
                </span>
                <strong>{booking.name}</strong>
              </Col>
              <Col sm={4}>
                <span className="d-block text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Travel Date
                </span>
                <strong>{formatDate(booking.date)}</strong>
              </Col>
              <Col sm={4}>
                <span className="d-block text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Travellers
                </span>
                <strong>{booking.members}</strong>
              </Col>
              <Col sm={4}>
                <span className="d-block text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Payment
                </span>
                <Badge bg={isPaid ? "success" : "secondary"} pill className="px-3 py-1">
                  {isPaid ? "Paid (Verified)" : "Unpaid"}
                </Badge>
              </Col>
              {booking.specialRequests && (
                <Col xs={12}>
                  <span className="d-block text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                    Special Requests
                  </span>
                  <span>{booking.specialRequests}</span>
                </Col>
              )}
            </Row>

            <div className="tm-perforation my-4" />

            <div className="d-flex justify-content-between align-items-baseline mb-4">
              <span className="text-uppercase small fw-semibold" style={{ letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                Total Fare
              </span>
              <span className="tm-serif display-6 fw-medium" style={{ color: "var(--tm-ink)" }}>
                {formatCurrency(booking.totalPrice)}
              </span>
            </div>

            {payState.text && (
              <Alert variant={payState.type} className="small rounded-3">
                {payState.text}
              </Alert>
            )}

            {!isPaid && (
              <div className="p-3 p-md-4 rounded-4 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
                <div>
                  <h6 className="fw-semibold mb-1" style={{ color: "var(--tm-ink)" }}>
                    Online Payment (Razorpay)
                  </h6>
                  <small style={{ color: "var(--tm-text-muted)" }}>
                    {isBackendConfigured
                      ? "Verified server-side via HMAC-SHA256 signature."
                      : "Connect your backend (VITE_API_BASE_URL) to enable live Razorpay checkout."}
                  </small>
                </div>
                <Button
                  className="tm-btn-accent rounded-pill px-4 text-nowrap"
                  onClick={handleOnlinePayment}
                  disabled={payState.busy}
                >
                  {payState.busy ? "Preparing..." : `Pay ${formatCurrency(booking.totalPrice)}`}
                </Button>
              </div>
            )}

            <div className="d-flex flex-wrap justify-content-center gap-3">
              <Button className="tm-btn-primary rounded-pill px-4" onClick={() => navigate("/my-bookings")}>
                Go to My Journeys
              </Button>
              <Button variant="outline-dark" className="rounded-pill px-4" onClick={() => navigate("/trips")}>
                Explore more destinations
              </Button>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default BookingConfirmation;
