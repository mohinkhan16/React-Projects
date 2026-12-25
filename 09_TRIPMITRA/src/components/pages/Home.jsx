import { useMemo, useState } from "react";
import { Container, Row, Col, Button, Form, Alert } from "react-bootstrap";
import Carousel from "react-bootstrap/Carousel";
import { useNavigate } from "react-router-dom";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseDB } from "../../fireBase/fireBase";
import { trips } from "../../data/Trip";
import { SAMPLE_MEMORIES } from "../../utils/seedMemories";
import TripCard from "../ui/TripCard";
import SectionHeading from "../ui/SectionHeading";
import Reveal from "../ui/Reveal";
import { formatCurrency, handleImgError } from "../../utils/format";

// Existing 3 hero videos and mountain image preserved verbatim
const SLIDES = [
  {
    type: "video",
    src: "https://www.pexels.com/download/video/33804118/",
    tag: "EXPLORE THE WORLD",
    title: "Your Journey Begins Here",
    desc: "Discover beautiful destinations and unforgettable experiences.",
    cta: "Explore Trips →",
  },
  {
    type: "image",
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90",
    alt: "Mountain landscape",
    tag: "MOUNTAIN ADVENTURES",
    title: "Find Your Mountain Escape",
    desc: "Breathe fresh air and discover breathtaking mountain views.",
    cta: "Explore Destinations →",
  },
  {
    type: "video",
    src: "https://www.pexels.com/download/video/5566133/",
    tag: "TRAVEL MORE",
    title: "Adventure Is Calling",
    desc: "Take the scenic route and make every moment unforgettable.",
    cta: "Start Exploring →",
  },
  {
    type: "video",
    src: "https://www.pexels.com/download/video/9432066/",
    tag: "MAKE MEMORIES",
    title: "Escape Into Nature",
    desc: "Explore hidden valleys and peaceful destinations.",
    cta: "Discover More →",
  },
];

const MARQUEE_PLACES = [
  "Kashmir",
  "Bali",
  "Ladakh",
  "Paris",
  "Jaipur",
  "Kerala",
  "Switzerland",
  "Dubai",
  "Maldives",
  "Manali",
];

const TRENDING_CHIPS = ["Ladakh", "Bali", "Kashmir", "Goa", "Switzerland", "Dubai"];

const EXPERIENCE_PILLARS = [
  {
    num: "01",
    title: "Thoughtfully Paced Itineraries",
    desc: "Day-by-day plans designed around unhurried mornings, iconic landmarks, and authentic local stays.",
  },
  {
    num: "02",
    title: "Honest INR Pricing",
    desc: "Clear per-person fares with instant calculation and transparent inclusion lists before you commit.",
  },
  {
    num: "03",
    title: "Private, Protected Accounts",
    desc: "Firebase Authentication keeps your bookings, saved wishlist, and notifications strictly yours.",
  },
  {
    num: "04",
    title: "Flexible Booking Management",
    desc: "Track live statuses, open detailed receipts, and cancel eligible trips effortlessly online.",
  },
];

const TESTIMONIALS = [
  {
    name: "Aarav Mehta",
    trip: "Magical Kashmir Valley",
    location: "Ahmedabad",
    quote:
      "The pacing felt genuinely considered — drifting on Dal Lake at dawn, waking up in Gulmarg, and never feeling rushed through a checklist.",
  },
  {
    name: "Priya Sharma",
    trip: "Bali Island Adventure",
    location: "Mumbai",
    quote:
      "Everything from browsing rice terrace stays to confirming our reservation took minutes. Transparent pricing made planning effortless.",
  },
  {
    name: "Rohan Deshmukh",
    trip: "Ladakh Road Expedition",
    location: "Pune",
    quote:
      "High-altitude passes, monasteries, and Pangong Lake — an unforgettable expedition with seamless booking tracking throughout.",
  },
];

