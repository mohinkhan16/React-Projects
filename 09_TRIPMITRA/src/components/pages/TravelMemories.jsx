import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Container, Row, Col, Button, Form, Alert, Carousel } from "react-bootstrap";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AuthContext } from "../../context/authContextInstance";
import {
  MEMORY_CATEGORIES,
  deleteMemory,
  getCommentCounts,
  getLikesSummary,
  getMemoryErrorMessage,
  getPublicMemories,
  toggleMemoryLike,
} from "../../services/memoryService";
import { formatDate, getTimestampMillis, handleImgError } from "../../utils/format";
import { SAMPLE_MEMORIES, seedSampleMemories } from "../../utils/seedMemories";
import MemoryFormModal from "../ui/MemoryFormModal";
import MemoryCommentsModal from "../ui/MemoryCommentsModal";
import ConfirmationModal from "../ui/ConfirmationModal";

const PAGE_SIZE = 6;

const AuthorAvatar = ({ name = "T", photoURL = "" }) => {
  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt={name}
        className="rounded-circle object-fit-cover flex-shrink-0"
        style={{ width: 38, height: 38 }}
      />
    );
  }
  return (
    <div
      className="rounded-circle d-flex align-items-center justify-content-center fw-semibold text-white flex-shrink-0"
      style={{
        width: 38,
        height: 38,
        backgroundColor: "var(--tm-pine)",
        fontSize: "0.9rem",
      }}
    >
      {String(name || "T").charAt(0).toUpperCase()}
    </div>
  );
};

const FeedSkeleton = () => (
  <Row xs={1} md={2} lg={3} className="g-4">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <Col key={i}>
        <div className="tm-memory-card p-0">
          <div className="p-3 d-flex align-items-center gap-2">
            <div className="tm-skeleton rounded-circle" style={{ width: 38, height: 38 }} />
            <div className="flex-grow-1 d-grid gap-1">
              <div className="tm-skeleton" style={{ height: 12, width: "50%" }} />
              <div className="tm-skeleton" style={{ height: 10, width: "35%" }} />
            </div>
          </div>
          <div className="tm-skeleton rounded-0" style={{ height: 260 }} />
          <div className="p-3 d-grid gap-2">
            <div className="tm-skeleton" style={{ height: 18, width: "75%" }} />
            <div className="tm-skeleton" style={{ height: 12, width: "92%" }} />
          </div>
        </div>
      </Col>
    ))}
  </Row>
);

