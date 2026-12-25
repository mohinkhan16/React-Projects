import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Container, Row, Col, Button, Modal, Alert } from "react-bootstrap";
import { AuthContext } from "../../context/authContextInstance";
import {
  deleteMemory,
  getMemoryErrorMessage,
  getMemoryLikesInfo,
  getPublicMemoryById,
  toggleMemoryLike,
} from "../../services/memoryService";
import { formatDate, handleImgError } from "../../utils/format";
import { SAMPLE_MEMORIES } from "../../utils/seedMemories";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";
import MemoryFormModal from "../ui/MemoryFormModal";
import ConfirmationModal from "../ui/ConfirmationModal";
import { MemoryCommentsSection } from "../ui/MemoryCommentsModal";

const MemoryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile, isAdmin } = useContext(AuthContext);

  const [memory, setMemory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [notice, setNotice] = useState("");

  const [likeCount, setLikeCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [liking, setLiking] = useState(false);
  const [commentCount, setCommentCount] = useState(0);

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([
      getPublicMemoryById(id),
      getMemoryLikesInfo(id, user?.uid || null).catch(() => ({ count: 0, liked: false })),
    ])
      .then(([data, likesInfo]) => {
        if (!active) return;
        if (!data) {
          const sampleMatch = SAMPLE_MEMORIES.find((s) => s.id === id);
          if (sampleMatch) {
            setMemory({
              ...sampleMatch,
              isPublic: true,
              isSample: true,
              authorPhoto: "",
              createdAt: new Date(sampleMatch.startDate),
            });
            setLikeCount(0);
            setLiked(false);
          } else {
            setErrorMsg("Memory not found.");
          }
        } else {
          setMemory(data);
          setLikeCount(likesInfo.count);
          setLiked(likesInfo.liked);
        }
      })
      .catch((err) => {
        if (!active) return;
        const sampleMatch = SAMPLE_MEMORIES.find((s) => s.id === id);
        if (sampleMatch) {
          setMemory({
            ...sampleMatch,
            isPublic: true,
            isSample: true,
            authorPhoto: "",
            createdAt: new Date(sampleMatch.startDate),
          });
        } else {
          setErrorMsg(getMemoryErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, user]);

  const photos = Array.isArray(memory?.photoUrls) ? memory.photoUrls : [];
  const isSample = Boolean(memory?.isSample);
  const canManage =
    Boolean(user?.uid) &&
    ((isAdmin && isSample) || (!isSample && memory?.userId === user.uid));

  useEffect(() => {
    if (lightboxIndex === null || photos.length === 0) return;
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") setLightboxIndex((i) => (i + 1) % photos.length);
      else if (e.key === "ArrowLeft")
        setLightboxIndex((i) => (i - 1 + photos.length) % photos.length);
      else if (e.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, photos.length]);

  const handleToggleLike = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: `/memories/${id}` } } });
      return;
    }
    if (liking || !memory) return;
    setLiking(true);
    const prev = liked;
    setLiked(!prev);
    setLikeCount((c) => Math.max(0, c + (prev ? -1 : 1)));
    try {
      await toggleMemoryLike(memory.id, user.uid, prev);
    } catch (err) {
      setLiked(prev);
      setLikeCount((c) => Math.max(0, c + (prev ? 1 : -1)));
      setErrorMsg(getMemoryErrorMessage(err));
    } finally {
      setLiking(false);
    }
  };

  const handleSaved = (updated) => {
    setMemory((prev) => ({ ...prev, ...updated }));
    setNotice("Memory updated successfully.");
  };

  const handleConfirmDelete = async () => {
    if (!memory || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteMemory(memory);
      navigate("/memories", { replace: true });
    } catch (err) {
      setDeleteError(getMemoryErrorMessage(err));
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Opening travel memory..." fullHeight />;
  }

  if (errorMsg && !memory) {
    return (
      <Container className="py-5">
        <EmptyState
          icon="📓"
          title="Memory Unavailable"
          message={errorMsg}
          actionLabel="Explore Memories"
          onAction={() => navigate("/memories")}
        />
      </Container>
    );
  }

  const dateLabel =
    memory.endDate && memory.endDate !== memory.startDate
      ? `${formatDate(memory.startDate)} – ${formatDate(memory.endDate)}`
      : formatDate(memory.startDate);

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      <Container className="py-4 pb-5">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <button
            type="button"
            className="btn btn-link text-decoration-none p-0 small fw-semibold"
            style={{ color: "var(--tm-text-muted)" }}
            onClick={() => navigate("/memories")}
          >
            ← Back to Explore Memories
          </button>

          {canManage && (
            <div className="d-flex gap-2">
              <Button variant="outline-dark" size="sm" className="rounded-pill px-3" onClick={() => setShowEdit(true)}>
                Edit Memory
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                className="rounded-pill px-3"
                onClick={() => {
                  setDeleteError("");
                  setShowDelete(true);
                }}
              >
                Delete
              </Button>
            </div>
          )}
        </div>

        {notice && (
          <Alert variant="success" dismissible onClose={() => setNotice("")} className="small rounded-3">
            {notice}
          </Alert>
        )}

        {isSample && (
          <Alert
            variant="light"
            className="border rounded-3 small mb-4"
            style={{ backgroundColor: "var(--tm-accent-soft)", borderColor: "var(--tm-accent)" }}
          >
            <strong>Community Sample Post:</strong> This demo travel story is provided to showcase TripMitra’s public feed. Likes and comments are real Firestore interactions.
          </Alert>
        )}

        {/* Author + Title */}
        <div className="mb-4" style={{ maxWidth: 840 }}>
          <button
            type="button"
            className="btn p-0 border-0 bg-transparent d-inline-flex align-items-center gap-2 mb-3"
            onClick={() => {
              if (memory.userId) navigate(`/traveller/${memory.userId}`);
            }}
          >
            {memory.authorPhoto ? (
              <img
                src={memory.authorPhoto}
                alt={memory.authorName}
                className="rounded-circle object-fit-cover"
                style={{ width: 42, height: 42 }}
              />
            ) : (
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-semibold text-white"
                style={{ width: 42, height: 42, backgroundColor: "var(--tm-pine)" }}
              >
                {String(memory.authorName || "T").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="text-start">
              <div className="fw-semibold small" style={{ color: "var(--tm-ink)" }}>
                {memory.authorName || "Traveller"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--tm-text-muted)" }}>
                {memory.destination} · {dateLabel}
              </div>
            </div>
          </button>

          <h1 className="tm-serif display-4 fw-medium mb-3" style={{ color: "var(--tm-ink)", lineHeight: 1.06 }}>
            {memory.title}
          </h1>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {memory.category && <span className="tm-memory-tag">{memory.category}</span>}
            {(memory.tags || []).map((tag) => (
              <span key={tag} className="tm-memory-tag">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Cover Photo */}
        {photos.length > 0 && (
          <button type="button" className="tm-gallery-tile rounded-4 mb-4" onClick={() => setLightboxIndex(0)}>
            <img
              src={photos[0]}
              alt={`${memory.title} cover`}
              style={{ height: "54vh", minHeight: 280, maxHeight: 540 }}
              onError={handleImgError}
            />
          </button>
        )}

        {/* Social Bar */}
        <div className="d-flex align-items-center gap-4 py-3 mb-4 tm-hairline-top tm-hairline-bottom">
          <button
            type="button"
            className="btn btn-link p-0 text-decoration-none d-inline-flex align-items-center gap-2 fw-semibold"
            style={{ color: liked ? "var(--tm-accent)" : "var(--tm-ink)" }}
            onClick={handleToggleLike}
            disabled={liking}
          >
            <span className="fs-4 lh-1">{liked ? "♥" : "♡"}</span>
            <span>{likeCount} {likeCount === 1 ? "Like" : "Likes"}</span>
          </button>

          <span className="fw-semibold" style={{ color: "var(--tm-ink)" }}>
            💬 {commentCount} {commentCount === 1 ? "Comment" : "Comments"}
          </span>
        </div>

        {/* Story & Details */}
        <Row className="g-5">
          <Col lg={8}>
            <p className="tm-eyebrow mb-2">Travel Story</p>
            <div className="fs-5 mb-5" style={{ whiteSpace: "pre-wrap", color: "var(--tm-text)", lineHeight: 1.85 }}>
              {memory.description}
            </div>

            {photos.length > 1 && (
              <section className="mb-5">
                <p className="tm-eyebrow mb-3">Photo Gallery ({photos.length})</p>
                <Row xs={1} sm={2} className="g-3">
                  {photos.map((url, idx) => (
                    <Col key={`${url}-${idx}`}>
                      <button type="button" className="tm-gallery-tile" onClick={() => setLightboxIndex(idx)}>
                        <img src={url} alt={`${memory.title} photo ${idx + 1}`} loading="lazy" onError={handleImgError} />
                      </button>
                    </Col>
                  ))}
                </Row>
              </section>
            )}

            {/* Public Comments Section */}
            <section className="pt-4 tm-hairline-top">
              <p className="tm-eyebrow mb-2">Community Discussion</p>
              <h3 className="tm-serif fs-2 fw-medium mb-4" style={{ color: "var(--tm-ink)" }}>
                Comments ({commentCount})
              </h3>
              <MemoryCommentsSection memoryId={memory.id} onCountChange={setCommentCount} />
            </section>
          </Col>

          <Col lg={4}>
            <div className="rounded-4 p-4 border tm-hairline sticky-top" style={{ top: 96, backgroundColor: "var(--tm-surface-muted)" }}>
              <p className="tm-eyebrow mb-3">Journey Details</p>
              <div className="d-grid gap-3 small">
                <div>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Traveller</span>
                  <button
                    type="button"
                    className="btn btn-link p-0 text-decoration-none fw-semibold"
                    style={{ color: "var(--tm-ink)" }}
                    onClick={() => {
                      if (memory.userId) navigate(`/traveller/${memory.userId}`);
                    }}
                  >
                    {memory.authorName || "Traveller"} →
                  </button>
                </div>
                <div>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Destination</span>
                  <strong>{memory.destination}</strong>
                </div>
                <div>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Travel Dates</span>
                  <strong>{dateLabel}</strong>
                </div>
                <div>
                  <span className="d-block" style={{ color: "var(--tm-text-muted)" }}>Photos</span>
                  <strong>{photos.length}</strong>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Lightbox */}
      <Modal
        show={lightboxIndex !== null}
        onHide={() => setLightboxIndex(null)}
        size="xl"
        centered
        contentClassName="bg-dark text-white border-0 rounded-4 overflow-hidden"
      >
        {lightboxIndex !== null && photos[lightboxIndex] && (
          <div className="position-relative text-center p-2 p-md-3">
            <Button
              variant="dark"
              size="sm"
              className="rounded-circle position-absolute top-0 end-0 m-3"
              style={{ width: 36, height: 36, zIndex: 5 }}
              onClick={() => setLightboxIndex(null)}
            >
              ✕
            </Button>
            <img
              src={photos[lightboxIndex]}
              alt={`${memory.title} enlarged ${lightboxIndex + 1}`}
              className="img-fluid rounded-3"
              style={{ maxHeight: "78vh", objectFit: "contain" }}
              onError={handleImgError}
            />
            <div className="d-flex justify-content-between align-items-center mt-3 px-2">
              <Button variant="outline-light" size="sm" className="rounded-pill px-3" disabled={photos.length <= 1} onClick={() => setLightboxIndex((i) => (i - 1 + photos.length) % photos.length)}>
                ← Prev
              </Button>
              <span className="small text-white-50">{lightboxIndex + 1} / {photos.length}</span>
              <Button variant="outline-light" size="sm" className="rounded-pill px-3" disabled={photos.length <= 1} onClick={() => setLightboxIndex((i) => (i + 1) % photos.length)}>
                Next →
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <MemoryFormModal show={showEdit} user={user} profile={profile} memory={memory} onClose={() => setShowEdit(false)} onSaved={handleSaved} />

      <ConfirmationModal
        show={showDelete}
        title="Delete this memory?"
        message={`"${memory.title}" and all ${photos.length} stored photo(s) will be permanently deleted.`}
        confirmLabel="Delete Permanently"
        cancelLabel="Keep"
        loading={deleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setShowDelete(false)}
      />
    </div>
  );
};

export default MemoryDetails;