function CarouselComponent() {
  const navigate = useNavigate();
  const [activeSlide, setActiveSlide] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Real Firestore Newsletter State
  const [newsEmail, setNewsEmail] = useState("");
  const [newsBusy, setNewsBusy] = useState(false);
  const [newsFeedback, setNewsFeedback] = useState({ type: "", text: "" });

  const stats = useMemo(() => {
    const domesticCount = trips.filter((t) => t.category === "Domestic").length;
    const internationalCount = trips.filter((t) => t.category === "International").length;
    const avgRating = (
      trips.reduce((sum, t) => sum + Number(t.rating || 0), 0) / trips.length
    ).toFixed(1);
    return { total: trips.length, domesticCount, internationalCount, avgRating };
  }, []);

  const [heroTile, wideTile, sqTileA, sqTileB] = useMemo(
    () => [trips[1], trips[12], trips[0], trips[5]].filter(Boolean),
    []
  );

  const popularPackages = useMemo(
    () => [...trips].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 6),
    []
  );

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    if (categoryFilter !== "All") params.set("category", categoryFilter);
    const qs = params.toString();
    navigate(qs ? `/trips?${qs}` : "/trips");
  };

  const handleNewsletter = async (e) => {
    e.preventDefault();
    const cleaned = newsEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setNewsFeedback({ type: "danger", text: "Please enter a valid email address." });
      return;
    }

    setNewsBusy(true);
    setNewsFeedback({ type: "", text: "" });
    try {
      await setDoc(doc(firebaseDB, "newsletter", cleaned), {
        email: cleaned,
        source: "homepage",
        subscribedAt: serverTimestamp(),
      });
      setNewsEmail("");
      setNewsFeedback({
        type: "success",
        text: "You're subscribed! We'll share seasonal routes and curated escapes.",
      });
    } catch {
      setNewsFeedback({
        type: "danger",
        text: "Could not save subscription right now. Please try again shortly.",
      });
    } finally {
      setNewsBusy(false);
    }
  };

  return (
    <>
      {/* Full-Bleed Editorial Hero (all 3 videos preserved verbatim) */}
      <div className="tm-hero-wrap">
        <Carousel
          fade
          interval={6000}
          pause={false}
          indicators={false}
          activeIndex={activeSlide}
          onSelect={(idx) => setActiveSlide(idx)}
        >
          {SLIDES.map((slide, idx) => (
            <Carousel.Item key={idx} className="position-relative">
              {slide.type === "video" ? (
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="d-block w-100 tm-hero-media"
                  src={slide.src}
                />
              ) : (
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="d-block w-100 tm-hero-media tm-ken-burns"
                />
              )}

              <div className="tm-hero-scrim" />

              <Carousel.Caption className="tm-hero-caption">
                <Container>
                  <p className="tm-eyebrow mb-3" style={{ color: "#5eead4" }}>
                    {slide.tag}
                  </p>
                  <h1 className="tm-hero-title text-white mb-3">{slide.title}</h1>
                  <p
                    className="fs-5 mb-4"
                    style={{ maxWidth: 520, color: "rgba(250,248,245,0.82)" }}
                  >
                    {slide.desc}
                  </p>
                  <div className="d-flex flex-wrap gap-3">
                    <Button
                      size="lg"
                      className="tm-btn-accent rounded-pill px-4 py-2"
                      onClick={() => navigate("/trips")}
                    >
                      {slide.cta}
                    </Button>
                    <Button
                      size="lg"
                      className="tm-btn-ghost rounded-pill px-4 py-2"
                      onClick={() => navigate("/memories")}
                    >
                      📸 Travel Memories
                    </Button>
                  </div>
                </Container>
              </Carousel.Caption>
            </Carousel.Item>
          ))}
        </Carousel>

        {/* Slide Counter */}
        <div className="tm-hero-counter" aria-live="polite">
          <strong className="text-white">{String(activeSlide + 1).padStart(2, "0")}</strong>
          <span style={{ width: 28, height: 1, backgroundColor: "rgba(255,255,255,0.4)" }} />
          <span style={{ opacity: 0.65 }}>{String(SLIDES.length).padStart(2, "0")}</span>
        </div>

        {/* Auto-advance Progress Line */}
        <div className="tm-hero-progress">
          <div key={activeSlide} className="tm-hero-progress-fill" />
        </div>
      </div>

      {/* Floating Minimalist Search Dock */}
      <Container>
        <div className="tm-search-dock p-3 p-md-4">
          <Form onSubmit={handleSearch}>
            <Row className="g-3 align-items-center">
              <Col lg={5} md={6}>
                <label className="d-block text-uppercase fw-semibold mb-1" style={{ fontSize: "0.68rem", letterSpacing: "0.12em", color: "var(--tm-text-muted)" }}>
                  Destination
                </label>
                <Form.Control
                  type="search"
                  placeholder="Where are you dreaming of going?"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="tm-input-clean fw-medium"
                />
              </Col>
              <Col lg={3} md={6}>
                <label className="d-block text-uppercase fw-semibold mb-1" style={{ fontSize: "0.68rem", letterSpacing: "0.12em", color: "var(--tm-text-muted)" }}>
                  Region
                </label>
                <Form.Select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="tm-input-clean fw-medium"
                >
                  <option value="All">All Destinations</option>
                  <option value="Domestic">India (Domestic)</option>
                  <option value="International">International</option>
                </Form.Select>
              </Col>
              <Col lg={2} md={6} className="d-none d-lg-block border-start ps-4">
                <span className="d-block text-uppercase fw-semibold" style={{ fontSize: "0.68rem", letterSpacing: "0.12em", color: "var(--tm-text-muted)" }}>
                  Curated Catalog
                </span>
                <span className="fw-semibold small" style={{ color: "var(--tm-ink)" }}>
                  {stats.total} trips · {stats.avgRating} ★ avg
                </span>
              </Col>
              <Col lg={2} md={12} className="d-grid">
                <Button type="submit" className="tm-btn-primary rounded-pill py-2 px-4">
                  Search
                </Button>
              </Col>
            </Row>

            <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-2 tm-hairline-top">
              <span className="small me-1" style={{ color: "var(--tm-text-muted)", fontSize: "0.74rem" }}>
                Trending:
              </span>
              {TRENDING_CHIPS.map((place) => (
                <button
                  key={place}
                  type="button"
                  className="tm-chip"
                  onClick={() => navigate(`/trips?q=${encodeURIComponent(place)}`)}
                >
                  {place}
                </button>
              ))}
            </div>
          </Form>
        </div>
      </Container>

      {/* Bright Modern Stat Cards */}
      <Container className="py-5 my-2">
        <Reveal>
          <Row className="g-3">
            {[
              { icon: "🗺️", value: stats.total, label: "Curated Packages", bg: "#f0fdfa" },
              { icon: "🇮🇳", value: stats.domesticCount, label: "India Escapes", bg: "#f1f5f9" },
              { icon: "✈️", value: stats.internationalCount, label: "Global Tours", bg: "#f0fdfa" },
              { icon: "⭐", value: `${stats.avgRating}`, label: "Average Rating", bg: "#fefce8" },
            ].map((stat) => (
              <Col xs={6} md={3} key={stat.label}>
                <div className="bg-white border tm-hairline rounded-4 p-3 p-md-4 h-100 d-flex align-items-center gap-3 shadow-sm tm-card-hover">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center fs-4 flex-shrink-0"
                    style={{ width: 52, height: 52, backgroundColor: stat.bg }}
                  >
                    {stat.icon}
                  </div>
                  <div>
                    <div className="fw-bold fs-3 lh-1 mb-1" style={{ color: "var(--tm-ink)", fontFamily: "var(--tm-font-heading)" }}>
                      {stat.value}
                    </div>
                    <div className="small" style={{ color: "var(--tm-text-muted)" }}>
                      {stat.label}
                    </div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Reveal>
      </Container>

      {/* Infinite Editorial Destination Marquee */}
      <div className="tm-marquee mb-5" aria-hidden="true">
        <div className="tm-marquee-track">
          {[...MARQUEE_PLACES, ...MARQUEE_PLACES].map((place, idx) => (
            <span key={`${place}-${idx}`} className="tm-marquee-item">
              {place}
              <span className="tm-marquee-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* Featured Destinations — Asymmetric Bento Grid */}
      <section className="pb-5 mb-4">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Curated Highlights"
              title="Places worth travelling for"
              subtitle="Handpicked regions across mountains, royal heritage cities, and alpine lakes."
              action={
                <Button variant="outline-dark" className="rounded-pill px-4" onClick={() => navigate("/trips")}>
                  All destinations →
                </Button>
              }
            />
          </Reveal>

          <Reveal delay={100}>
            <div className="tm-bento-grid">
              {heroTile && (
                <div className="tm-bento-tile tm-bento-tall" onClick={() => navigate(`/trips/${heroTile.id}`)}>
                  <img src={heroTile.image} alt={heroTile.name} loading="lazy" onError={handleImgError} />
                  <div className="tm-bento-scrim" />
                  <span className="tm-bento-index">01</span>
                  <span className="tm-bento-arrow">↗</span>
                  <div className="position-absolute bottom-0 start-0 end-0 p-4 p-md-5 text-white">
                    <span className="tm-eyebrow d-block mb-2" style={{ color: "#5eead4" }}>
                      {heroTile.category} · {heroTile.duration}
                    </span>
                    <h3 className="tm-serif display-6 fw-medium mb-2">{heroTile.name}</h3>
                    <div className="d-flex justify-content-between align-items-center small text-white-50">
                      <span>{heroTile.destination}</span>
                      <span className="text-white fw-semibold">From {formatCurrency(heroTile.price)} →</span>
                    </div>
                  </div>
                </div>
              )}

              {wideTile && (
                <div className="tm-bento-tile tm-bento-wide" onClick={() => navigate(`/trips/${wideTile.id}`)}>
                  <img src={wideTile.image} alt={wideTile.name} loading="lazy" onError={handleImgError} />
                  <div className="tm-bento-scrim" />
                  <span className="tm-bento-index">02</span>
                  <span className="tm-bento-arrow">↗</span>
                  <div className="position-absolute bottom-0 start-0 end-0 p-4 text-white">
                    <span className="tm-eyebrow d-block mb-1" style={{ color: "#5eead4" }}>
                      {wideTile.category} · {wideTile.duration}
                    </span>
                    <h4 className="tm-serif fs-3 fw-medium mb-1">{wideTile.name}</h4>
                    <small className="text-white-50">{wideTile.destination} · From {formatCurrency(wideTile.price)}</small>
                  </div>
                </div>
              )}

              {[sqTileA, sqTileB].filter(Boolean).map((tile, i) => (
                <div key={tile.id} className="tm-bento-tile tm-bento-sq" onClick={() => navigate(`/trips/${tile.id}`)}>
                  <img src={tile.image} alt={tile.name} loading="lazy" onError={handleImgError} />
                  <div className="tm-bento-scrim" />
                  <span className="tm-bento-index">0{i + 3}</span>
                  <span className="tm-bento-arrow">↗</span>
                  <div className="position-absolute bottom-0 start-0 end-0 p-4 text-white">
                    <span className="tm-eyebrow d-block mb-1" style={{ color: "#5eead4" }}>
                      {tile.category}
                    </span>
                    <h5 className="tm-serif fs-5 fw-medium mb-1">{tile.name}</h5>
                    <small className="text-white-50">From {formatCurrency(tile.price)}</small>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Popular Packages — Borderless Gallery Grid */}
      <section className="py-5" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
        <Container className="py-3">
          <Reveal>
            <SectionHeading
              eyebrow="Top Rated"
              title="Signature travel packages"
              subtitle="Explore our highest-rated journeys with transparent inclusions and flexible booking."
              action={
                <Button className="tm-btn-primary rounded-pill px-4" onClick={() => navigate("/trips")}>
                  Browse all {stats.total} →
                </Button>
              }
            />
          </Reveal>

          <Row xs={1} md={2} lg={3} className="g-4 g-lg-5">
            {popularPackages.map((trip, i) => (
              <Col key={trip.id}>
                <Reveal delay={(i % 3) * 70}>
                  <TripCard trip={trip} />
                </Reveal>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Modern Startup Feature Grid */}
      <section className="py-5 bg-white border-top border-bottom tm-hairline">
        <Container className="py-4">
          <Reveal>
            <SectionHeading
              eyebrow="Why TripMitra"
              title="Built for effortless, modern travel"
              subtitle="Discover, plan, book, and share your travel stories — all in one crisp platform."
              align="center"
            />
          </Reveal>

          <Row xs={1} sm={2} lg={4} className="g-4">
            {EXPERIENCE_PILLARS.map((item, idx) => (
              <Col key={item.num}>
                <Reveal delay={idx * 65}>
                  <div className="h-100 rounded-4 p-4 border tm-hairline tm-card-hover" style={{ backgroundColor: "var(--tm-canvas)" }}>
                    <div
                      className="rounded-3 d-inline-flex align-items-center justify-content-center fw-bold mb-3"
                      style={{
                        width: 44,
                        height: 44,
                        backgroundColor: idx % 2 === 0 ? "var(--tm-primary-soft)" : "var(--tm-accent-soft)",
                        color: idx % 2 === 0 ? "var(--tm-primary)" : "var(--tm-accent)",
                      }}
                    >
                      {item.num}
                    </div>
                    <h5 className="fw-bold mb-2" style={{ color: "var(--tm-ink)" }}>
                      {item.title}
                    </h5>
                    <p className="small mb-0" style={{ color: "var(--tm-text-muted)", lineHeight: 1.65 }}>
                      {item.desc}
                    </p>
                  </div>
                </Reveal>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Community Travel Memories Showcase + Testimonials */}
      <section className="py-5 my-3">
        <Container className="py-3">
          <Reveal>
            <SectionHeading
              eyebrow="Community Journal"
              title="Travel memories from our explorers"
              subtitle="Browse authentic stories, squad trips, and photography — no sign-in required to explore."
              action={
                <Button variant="outline-dark" className="rounded-pill px-4" onClick={() => navigate("/memories")}>
                  Explore all memories →
                </Button>
              }
            />
          </Reveal>

          <Row xs={1} md={3} className="g-4 mb-5 pb-5 tm-hairline-bottom">
            {SAMPLE_MEMORIES.slice(0, 3).map((mem, i) => (
              <Col key={mem.id}>
                <Reveal delay={i * 80}>
                  <article
                    className="tm-memory-card mb-0 h-100 d-flex flex-column"
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/memories/${mem.id}`)}
                  >
                    <div className="tm-memory-media" style={{ height: 240 }}>
                      <img
                        src={mem.photoUrls[0]}
                        alt={mem.title}
                        loading="lazy"
                        className="w-100 h-100 object-fit-cover"
                        onError={handleImgError}
                      />
                      <span className="tm-trip-card-pill position-absolute top-0 start-0 m-3" style={{ fontSize: "0.68rem" }}>
                        Sample · {mem.category}
                      </span>
                      <div className="tm-masonry-overlay">
                        <span className="small fw-semibold">Read full story →</span>
                      </div>
                    </div>
                    <div className="p-3 d-flex flex-column flex-grow-1">
                      <small style={{ color: "var(--tm-text-muted)" }}>
                        {mem.authorName} · {mem.destination}
                      </small>
                      <h4 className="tm-serif fs-5 fw-medium my-1" style={{ color: "var(--tm-ink)" }}>
                        {mem.title}
                      </h4>
                      <p className="small mb-0 flex-grow-1" style={{ color: "var(--tm-text-muted)" }}>
                        {mem.description.slice(0, 96)}…
                      </p>
                    </div>
                  </article>
                </Reveal>
              </Col>
            ))}
          </Row>

          <Reveal>
            <SectionHeading eyebrow="Traveller Journals" title="Voices from the road" align="left" />
          </Reveal>

          <Row xs={1} md={3} className="g-5">
            {TESTIMONIALS.map((item, i) => (
              <Col key={item.name}>
                <Reveal delay={i * 75}>
                  <div className="tm-hairline-top pt-4 h-100 d-flex flex-column">
                    <div className="tm-serif lh-1 mb-2" style={{ fontSize: "3.5rem", color: "var(--tm-accent)" }}>
                      “
                    </div>
                    <p className="flex-grow-1 mb-4" style={{ color: "var(--tm-text)", fontSize: "1.02rem", lineHeight: 1.7 }}>
                      {item.quote}
                    </p>
                    <div>
                      <div className="fw-semibold" style={{ color: "var(--tm-ink)" }}>
                        {item.name}
                      </div>
                      <div className="small" style={{ color: "var(--tm-text-muted)" }}>
                        {item.trip} · {item.location}
                      </div>
                    </div>
                  </div>
                </Reveal>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Functional Newsletter Band (persists to Firestore `newsletter`) */}
      <section className="pb-5">
        <Container>
          <Reveal>
            <div className="tm-newsletter-band p-4 p-md-5 text-white">
              <Row className="g-4 align-items-center">
                <Col lg={6}>
                  <p className="tm-eyebrow mb-2" style={{ color: "#99f6e4" }}>
                    The Seasonal Dispatch
                  </p>
                  <h2 className="tm-serif fs-1 fw-medium mb-2">
                    New routes &amp; travel notes, straight to your inbox.
                  </h2>
                  <p className="small mb-0" style={{ color: "rgba(250,248,245,0.68)" }}>
                    Occasional dispatches on handpicked itineraries — no spam, ever.
                  </p>
                </Col>
                <Col lg={6}>
                  <Form onSubmit={handleNewsletter} className="d-flex flex-column flex-sm-row gap-2">
                    <Form.Control
                      type="email"
                      required
                      placeholder="Enter your email address"
                      value={newsEmail}
                      onChange={(e) => setNewsEmail(e.target.value)}
                      className="rounded-pill px-4 py-2 border-0"
                    />
                    <Button
                      type="submit"
                      className="tm-btn-accent rounded-pill px-4 py-2 text-nowrap"
                      disabled={newsBusy}
                    >
                      {newsBusy ? "Joining..." : "Subscribe →"}
                    </Button>
                  </Form>
                  {newsFeedback.text && (
                    <Alert
                      variant={newsFeedback.type === "success" ? "light" : "danger"}
                      className="py-2 px-3 small rounded-pill mt-3 mb-0 border-0"
                    >
                      {newsFeedback.text}
                    </Alert>
                  )}
                </Col>
              </Row>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

export default CarouselComponent;