const TravelMemories = () => {
  const { user, profile, isAdmin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const autoSeedTriedRef = useRef(false);

  const [memories, setMemories] = useState([]);
  const [likeCounts, setLikeCounts] = useState({});
  const [likedIds, setLikedIds] = useState(new Set());
  const [commentCounts, setCommentCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [showingPreviewSamples, setShowingPreviewSamples] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [notice, setNotice] = useState({ type: "", text: "" });
  const [likingId, setLikingId] = useState(null);

  // Filters & Pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [destinationFilter, setDestinationFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [viewMode, setViewMode] = useState("feed"); // "feed" | "gallery" | "timeline"
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Modals
  const [showFormModal, setShowFormModal] = useState(
    () => Boolean(user && searchParams.get("compose") === "1")
  );
  const [editingMemory, setEditingMemory] = useState(null);
  const [commentTarget, setCommentTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getPublicMemories(),
      getLikesSummary(user?.uid || null).catch(() => ({ counts: {}, likedByMe: new Set() })),
      getCommentCounts().catch(() => ({})),
    ])
      .then(async ([memList, likesData, cCounts]) => {
        if (!active) return;

        // Safe one-time seed: if authenticated user opens an empty community feed,
        // populate the 8 demo memories into Firestore once (deterministic IDs prevent duplicates).
        if (memList.length === 0 && user?.uid && !autoSeedTriedRef.current) {
          autoSeedTriedRef.current = true;
          try {
            const { created } = await seedSampleMemories({ user });
            if (!active) return;
            if (created.length > 0) {
              setShowingPreviewSamples(false);
              setMemories(created);
              setLikeCounts(likesData.counts);
              setLikedIds(likesData.likedByMe);
              setCommentCounts(cCounts);
              setNotice({
                type: "info",
                text: `Added ${created.length} sample community travel memories to Firestore.`,
              });
              return;
            }
          } catch {
            // Fall through to read-only sample preview below
          }
        }

        // If Firestore has zero public memories yet (e.g. guest visiting before first seed),
        // show the 8 curated sample stories so visitors can always explore the community layout.
        if (memList.length === 0) {
          setShowingPreviewSamples(true);
          setMemories(
            SAMPLE_MEMORIES.map((s) => ({
              ...s,
              isPublic: true,
              isSample: true,
              authorPhoto: "",
              createdAt: new Date(s.startDate),
            }))
          );
          setLikeCounts({});
          setLikedIds(new Set());
          setCommentCounts({});
          return;
        }

        setShowingPreviewSamples(false);
        setMemories(memList);
        setLikeCounts(likesData.counts);
        setLikedIds(likesData.likedByMe);
        setCommentCounts(cCounts);
      })
      .catch((err) => {
        if (!active) return;
        // Keep community browsable for guests if Firestore rules aren't deployed yet
        setShowingPreviewSamples(true);
        setMemories(
          SAMPLE_MEMORIES.map((s) => ({
            ...s,
            isPublic: true,
            isSample: true,
            authorPhoto: "",
            createdAt: new Date(s.startDate),
          }))
        );
        setErrorMsg(user ? getMemoryErrorMessage(err) : "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const destinations = useMemo(() => {
    const set = new Set();
    memories.forEach((m) => {
      if (m.destination?.trim()) set.add(m.destination.trim());
    });
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [memories]);

  const filteredMemories = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = memories.filter((m) => {
      const matchesCat = categoryFilter === "All" || m.category === categoryFilter;
      const matchesDest =
        destinationFilter === "All" || m.destination === destinationFilter;
      const matchesSearch =
        !term ||
        (m.destination || "").toLowerCase().includes(term) ||
        (m.title || "").toLowerCase().includes(term) ||
        (m.authorName || "").toLowerCase().includes(term) ||
        (m.tags || []).some((t) => t.toLowerCase().includes(term));
      return matchesCat && matchesDest && matchesSearch;
    });

    if (sortBy === "most-liked") {
      return [...list].sort(
        (a, b) => (likeCounts[b.id] || 0) - (likeCounts[a.id] || 0)
      );
    }
    return [...list].sort(
      (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
    );
  }, [memories, searchQuery, categoryFilter, destinationFilter, sortBy, likeCounts]);

  const visibleMemories = filteredMemories.slice(0, visibleCount);
  const canLoadMore = visibleCount < filteredMemories.length;

  const groupedByYear = useMemo(() => {
    const map = {};
    filteredMemories.forEach((m) => {
      const y = String(m.startDate || "").slice(0, 4) || "Undated";
      if (!map[y]) map[y] = [];
      map[y].push(m);
    });
    return Object.entries(map).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredMemories]);

  const requireLogin = (targetPath = "/memories") => {
    navigate("/login", { state: { from: { pathname: targetPath } } });
  };

  const handleOpenCreate = () => {
    if (!user) {
      requireLogin("/memories?compose=1");
      return;
    }
    setEditingMemory(null);
    setShowFormModal(true);
  };

  const handleCloseForm = () => {
    setShowFormModal(false);
    if (searchParams.get("compose")) {
      const next = new URLSearchParams(searchParams);
      next.delete("compose");
      setSearchParams(next, { replace: true });
    }
  };

  const handleSaved = (saved, wasEdit) => {
    setMemories((prev) => {
      if (wasEdit) {
        return prev.map((m) =>
          m.id === saved.id ? { ...m, ...saved, createdAt: m.createdAt } : m
        );
      }
      return [{ ...saved, createdAt: new Date() }, ...prev];
    });
    setNotice({
      type: "success",
      text: wasEdit
        ? `Updated "${saved.title}".`
        : `Published "${saved.title}" to the public Travel Memories feed!`,
    });
  };

  const handleToggleLike = async (memory) => {
    if (!user) {
      requireLogin("/memories");
      return;
    }
    if (likingId === memory.id) return;

    const currentlyLiked = likedIds.has(memory.id);
    setLikingId(memory.id);

    // Optimistic UI update
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(memory.id);
      else next.add(memory.id);
      return next;
    });
    setLikeCounts((prev) => ({
      ...prev,
      [memory.id]: Math.max(0, (prev[memory.id] || 0) + (currentlyLiked ? -1 : 1)),
    }));

    try {
      await toggleMemoryLike(memory.id, user.uid, currentlyLiked);
    } catch (err) {
      // Revert on failure
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.add(memory.id);
        else next.delete(memory.id);
        return next;
      });
      setLikeCounts((prev) => ({
        ...prev,
        [memory.id]: Math.max(0, (prev[memory.id] || 0) + (currentlyLiked ? 1 : -1)),
      }));
      setNotice({ type: "danger", text: getMemoryErrorMessage(err) });
    } finally {
      setLikingId(null);
    }
  };

  const handleSeedSamples = async () => {
    if (!user) {
      requireLogin("/memories");
      return;
    }
    if (seeding) return;
    setSeeding(true);
    setNotice({ type: "", text: "" });
    try {
      const { created, skipped } = await seedSampleMemories({ user });
      if (created.length > 0) {
        setMemories((prev) => [...prev, ...created]);
      }
      setNotice({
        type: created.length > 0 ? "success" : "info",
        text:
          created.length > 0
            ? `Published ${created.length} sample community memories to Firestore${skipped > 0 ? ` (${skipped} already existed)` : ""}.`
            : "All 8 sample community memories are already present in Firestore.",
      });
    } catch (err) {
      setNotice({ type: "danger", text: getMemoryErrorMessage(err) });
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteMemory(deleteTarget);
      setMemories((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setNotice({ type: "info", text: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(getMemoryErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      {/* Public Community Masthead */}
      <section
        className="pt-5 pb-4 tm-hairline-bottom"
        style={{ backgroundColor: "var(--tm-surface-muted)" }}
      >
        <Container className="py-3">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-4">
            <div>
              <p className="tm-eyebrow mb-2">TripMitra Social Community</p>
              <h1
                className="tm-serif display-4 fw-medium mb-2"
                style={{ color: "var(--tm-ink)", lineHeight: 1.06 }}
              >
                Travel Memories
              </h1>
              <p className="mb-0" style={{ color: "var(--tm-text-muted)", maxWidth: 520 }}>
                Explore authentic stories and photographs shared by travellers everywhere.
                Anyone can browse — sign in to share, like, and comment.
              </p>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <div className="tm-pill-switch">
                {[
                  { id: "feed", label: "Feed" },
                  { id: "gallery", label: "Masonry" },
                  { id: "timeline", label: "Timeline" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`tm-pill-btn py-1 px-3 ${viewMode === tab.id ? "active" : ""}`}
                    onClick={() => setViewMode(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              {user && (
                <Button
                  variant="outline-dark"
                  className="rounded-pill px-4 py-2"
                  onClick={() => navigate("/my-memories")}
                >
                  My Posts
                </Button>
              )}
              <Button
                className="tm-btn-accent rounded-pill px-4 py-2 text-nowrap"
                onClick={handleOpenCreate}
              >
                + Create Memory
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Filter Strip */}
      <section className="py-3 bg-white tm-hairline-bottom">
        <Container>
          <Row className="g-3 align-items-center">
            <Col lg={4} md={6}>
              <Form.Control
                type="search"
                placeholder="Search destination, title, or traveller..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="tm-input-clean"
              />
            </Col>
            <Col lg={3} sm={4} xs={6}>
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-medium"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by category"
              >
                <option value="All">Category: All</option>
                {MEMORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col lg={3} sm={4} xs={6}>
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-medium"
                value={destinationFilter}
                onChange={(e) => {
                  setDestinationFilter(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter by destination"
              >
                <option value="All">Destination: All</option>
                {destinations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col lg={2} sm={4} className="text-lg-end">
              <Form.Select
                size="sm"
                className="border-0 bg-transparent fw-semibold"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort feed"
              >
                <option value="latest">Sort: Latest</option>
                <option value="most-liked">Most Liked</option>
              </Form.Select>
            </Col>
          </Row>
        </Container>
      </section>

      <Container className="py-5">
        {notice.text && (
          <Alert
            variant={notice.type}
            dismissible
            onClose={() => setNotice({ type: "", text: "" })}
            className="small rounded-3 mb-4"
          >
            {notice.text}
          </Alert>
        )}

        {showingPreviewSamples && (
          <Alert
            variant="light"
            className="border rounded-3 small mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2"
            style={{ backgroundColor: "var(--tm-accent-soft)", borderColor: "var(--tm-accent)" }}
          >
            <span>
              <strong>Sample Community Preview:</strong> Viewing 8 curated demo stories. Sign in to save them to Firestore, like, comment, or share your own memory.
            </span>
            {user ? (
              <Button size="sm" className="tm-btn-primary rounded-pill px-3" onClick={handleSeedSamples} disabled={seeding}>
                {seeding ? "Saving..." : "Save to Firestore"}
              </Button>
            ) : (
              <Button size="sm" className="tm-btn-primary rounded-pill px-3" onClick={() => requireLogin("/memories")}>
                Sign in
              </Button>
            )}
          </Alert>
        )}

        {errorMsg && (
          <Alert variant="danger" className="small rounded-3 mb-4">
            {errorMsg}
          </Alert>
        )}

        {loading && <FeedSkeleton />}

        {!loading && !errorMsg && memories.length === 0 && (
          <div className="text-center py-5">
            <div className="fs-1 mb-3">🌍</div>
            <h2 className="tm-serif fs-2 fw-medium mb-2" style={{ color: "var(--tm-ink)" }}>
              No Travel Memories Shared Yet
            </h2>
            <p className="mx-auto mb-4" style={{ maxWidth: 460, color: "var(--tm-text-muted)" }}>
              Be the first traveller to publish photos, tips, and stories from your latest journey.
            </p>
            <div className="d-flex justify-content-center flex-wrap gap-3">
              <Button className="tm-btn-primary rounded-pill px-5 py-2" onClick={handleOpenCreate}>
                {user ? "Publish First Memory" : "Sign In to Share"}
              </Button>
              <Button
                variant="outline-dark"
                className="rounded-pill px-4 py-2"
                onClick={handleSeedSamples}
                disabled={seeding}
              >
                {seeding
                  ? "Publishing 8 sample memories..."
                  : user
                  ? "✨ Load 8 Sample Memories"
                  : "Sign In to Seed Samples"}
              </Button>
            </div>
            <p className="small mt-3 mb-0" style={{ color: "var(--tm-text-muted)" }}>
              Demo posts are stored as real Firestore documents and clearly marked as Sample Stories.
            </p>
          </div>
        )}

        {!loading && memories.length > 0 && visibleMemories.length === 0 && (
          <div className="text-center py-5">
            <h4 className="tm-serif fw-medium mb-2" style={{ color: "var(--tm-ink)" }}>
              No matching memories found
            </h4>
            <Button
              variant="outline-dark"
              size="sm"
              className="rounded-pill px-4 mt-2"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("All");
                setDestinationFilter("All");
              }}
            >
              Reset Filters
            </Button>
          </div>
        )}

        {!loading && visibleMemories.length > 0 && viewMode === "gallery" && (
          <div className="tm-masonry-grid">
            {filteredMemories.map((memory) => {
              const cover = memory.photoUrls?.[0];
              const liked = likedIds.has(memory.id);
              return (
                <article key={memory.id} className="tm-memory-card">
                  <div
                    className="tm-memory-media"
                    onClick={() => navigate(`/memories/${memory.id}`)}
                  >
                    <img
                      src={cover || "https://placehold.co/800x550?text=Travel+Memory"}
                      alt={memory.title}
                      loading="lazy"
                      onError={handleImgError}
                    />
                    {memory.photoUrls?.length > 1 && (
                      <span className="tm-trip-card-pill position-absolute top-0 end-0 m-3">
                        📷 {memory.photoUrls.length}
                      </span>
                    )}
                    <div className="tm-masonry-overlay">
                      <small className="text-white-50">{memory.destination}</small>
                      <h5 className="tm-serif fs-5 mb-1">{memory.title}</h5>
                      <div className="d-flex justify-content-between small">
                        <span>{memory.authorName}</span>
                        <span>{liked ? "♥" : "♡"} {likeCounts[memory.id] || 0}</span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && visibleMemories.length > 0 && viewMode === "timeline" && (
          <div className="d-grid gap-5">
            {groupedByYear.map(([year, list]) => (
              <section key={year}>
                <h2 className="tm-memory-year-heading mb-4">{year}</h2>
                <div className="tm-timeline">
                  {list.map((memory) => (
                    <div key={memory.id} className="tm-timeline-item">
                      <span className="tm-timeline-dot" />
                      <div className="tm-booking-row overflow-hidden">
                        <Row className="g-0 align-items-center">
                          <Col md={4} lg={3}>
                            <img
                              src={memory.photoUrls?.[0] || "https://placehold.co/800x550?text=Travel+Memory"}
                              alt={memory.title}
                              loading="lazy"
                              className="w-100 object-fit-cover"
                              style={{ height: 175, cursor: "pointer" }}
                              onClick={() => navigate(`/memories/${memory.id}`)}
                              onError={handleImgError}
                            />
                          </Col>
                          <Col md={8} lg={9} className="p-4">
                            <div className="d-flex flex-wrap align-items-center gap-2 small mb-1" style={{ color: "var(--tm-text-muted)" }}>
                              <strong>{formatDate(memory.startDate)}</strong>
                              <span>· {memory.destination}</span>
                              {memory.isSample && <span className="tm-memory-tag">Sample</span>}
                            </div>
                            <h4
                              className="tm-serif fs-4 fw-medium mb-2"
                              style={{ color: "var(--tm-ink)", cursor: "pointer" }}
                              onClick={() => navigate(`/memories/${memory.id}`)}
                            >
                              {memory.title}
                            </h4>
                            <p className="small mb-2" style={{ color: "var(--tm-text-muted)" }}>
                              {memory.description?.slice(0, 150)}…
                            </p>
                            <button
                              type="button"
                              className="btn btn-link p-0 text-decoration-none small fw-semibold"
                              style={{ color: "var(--tm-accent)" }}
                              onClick={() => navigate(`/memories/${memory.id}`)}
                            >
                              Open travel journal entry →
                            </button>
                          </Col>
                        </Row>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {!loading && visibleMemories.length > 0 && viewMode === "feed" && (
          <>
            <Row xs={1} md={2} lg={3} className="g-4">
              {visibleMemories.map((memory) => {
                const photos = Array.isArray(memory.photoUrls) ? memory.photoUrls : [];
                const isSample = Boolean(memory.isSample);
                const canManage =
                  Boolean(user?.uid) &&
                  ((isAdmin && isSample) || (!isSample && user.uid === memory.userId));
                const liked = likedIds.has(memory.id);
                const likeCount = likeCounts[memory.id] || 0;
                const commentCount = commentCounts[memory.id] || 0;

                return (
                  <Col key={memory.id}>
                    <article className="tm-memory-card h-100 d-flex flex-column mb-0">
                      {/* Post Author Header */}
                      <div className="p-3 d-flex justify-content-between align-items-center gap-2">
                        <button
                          type="button"
                          className="btn p-0 border-0 bg-transparent d-flex align-items-center gap-2 text-start min-w-0"
                          onClick={() => {
                            if (memory.userId) navigate(`/traveller/${memory.userId}`);
                          }}
                        >
                          <AuthorAvatar name={memory.authorName} photoURL={memory.authorPhoto} />
                          <div className="min-w-0">
                            <div className="fw-semibold small text-truncate" style={{ color: "var(--tm-ink)" }}>
                              {memory.authorName || "Traveller"}
                            </div>
                            <div className="text-truncate" style={{ fontSize: "0.72rem", color: "var(--tm-text-muted)" }}>
                              {memory.destination}
                            </div>
                          </div>
                        </button>

                        <div className="d-flex align-items-center gap-1 flex-shrink-0">
                          {isSample && (
                            <span
                              className="rounded-pill px-2 py-1 fw-semibold"
                              style={{
                                fontSize: "0.65rem",
                                backgroundColor: "var(--tm-accent-soft)",
                                color: "var(--tm-accent-hover)",
                              }}
                              title="Community demo post"
                            >
                              Sample
                            </span>
                          )}
                          {memory.category && (
                            <span className="tm-memory-tag">{memory.category}</span>
                          )}
                        </div>
                      </div>

                      {/* Photo / Multi-Photo Carousel */}
                      {photos.length > 1 ? (
                        <Carousel interval={null} indicators={true} controls={true}>
                          {photos.map((url, idx) => (
                            <Carousel.Item key={`${memory.id}-${idx}`}>
                              <div
                                style={{ height: 270, cursor: "pointer", backgroundColor: "var(--tm-stone)" }}
                                onClick={() => navigate(`/memories/${memory.id}`)}
                              >
                                <img
                                  src={url}
                                  alt={`${memory.title} ${idx + 1}`}
                                  loading="lazy"
                                  className="w-100 h-100 object-fit-cover"
                                  onError={handleImgError}
                                />
                              </div>
                            </Carousel.Item>
                          ))}
                        </Carousel>
                      ) : photos.length === 1 ? (
                        <div
                          className="tm-memory-media"
                          style={{ height: 270 }}
                          onClick={() => navigate(`/memories/${memory.id}`)}
                        >
                          <img
                            src={photos[0]}
                            alt={memory.title}
                            loading="lazy"
                            className="w-100 h-100 object-fit-cover"
                            onError={handleImgError}
                          />
                        </div>
                      ) : (
                        <div
                          className="d-flex flex-column align-items-center justify-content-center"
                          style={{ height: 200, backgroundColor: "var(--tm-accent-soft)", cursor: "pointer" }}
                          onClick={() => navigate(`/memories/${memory.id}`)}
                        >
                          <span className="fs-2">📓</span>
                          <small style={{ color: "var(--tm-ink)" }}>Travel Story</small>
                        </div>
                      )}

                      {/* Social Actions Bar */}
                      <div className="px-3 pt-3 d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-3">
                          <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none d-inline-flex align-items-center gap-1 fw-semibold small"
                            style={{ color: liked ? "var(--tm-accent)" : "var(--tm-ink)" }}
                            onClick={() => handleToggleLike(memory)}
                            disabled={likingId === memory.id}
                            aria-label={liked ? "Unlike memory" : "Like memory"}
                          >
                            <span className="fs-5 lh-1">{liked ? "♥" : "♡"}</span>
                            <span>{likeCount}</span>
                          </button>

                          <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none d-inline-flex align-items-center gap-1 fw-semibold small"
                            style={{ color: "var(--tm-ink)" }}
                            onClick={() => setCommentTarget(memory)}
                            aria-label="Open comments"
                          >
                            <span className="fs-6 lh-1">💬</span>
                            <span>{commentCount}</span>
                          </button>
                        </div>

                        <small style={{ color: "var(--tm-text-muted)", fontSize: "0.72rem" }}>
                          {formatDate(memory.startDate)}
                        </small>
                      </div>

                      {/* Caption & Footer */}
                      <div className="p-3 pt-2 d-flex flex-column flex-grow-1">
                        <h3
                          className="tm-serif fs-5 fw-medium mb-1"
                          style={{ color: "var(--tm-ink)", cursor: "pointer" }}
                          onClick={() => navigate(`/memories/${memory.id}`)}
                        >
                          {memory.title}
                        </h3>
                        <p className="small mb-3 flex-grow-1" style={{ color: "var(--tm-text-muted)", lineHeight: 1.55 }}>
                          {memory.description?.length > 105
                            ? `${memory.description.slice(0, 105)}…`
                            : memory.description}
                        </p>

                        <div className="tm-hairline-top pt-2 d-flex justify-content-between align-items-center">
                          <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none small fw-semibold"
                            style={{ color: "var(--tm-ink)" }}
                            onClick={() => navigate(`/memories/${memory.id}`)}
                          >
                            Read story <span style={{ color: "var(--tm-accent)" }}>→</span>
                          </button>

                          {canManage && (
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-link p-0 text-decoration-none small"
                                style={{ color: "var(--tm-text-muted)" }}
                                onClick={() => {
                                  setEditingMemory(memory);
                                  setShowFormModal(true);
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-link p-0 text-decoration-none small text-danger"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteTarget(memory);
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  </Col>
                );
              })}
            </Row>

            {canLoadMore && (
              <div className="text-center mt-5">
                <Button
                  variant="outline-dark"
                  className="rounded-pill px-5 py-2"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Load more memories ({filteredMemories.length - visibleCount} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </Container>

      <MemoryFormModal
        show={showFormModal}
        user={user}
        profile={profile}
        memory={editingMemory}
        onClose={handleCloseForm}
        onSaved={handleSaved}
      />

      <MemoryCommentsModal
        show={Boolean(commentTarget)}
        memory={commentTarget}
        onClose={() => setCommentTarget(null)}
        onCountChange={(memId, count) =>
          setCommentCounts((prev) => ({ ...prev, [memId]: count }))
        }
      />

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title="Delete this memory?"
        message={`"${deleteTarget?.title}" and its stored photos will be permanently deleted.`}
        confirmLabel="Delete Permanently"
        cancelLabel="Keep"
        loading={deleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};

export default TravelMemories;
