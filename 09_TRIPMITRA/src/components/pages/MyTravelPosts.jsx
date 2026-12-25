import { useContext, useEffect, useState } from "react";
import { Container, Row, Col, Button, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContextInstance";
import {
  deleteMemory,
  getLikesSummary,
  getMemoryErrorMessage,
  getUserMemories,
} from "../../services/memoryService";
import { formatDate, handleImgError } from "../../utils/format";
import { seedSampleMemories } from "../../utils/seedMemories";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";
import MemoryFormModal from "../ui/MemoryFormModal";
import ConfirmationModal from "../ui/ConfirmationModal";

const MyTravelPosts = () => {
  const { user, profile } = useContext(AuthContext);
  const navigate = useNavigate();

  const [memories, setMemories] = useState([]);
  const [likeCounts, setLikeCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    Promise.all([
      getUserMemories(user.uid),
      getLikesSummary(null).catch(() => ({ counts: {} })),
    ])
      .then(([mems, likes]) => {
        if (!active) return;
        // Keep personal management view focused on the user's own real posts (not sample demos)
        setMemories(mems.filter((m) => !m.isSample));
        setLikeCounts(likes.counts || {});
      })
      .catch((err) => {
        if (active) setNotice({ type: "danger", text: getMemoryErrorMessage(err) });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleSaved = (saved, wasEdit) => {
    setMemories((prev) =>
      wasEdit
        ? prev.map((m) => (m.id === saved.id ? { ...m, ...saved, createdAt: m.createdAt } : m))
        : [{ ...saved, createdAt: new Date() }, ...prev]
    );
    setNotice({
      type: "success",
      text: wasEdit ? `Updated "${saved.title}".` : `Published "${saved.title}"!`,
    });
  };

  const handleSeedSamples = async () => {
    if (!user || seeding) return;
    setSeeding(true);
    setNotice({ type: "", text: "" });
    try {
      const { created, skipped } = await seedSampleMemories({ user });
      setNotice({
        type: created.length > 0 ? "success" : "info",
        text:
          created.length > 0
            ? `Published ${created.length} sample community memories to the public feed${skipped > 0 ? ` (${skipped} already existed)` : ""}.`
            : "All 8 sample community memories already exist in the public feed.",
      });
    } catch (err) {
      setNotice({ type: "danger", text: getMemoryErrorMessage(err) });
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteMemory(deleteTarget);
      setMemories((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setNotice({ type: "info", text: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
    } catch (err) {
      setNotice({ type: "danger", text: getMemoryErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      <section className="pt-5 pb-4 tm-hairline-bottom" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
        <Container className="py-2 d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
          <div>
            <p className="tm-eyebrow mb-2">Manage Your Stories</p>
            <h1 className="tm-serif display-4 fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
              My Travel Posts
            </h1>
            <p className="mb-0" style={{ color: "var(--tm-text-muted)" }}>
              Edit, update photos, or remove the travel memories you have shared publicly.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Button variant="outline-dark" className="rounded-pill px-4" onClick={() => navigate(`/traveller/${user.uid}`)}>
              View Public Profile
            </Button>
            <Button className="tm-btn-accent rounded-pill px-4" onClick={() => { setEditing(null); setShowForm(true); }}>
              + New Memory
            </Button>
          </div>
        </Container>
      </section>

      <Container className="py-5">
        {notice.text && (
          <Alert variant={notice.type} dismissible onClose={() => setNotice({ type: "", text: "" })} className="small rounded-3">
            {notice.text}
          </Alert>
        )}

        {loading ? (
          <LoadingSpinner text="Loading your posts..." />
        ) : memories.length === 0 ? (
          <div className="text-center">
            <EmptyState
              icon="📸"
              title="You Haven’t Posted Yet"
              message="Share your favourite trip photos and experiences with the TripMitra community."
              actionLabel="Create Your First Memory"
              onAction={() => { setEditing(null); setShowForm(true); }}
              className="pt-5 pb-3"
            />
            <Button
              variant="outline-dark"
              className="rounded-pill px-4 mb-5"
              onClick={handleSeedSamples}
              disabled={seeding}
            >
              {seeding ? "Publishing 8 sample memories..." : "✨ Load 8 Sample Community Memories"}
            </Button>
          </div>
        ) : (
          <Row xs={1} md={2} lg={3} className="g-4">
            {memories.map((m) => (
              <Col key={m.id}>
                <article className="tm-memory-card mb-0 h-100 d-flex flex-column">
                  {m.photoUrls?.[0] && (
                    <div className="tm-memory-media" style={{ height: 220 }} onClick={() => navigate(`/memories/${m.id}`)}>
                      <img src={m.photoUrls[0]} alt={m.title} loading="lazy" className="w-100 h-100 object-fit-cover" onError={handleImgError} />
                      <span className="tm-trip-card-pill position-absolute top-0 end-0 m-3">
                        ♥ {likeCounts[m.id] || 0}
                      </span>
                    </div>
                  )}
                  <div className="p-3 d-flex flex-column flex-grow-1">
                    <small style={{ color: "var(--tm-text-muted)" }}>{m.destination} · {formatDate(m.startDate)}</small>
                    <h3 className="tm-serif fs-5 fw-medium my-1 flex-grow-1" style={{ color: "var(--tm-ink)", cursor: "pointer" }} onClick={() => navigate(`/memories/${m.id}`)}>
                      {m.title}
                    </h3>
                    <div className="tm-hairline-top pt-2 d-flex justify-content-between align-items-center">
                      <button type="button" className="btn btn-link p-0 text-decoration-none small fw-semibold" style={{ color: "var(--tm-ink)" }} onClick={() => navigate(`/memories/${m.id}`)}>
                        View →
                      </button>
                      <div className="d-flex gap-2">
                        <button type="button" className="btn btn-link p-0 text-decoration-none small" style={{ color: "var(--tm-text-muted)" }} onClick={() => { setEditing(m); setShowForm(true); }}>
                          Edit
                        </button>
                        <button type="button" className="btn btn-link p-0 text-decoration-none small text-danger" onClick={() => setDeleteTarget(m)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        )}
      </Container>

      <MemoryFormModal show={showForm} user={user} profile={profile} memory={editing} onClose={() => setShowForm(false)} onSaved={handleSaved} />

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title="Delete this post?"
        message={`"${deleteTarget?.title}" and its photos will be permanently deleted.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};

export default MyTravelPosts;
