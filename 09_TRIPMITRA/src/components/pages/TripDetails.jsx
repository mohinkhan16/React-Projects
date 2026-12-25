import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Tabs,
  Tab,
  Modal,
  Form,
  Alert,
} from "react-bootstrap";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { firebaseDB } from "../../fireBase/fireBase";
import { getRelatedTrips } from "../../data/Trip";
import { getAllTrips } from "../../services/tripService";
import { AuthContext } from "../../context/authContextInstance";
import { WishlistContext } from "../../context/wishlistContextInstance";
import {
  formatCurrency,
  getFirebaseErrorMessage,
  handleImgError,
} from "../../utils/format";
import TripCard from "../ui/TripCard";
import DestinationMap from "../ui/DestinationMap";
import TripReviews from "../ui/TripReviews";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useContext(AuthContext);
  const { wishlistIds, toggleWishlist } = useContext(WishlistContext);

  const [allTrips, setAllTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [savingWish, setSavingWish] = useState(false);

  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryEdits, setInquiryEdits] = useState({ message: "" });
  const [inquiryBusy, setInquiryBusy] = useState(false);
  const [inquiryFeedback, setInquiryFeedback] = useState({ type: "", text: "" });

  const inquiryData = {
    name: inquiryEdits.name ?? (profile?.displayName || user?.displayName || ""),
    email: inquiryEdits.email ?? (user?.email || ""),
    message: inquiryEdits.message,
  };

  useEffect(() => {
    let active = true;
    getAllTrips().then((data) => {
      if (active) {
        setAllTrips(data);
        setActiveImageIdx(0);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  const trip = useMemo(
    () => allTrips.find((t) => Number(t.id) === Number(id)),
    [allTrips, id]
  );

  const gallery = useMemo(() => {
    if (!trip) return [];
    const list =
      Array.isArray(trip.gallery) && trip.gallery.length > 0
        ? trip.gallery
        : [trip.image];
    return list.filter(Boolean);
  }, [trip]);

  const relatedTrips = useMemo(
    () => getRelatedTrips(trip, allTrips, 3),
    [trip, allTrips]
  );

  const isSaved = trip ? wishlistIds.has(Number(trip.id)) : false;

  const handleWishlist = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/trips/${id}` } } });
      return;
    }
    if (!trip || savingWish) return;
    setSavingWish(true);
    try {
      await toggleWishlist(trip);
    } finally {
      setSavingWish(false);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (inquiryBusy || !trip) return;
    setInquiryBusy(true);
    setInquiryFeedback({ type: "", text: "" });

    try {
      await addDoc(collection(firebaseDB, "inquiries"), {
        tripId: trip.id,
        tripName: trip.name,
        userId: user?.uid || null,
        name: inquiryData.name.trim(),
        email: inquiryData.email.trim(),
        message: inquiryData.message.trim(),
        status: "Open",
        createdAt: serverTimestamp(),
      });
      setInquiryFeedback({
        type: "success",
        text: "Your inquiry has been submitted. Our travel team will respond shortly.",
      });
      setInquiryEdits((prev) => ({ ...prev, message: "" }));
    } catch (error) {
      setInquiryFeedback({
        type: "danger",
        text: getFirebaseErrorMessage(error),
      });
    } finally {
      setInquiryBusy(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Opening destination journal..." fullHeight />;
  }

  if (!trip) {
    return (
      <Container className="py-5">
        <EmptyState
          icon="🧭"
          title="Trip Not Found"
          message="This travel package may have been removed or the link is invalid."
          actionLabel="Explore Trips"
          onAction={() => navigate("/trips")}
        />
      </Container>
    );
  }

  const price = formatCurrency(trip.price);
  const heroImage = gallery[activeImageIdx] || trip.image;

  const facts = [
    { label: "Duration", value: trip.duration },
    { label: "Pace", value: trip.difficulty },
    { label: "Rating", value: `★ ${trip.rating}` },
    { label: "Best Season", value: trip.bestTimeToVisit },
  ];

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      {/* Editorial Header */}
      <Container className="pt-4 pb-3">
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-link text-decoration-none p-0 small fw-semibold"
            style={{ color: "var(--tm-text-muted)" }}
            onClick={() => navigate("/trips")}
          >
            ← All destinations
          </button>

          <button
            type="button"
            className={`btn btn-sm rounded-pill px-3 ${isSaved ? "tm-btn-accent" : "btn-outline-dark"}`}
            onClick={handleWishlist}
            disabled={savingWish}
          >
            {isSaved ? "♥ Saved" : "♡ Save to wishlist"}
          </button>
        </div>

        <p className="tm-eyebrow mb-2">
          {trip.category} · {trip.destination}
        </p>
        <h1
          className="tm-serif display-4 fw-medium mb-4"
          style={{ color: "var(--tm-ink)", lineHeight: 1.06 }}
        >
          {trip.name}
        </h1>

        {/* Mosaic Photo Gallery */}
        <Row className="g-2 g-md-3 mb-4">
          <Col lg={gallery.length > 1 ? 8 : 12}>
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="rounded-4 overflow-hidden position-relative p-0 border-0 w-100 d-block"
              style={{ height: "460px", backgroundColor: "var(--tm-stone)", cursor: "zoom-in" }}
              aria-label="Enlarge destination photo"
            >
              <img
                src={heroImage}
                alt={trip.name}
                className="w-100 h-100 object-fit-cover"
                onError={handleImgError}
              />
              <span className="tm-trip-card-pill position-absolute bottom-0 end-0 m-3">
                {activeImageIdx + 1} / {gallery.length} · Expand ↗
              </span>
            </button>
          </Col>
          {gallery.length > 1 && (
            <Col lg={4}>
              <Row className="g-2 g-md-3 h-100">
                {gallery.slice(0, 3).map((imgUrl, idx) => (
                  <Col xs={4} lg={12} key={`${imgUrl}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className="p-0 border-0 rounded-4 overflow-hidden w-100 d-block"
                      style={{
                        height: "142px",
                        outline:
                          idx === activeImageIdx
                            ? "2.5px solid var(--tm-accent)"
                            : "1px solid transparent",
                        outlineOffset: "2px",
                        opacity: idx === activeImageIdx ? 1 : 0.78,
                      }}
                      aria-label={`View photo ${idx + 1}`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${trip.name} ${idx + 1}`}
                        className="w-100 h-100 object-fit-cover"
                        onError={handleImgError}
                      />
                    </button>
                  </Col>
                ))}
              </Row>
            </Col>
          )}
        </Row>

        {/* Horizontal Key Facts Strip */}
        <Row className="g-3 py-4 tm-hairline-top tm-hairline-bottom">
          {facts.map((fact, idx) => (
            <Col xs={6} md={3} key={fact.label} className={idx > 0 ? "border-start tm-hairline" : ""}>
              <div className="ps-md-3">
                <div className="text-uppercase fw-semibold" style={{ fontSize: "0.7rem", letterSpacing: "0.12em", color: "var(--tm-text-muted)" }}>
                  {fact.label}
                </div>
                <div className="fw-semibold fs-6 mt-1" style={{ color: "var(--tm-ink)" }}>
                  {fact.value}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Main Content + Booking Sidebar */}
      <Container className="py-5 pb-5 mb-5 mb-lg-0">
        <Row className="g-5">
          <Col lg={8}>
            <Tabs defaultActiveKey="overview" variant="underline" className="mb-4">
              <Tab eventKey="overview" title="Overview">
                <p className="fs-5 mb-4" style={{ color: "var(--tm-text)", lineHeight: 1.7 }}>
                  {trip.overview}
                </p>
                <p className="tm-eyebrow mb-3">Journey Highlights</p>
                <Row xs={1} sm={2} className="g-3">
                  {(trip.highlights || []).map((item, idx) => (
                    <Col key={item}>
                      <div className="d-flex align-items-center gap-3 py-2 tm-hairline-bottom">
                        <span className="tm-serif fs-5" style={{ color: "var(--tm-accent)" }}>
                          0{idx + 1}
                        </span>
                        <span className="fw-medium" style={{ color: "var(--tm-ink)" }}>
                          {item}
                        </span>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Tab>

              <Tab eventKey="itinerary" title="Itinerary">
                <div className="tm-timeline pt-2">
                  {(trip.itinerary || []).map((step) => (
                    <div key={step.day} className="tm-timeline-item">
                      <span className="tm-timeline-dot" />
                      <div className="text-uppercase fw-bold mb-1" style={{ fontSize: "0.7rem", letterSpacing: "0.12em", color: "var(--tm-accent)" }}>
                        Day {String(step.day).padStart(2, "0")}
                      </div>
                      <h5 className="tm-serif fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
                        {step.title}
                      </h5>
                      <p className="small mb-0" style={{ color: "var(--tm-text-muted)", lineHeight: 1.65 }}>
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </Tab>

              <Tab eventKey="included" title="Inclusions">
                <Row className="g-4">
                  <Col md={6}>
                    <div className="p-4 rounded-4 h-100" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
                      <p className="tm-eyebrow mb-3">Included</p>
                      <ul className="list-unstyled d-grid gap-2 mb-0 small">
                        {(trip.inclusions || []).map((item) => (
                          <li key={item} className="d-flex gap-2">
                            <span style={{ color: "var(--tm-success)" }}>✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="p-4 rounded-4 h-100 border tm-hairline bg-white">
                      <p className="tm-eyebrow mb-3">Not Included</p>
                      <ul className="list-unstyled d-grid gap-2 mb-0 small">
                        {(trip.exclusions || []).map((item) => (
                          <li key={item} className="d-flex gap-2 text-secondary">
                            <span style={{ color: "var(--tm-danger)" }}>✕</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Col>
                </Row>
              </Tab>

              <Tab eventKey="map" title="Location">
                <DestinationMap trip={trip} />
              </Tab>

              <Tab eventKey="reviews" title="Reviews">
                <TripReviews trip={trip} />
              </Tab>
            </Tabs>
          </Col>

          {/* Premium Obsidian Booking Ticket */}
          <Col lg={4}>
            <Card
              className="border-0 rounded-4 text-white p-4 sticky-top"
              style={{ top: 96, backgroundColor: "var(--tm-pine)" }}
            >
              <p className="tm-eyebrow mb-1" style={{ color: "#5eead4" }}>
                Reserve This Journey
              </p>
              <div className="d-flex align-items-baseline gap-2 mb-1">
                <span className="tm-serif display-6 fw-medium">{price}</span>
                <span className="small text-white-50">/ person</span>
              </div>
              <div className="small text-white-50 mb-3">{trip.duration}</div>

              <div className="my-3" style={{ borderTop: "1px dashed rgba(250,248,245,0.22)" }} />

              <ul className="list-unstyled small d-grid gap-2 mb-4" style={{ color: "rgba(250,248,245,0.75)" }}>
                <li>✓ Instant reservation request</li>
                <li>✓ Transparent INR pricing</li>
                <li>✓ Eligible free cancellation</li>
              </ul>

              <div className="d-grid gap-2">
                <Button
                  size="lg"
                  className="tm-btn-accent rounded-pill py-2"
                  onClick={() => navigate(`/booking/${trip.id}`)}
                >
                  Book Now →
                </Button>
                <Button
                  className="tm-btn-ghost rounded-pill py-2"
                  onClick={() => {
                    setInquiryFeedback({ type: "", text: "" });
                    setShowInquiry(true);
                  }}
                >
                  Send Inquiry
                </Button>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Related Destinations */}
        {relatedTrips.length > 0 && (
          <section className="mt-5 pt-5 tm-hairline-top">
            <p className="tm-eyebrow mb-2">Continue Exploring</p>
            <h3 className="tm-serif fs-2 fw-medium mb-4" style={{ color: "var(--tm-ink)" }}>
              Similar journeys you may love
            </h3>
            <Row xs={1} md={3} className="g-4 g-lg-5">
              {relatedTrips.map((rel) => (
                <Col key={rel.id}>
                  <TripCard trip={rel} />
                </Col>
              ))}
            </Row>
          </section>
        )}
      </Container>

      {/* Gallery Lightbox Modal */}
      <Modal
        show={lightboxOpen}
        onHide={() => setLightboxOpen(false)}
        size="xl"
        centered
        contentClassName="bg-dark text-white border-0 rounded-4 overflow-hidden"
      >
        <div className="position-relative text-center p-2 p-md-3">
          <Button
            variant="dark"
            size="sm"
            className="rounded-circle position-absolute top-0 end-0 m-3"
            style={{ width: 36, height: 36, zIndex: 5 }}
            onClick={() => setLightboxOpen(false)}
          >
            ✕
          </Button>
          <img
            src={heroImage}
            alt={trip.name}
            className="img-fluid rounded-3"
            style={{ maxHeight: "78vh", objectFit: "contain" }}
            onError={handleImgError}
          />
          {gallery.length > 1 && (
            <div className="d-flex justify-content-between align-items-center mt-3 px-2">
              <Button variant="outline-light" size="sm" className="rounded-pill px-3" onClick={() => setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length)}>
                ← Prev
              </Button>
              <span className="small text-white-50">{activeImageIdx + 1} / {gallery.length}</span>
              <Button variant="outline-light" size="sm" className="rounded-pill px-3" onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}>
                Next →
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* Mobile Sticky Booking Bar */}
      <div className="tm-mobile-book-bar">
        <div className="d-flex justify-content-between align-items-center gap-3">
          <div>
            <span className="d-block small" style={{ color: "var(--tm-text-muted)", fontSize: "0.7rem" }}>
              Starting from
            </span>
            <strong className="tm-serif fs-5" style={{ color: "var(--tm-ink)" }}>
              {price}
            </strong>
          </div>
          <Button className="tm-btn-accent rounded-pill px-4 py-2" onClick={() => navigate(`/booking/${trip.id}`)}>
            Book Now →
          </Button>
        </div>
      </div>

      {/* Inquiry Modal */}
      <Modal show={showInquiry} onHide={() => !inquiryBusy && setShowInquiry(false)} centered>
        <Modal.Header closeButton={!inquiryBusy} className="border-0 pb-0">
          <Modal.Title className="tm-serif fs-4 fw-medium" style={{ color: "var(--tm-ink)" }}>
            Ask about {trip.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          {inquiryFeedback.text && (
            <Alert variant={inquiryFeedback.type}>{inquiryFeedback.text}</Alert>
          )}
          <Form onSubmit={handleInquirySubmit}>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Full Name</Form.Label>
              <Form.Control
                required
                value={inquiryData.name}
                onChange={(e) =>
                  setInquiryEdits((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Your name"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email</Form.Label>
              <Form.Control
                type="email"
                required
                value={inquiryData.email}
                onChange={(e) =>
                  setInquiryEdits((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="you@example.com"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Message</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                required
                minLength={10}
                value={inquiryData.message}
                onChange={(e) =>
                  setInquiryEdits((prev) => ({ ...prev, message: e.target.value }))
                }
                placeholder="Custom dates, group discounts, flights, or inclusions..."
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" className="rounded-pill px-3" onClick={() => setShowInquiry(false)} disabled={inquiryBusy}>
                Close
              </Button>
              <Button type="submit" className="tm-btn-primary rounded-pill px-4" disabled={inquiryBusy}>
                {inquiryBusy ? "Sending..." : "Submit Inquiry"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default TripDetails;
