import { useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { getAllTrips } from "../../services/tripService";
import { parseDurationDays } from "../../utils/format";
import TripCard from "../ui/TripCard";
import EmptyState from "../ui/EmptyState";
import LoadingSpinner from "../ui/LoadingSpinner";
import Reveal from "../ui/Reveal";

const PAGE_SIZE = 6;
const CATEGORIES = ["All", "Domestic", "International"];

const Trips = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [allTrips, setAllTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "All";
  const [priceRange, setPriceRange] = useState("All");
  const [durationFilter, setDurationFilter] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [sortBy, setSortBy] = useState("recommended");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const updateParam = (key, value, defaultValue = "") => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
    setVisibleCount(PAGE_SIZE);
  };

  useEffect(() => {
    let active = true;
    getAllTrips().then((data) => {
      if (active) {
        setAllTrips(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredTrips = useMemo(() => {
    const term = query.trim().toLowerCase();

    const list = allTrips.filter((t) => {
      const matchesSearch =
        !term ||
        t.name.toLowerCase().includes(term) ||
        t.destination.toLowerCase().includes(term) ||
        (t.overview || "").toLowerCase().includes(term) ||
        (t.highlights || []).some((h) => h.toLowerCase().includes(term));

      const matchesCategory = category === "All" || t.category === category;
      const matchesDifficulty = difficulty === "All" || t.difficulty === difficulty;

      const price = Number(t.price || 0);
      const matchesPrice =
        priceRange === "All" ||
        (priceRange === "budget" && price < 30000) ||
        (priceRange === "mid" && price >= 30000 && price <= 60000) ||
        (priceRange === "luxury" && price > 60000);

      const days = parseDurationDays(t.duration);
      const matchesDuration =
        durationFilter === "All" ||
        (durationFilter === "short" && days <= 5) ||
        (durationFilter === "medium" && days === 6) ||
        (durationFilter === "long" && days >= 7);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesDifficulty &&
        matchesPrice &&
        matchesDuration
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "rating-desc") {
      return [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    return list;
  }, [allTrips, query, category, priceRange, durationFilter, difficulty, sortBy]);

  const hasActiveFilters =
    query.trim() !== "" ||
    category !== "All" ||
    priceRange !== "All" ||
    durationFilter !== "All" ||
    difficulty !== "All" ||
    sortBy !== "recommended";

  const handleClearFilters = () => {
    setPriceRange("All");
    setDurationFilter("All");
    setDifficulty("All");
    setSortBy("recommended");
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const visibleTrips = filteredTrips.slice(0, visibleCount);
  const canLoadMore = visibleCount < filteredTrips.length;

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      {/* Editorial Masthead */}
      <section className="pt-5 pb-4 tm-hairline-bottom" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
        <Container className="py-3">
          <Row className="align-items-end g-4">
            <Col lg={7}>
              <p className="tm-eyebrow mb-2">Curated Collection</p>
              <h1
                className="tm-serif display-4 fw-medium mb-2"
                style={{ color: "var(--tm-ink)", lineHeight: 1.06 }}
              >
                Destinations &amp; Journeys
              </h1>
              <p className="mb-0" style={{ color: "var(--tm-text-muted)", maxWidth: 520 }}>
                Explore handpicked domestic escapes and international routes — filter
                by budget, length, and travel pace.
              </p>
            </Col>
            <Col lg={5} className="text-lg-end">
              <div className="tm-pill-switch">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`tm-pill-btn ${category === cat ? "active" : ""}`}
                    onClick={() => updateParam("category", cat, "All")}
                  >
                    {cat === "Domestic" ? "India" : cat}
                  </button>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Clean Hairline Filter Strip */}
      <section className="py-3 bg-white tm-hairline-bottom">
        <Container>
          <Row className="g-3 align-items-center">
            <Col lg={4} md={6}>
              <Form.Control
                type="search"
                placeholder="Search city, country, or highlight..."
                value={query}
                onChange={(e) => updateParam("q", e.target.value, "")}
                className="tm-input-clean"
              />
            </Col>
            <Col lg={2} sm={4} xs={6}>
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-medium"
                value={priceRange}
                onChange={(e) => {
                  setPriceRange(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by budget"
              >
                <option value="All">Budget: Any</option>
                <option value="budget">Under ₹30,000</option>
                <option value="mid">₹30,000 – ₹60,000</option>
                <option value="luxury">Above ₹60,000</option>
              </Form.Select>
            </Col>
            <Col lg={2} sm={4} xs={6}>
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-medium"
                value={durationFilter}
                onChange={(e) => {
                  setDurationFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by duration"
              >
                <option value="All">Duration: Any</option>
                <option value="short">Up to 5 Days</option>
                <option value="medium">6 Days</option>
                <option value="long">7+ Days</option>
              </Form.Select>
            </Col>
            <Col lg={2} sm={4} xs={6}>
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-medium"
                value={difficulty}
                onChange={(e) => {
                  setDifficulty(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by difficulty"
              >
                <option value="All">Pace: Any</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Challenging">Challenging</option>
              </Form.Select>
            </Col>
            <Col lg={2} xs={6} className="text-lg-end">
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-semibold"
                aria-label="Sort trips"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="recommended">Sort: Featured</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="rating-desc">Highest Rated</option>
              </Form.Select>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Gallery Grid */}
      <Container className="py-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <div className="d-flex align-items-center flex-wrap gap-2">
            <span className="small me-1" style={{ color: "var(--tm-text-muted)" }}>
              Showing <strong style={{ color: "var(--tm-ink)" }}>{filteredTrips.length}</strong>{" "}
              {filteredTrips.length === 1 ? "journey" : "journeys"}
            </span>
            {query && (
              <button type="button" className="tm-chip" onClick={() => updateParam("q", "", "")}>
                “{query}” ✕
              </button>
            )}
            {category !== "All" && (
              <button type="button" className="tm-chip" onClick={() => updateParam("category", "All", "All")}>
                {category === "Domestic" ? "India" : category} ✕
              </button>
            )}
            {priceRange !== "All" && (
              <button type="button" className="tm-chip" onClick={() => setPriceRange("All")}>
                Budget: {priceRange} ✕
              </button>
            )}
            {durationFilter !== "All" && (
              <button type="button" className="tm-chip" onClick={() => setDurationFilter("All")}>
                Duration: {durationFilter} ✕
              </button>
            )}
            {difficulty !== "All" && (
              <button type="button" className="tm-chip" onClick={() => setDifficulty("All")}>
                Pace: {difficulty} ✕
              </button>
            )}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none p-0 fw-semibold"
              style={{ color: "var(--tm-accent)" }}
              onClick={handleClearFilters}
            >
              Reset all ✕
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner text="Curating destinations..." />
        ) : visibleTrips.length === 0 ? (
          <EmptyState
            icon="🗺️"
            title="No Matching Journeys"
            message="Try adjusting your keywords or clearing one of the filters to view our full catalog."
            actionLabel="Show All Trips"
            onAction={handleClearFilters}
          />
        ) : (
          <>
            <Row xs={1} sm={2} lg={3} className="g-4 g-lg-5">
              {visibleTrips.map((t, idx) => (
                <Col key={t.id}>
                  <Reveal delay={(idx % 3) * 65}>
                    <TripCard trip={t} />
                  </Reveal>
                </Col>
              ))}
            </Row>

            {canLoadMore && (
              <div className="text-center mt-5 pt-3">
                <Button
                  variant="outline-dark"
                  className="rounded-pill px-5 py-2"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load more journeys ({filteredTrips.length - visibleCount} left)
                </Button>
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
};

export default Trips;
