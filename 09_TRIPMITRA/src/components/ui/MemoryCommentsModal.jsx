import { useContext, useEffect, useState } from "react";
import { Form, Button, Alert, Modal, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/authContextInstance";
import {
  addMemoryComment,
  deleteMemoryComment,
  getMemoryComments,
  getMemoryErrorMessage,
  updateMemoryComment,
} from "../../services/memoryService";
import { formatDate } from "../../utils/format";
import ConfirmationModal from "./ConfirmationModal";

const Avatar = ({ name = "T", photoURL = "", size = 36 }) => {
  if (photoURL) {
    return (
      <img
        src={photoURL}
        alt={name}
        className="rounded-circle object-fit-cover flex-shrink-0"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="rounded-circle d-flex align-items-center justify-content-center fw-semibold text-white flex-shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: "var(--tm-pine)",
        fontSize: Math.round(size * 0.42),
      }}
    >
      {String(name || "T").charAt(0).toUpperCase()}
    </div>
  );
};

export const MemoryCommentsSection = ({ memoryId, onCountChange }) => {
  const { user, profile } = useContext(AuthContext);
  const navigate = useNavigate();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!memoryId) return;
    let active = true;
    getMemoryComments(memoryId)
      .then((list) => {
        if (!active) return;
        setComments(list);
        onCountChange?.(list.length);
      })
      .catch((err) => {
        if (active) setError(getMemoryErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [memoryId, onCountChange]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || posting) return;
    setPosting(true);
    setError("");
    try {
      const created = await addMemoryComment({ memoryId, user, profile, text });
      setComments((prev) => {
        const next = [...prev, created];
        onCountChange?.(next.length);
        return next;
      });
      setText("");
    } catch (err) {
      setError(getMemoryErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingId || savingEdit) return;
    setSavingEdit(true);
    setError("");
    try {
      const updatedText = await updateMemoryComment(editingId, editText);
      setComments((prev) =>
        prev.map((c) => (c.id === editingId ? { ...c, text: updatedText } : c))
      );
      setEditingId(null);
      setEditText("");
    } catch (err) {
      setError(getMemoryErrorMessage(err));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteMemoryComment(deleteTarget.id);
      setComments((prev) => {
        const next = prev.filter((c) => c.id !== deleteTarget.id);
        onCountChange?.(next.length);
        return next;
      });
      setDeleteTarget(null);
    } catch (err) {
      setError(getMemoryErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError("")} className="small py-2 rounded-3">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="py-3 small text-secondary d-flex align-items-center gap-2">
          <Spinner size="sm" animation="border" /> Loading comments...
        </div>
      ) : comments.length === 0 ? (
        <p className="small py-2 mb-3" style={{ color: "var(--tm-text-muted)" }}>
          No comments yet. Be the first traveller to share a thought!
        </p>
      ) : (
        <div className="d-grid gap-3 mb-4">
          {comments.map((c) => {
            const isOwner = user?.uid === c.userId;
            const isEditing = editingId === c.id;

            return (
              <div key={c.id} className="d-flex gap-3 pb-3 tm-hairline-bottom">
                <button
                  type="button"
                  className="btn p-0 border-0 bg-transparent align-self-start"
                  onClick={() => navigate(`/traveller/${c.userId}`)}
                >
                  <Avatar name={c.authorName} photoURL={c.authorPhoto} size={36} />
                </button>

                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                    <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none fw-semibold small"
                      style={{ color: "var(--tm-ink)" }}
                      onClick={() => navigate(`/traveller/${c.userId}`)}
                    >
                      {c.authorName || "Traveller"}
                    </button>
                    <small style={{ color: "var(--tm-text-muted)", fontSize: "0.72rem" }}>
                      {formatDate(c.createdAt, "Just now")}
                    </small>
                  </div>

                  {isEditing ? (
                    <Form onSubmit={handleSaveEdit}>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        size="sm"
                        className="mb-2"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        required
                      />
                      <div className="d-flex gap-2">
                        <Button type="submit" size="sm" className="tm-btn-primary rounded-pill px-3" disabled={savingEdit}>
                          Save
                        </Button>
                        <Button size="sm" variant="outline-secondary" className="rounded-pill px-3" onClick={() => setEditingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </Form>
                  ) : (
                    <>
                      <p className="small mb-1" style={{ whiteSpace: "pre-wrap", color: "var(--tm-text)" }}>
                        {c.text}
                      </p>
                      {isOwner && (
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none"
                            style={{ fontSize: "0.74rem", color: "var(--tm-text-muted)" }}
                            onClick={() => {
                              setEditingId(c.id);
                              setEditText(c.text);
                            }}
                          >
                            Edit
                          </button>
                          <span style={{ fontSize: "0.74rem", color: "var(--tm-border-strong)" }}>·</span>
                          <button
                            type="button"
                            className="btn btn-link p-0 text-decoration-none text-danger"
                            style={{ fontSize: "0.74rem" }}
                            onClick={() => setDeleteTarget(c)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {user ? (
        <Form onSubmit={handleSubmit} className="d-flex gap-2 align-items-start">
          <Avatar
            name={profile?.displayName || user.displayName || user.email}
            photoURL={profile?.photoURL || user.photoURL}
            size={36}
          />
          <Form.Control
            as="textarea"
            rows={2}
            placeholder="Write a comment..."
            maxLength={1000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <Button
            type="submit"
            className="tm-btn-primary rounded-pill px-3 text-nowrap"
            disabled={posting || text.trim().length < 2}
          >
            {posting ? "..." : "Post"}
          </Button>
        </Form>
      ) : (
        <div
          className="p-3 rounded-3 d-flex justify-content-between align-items-center flex-wrap gap-2"
          style={{ backgroundColor: "var(--tm-surface-muted)" }}
        >
          <span className="small" style={{ color: "var(--tm-text-muted)" }}>
            Sign in to join the conversation and post a comment.
          </span>
          <Button
            size="sm"
            className="tm-btn-primary rounded-pill px-3"
            onClick={() => navigate("/login", { state: { from: { pathname: `/memories/${memoryId}` } } })}
          >
            Sign in
          </Button>
        </div>
      )}

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title="Delete comment?"
        message="This comment will be permanently removed."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};

const MemoryCommentsModal = ({ show, memory, onClose, onCountChange }) => {
  return (
    <Modal show={show} onHide={onClose} centered size="lg" scrollable>
      <Modal.Header closeButton className="border-0 pb-0">
        <div>
          <p className="tm-eyebrow mb-1">Comments</p>
          <Modal.Title className="tm-serif fs-4 fw-medium" style={{ color: "var(--tm-ink)" }}>
            {memory?.title}
          </Modal.Title>
        </div>
      </Modal.Header>
      <Modal.Body className="p-4">
        {show && memory && (
          <MemoryCommentsSection
            memoryId={memory.id}
            onCountChange={(count) => onCountChange?.(memory.id, count)}
          />
        )}
      </Modal.Body>
    </Modal>
  );
};

export default MemoryCommentsModal;
