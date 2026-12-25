import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer
      className="text-white pt-5 pb-4 mt-auto overflow-hidden"
      style={{ backgroundColor: "var(--tm-pine)" }}
    >
      <Container>
        <Row className="g-5 pb-5 border-bottom border-light border-opacity-10">
          <Col lg={4} md={6}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="tm-brand-icon" aria-hidden="true">✈</span>
              <span className="fs-3 fw-bold text-white" style={{ fontFamily: "var(--tm-font-heading)", letterSpacing: "-0.03em" }}>
                Trip<span style={{ color: "#2dd4bf" }}>Mitra</span>
              </span>
            </div>
            <p className="text-white-50 small mb-4" style={{ maxWidth: 320, lineHeight: 1.7 }}>
              Editorial itineraries and seamless bookings across India’s iconic landscapes
              and remarkable global destinations.
            </p>
            <div className="small text-white-50 d-grid gap-1">
              <span>support@tripmitra.travel</span>
              <span>+91 98765 43210 · Ahmedabad, India</span>
            </div>
          </Col>

          <Col lg={2} md={6} xs={6}>
            <p className="tm-eyebrow mb-3">Discover</p>
            <ul className="list-unstyled d-grid gap-2 small mb-0">
              <li><Link to="/" className="tm-footer-link">Home</Link></li>
              <li><Link to="/trips" className="tm-footer-link">All Destinations</Link></li>
              <li><Link to="/trips?category=Domestic" className="tm-footer-link">India Escapes</Link></li>
              <li><Link to="/trips?category=International" className="tm-footer-link">International</Link></li>
            </ul>
          </Col>

          <Col lg={3} md={6} xs={6}>
            <p className="tm-eyebrow mb-3">Traveller</p>
            <ul className="list-unstyled d-grid gap-2 small mb-0">
              <li><Link to="/my-bookings" className="tm-footer-link">My Bookings</Link></li>
              <li><Link to="/wishlist" className="tm-footer-link">Saved Wishlist</Link></li>
              <li><Link to="/profile" className="tm-footer-link">Profile &amp; Alerts</Link></li>
              <li><Link to="/memories" className="tm-footer-link">Explore Memories</Link></li>
              <li><Link to="/my-memories" className="tm-footer-link">My Travel Posts</Link></li>
            </ul>
          </Col>

          <Col lg={3} md={6}>
            <p className="tm-eyebrow mb-3">Signature Journeys</p>
            <ul className="list-unstyled d-grid gap-2 small mb-0">
              <li><Link to="/trips/2" className="tm-footer-link">Magical Kashmir Valley</Link></li>
              <li><Link to="/trips/11" className="tm-footer-link">Ladakh Road Expedition</Link></li>
              <li><Link to="/trips/10" className="tm-footer-link">Bali Island Adventure</Link></li>
              <li><Link to="/trips/13" className="tm-footer-link">Swiss Mountain Wonderland</Link></li>
            </ul>
          </Col>
        </Row>

        <div className="tm-footer-wordmark text-center py-3">TripMitra</div>

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-2 small text-white-50 gap-2">
          <span>© {year} TripMitra. Crafted for thoughtful travellers.</span>
          <span>React · Bootstrap · Firebase</span>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
