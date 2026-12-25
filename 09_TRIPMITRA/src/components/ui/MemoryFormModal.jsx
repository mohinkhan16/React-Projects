import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Form,
  Button,
  Row,
  Col,
  Alert,
  ProgressBar,
  Spinner,
} from "react-bootstrap";
import {
  MAX_PHOTOS_PER_MEMORY,
  MEMORY_CATEGORIES,
  SUGGESTED_MEMORY_TAGS,
  createMemory,
  getMemoryErrorMessage,
  updateMemory,
  validatePhotoFiles,
} from "../../services/memoryService";

const EMPTY_FORM = {
  title: "",
  destination: "",
  category: "Adventure",
  startDate: "",
  endDate: "",
  description: "",
  tags: [],
};

const MemoryFormInner = ({ user, profile, memory, onClose, onSaved }) => {
  const isEditing = Boolean(memory?.id);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(() =>
    memory
      ? {
          title: memory.title || "",
          destination: memory.destination || "",
          category: memory.category || "Adventure",
          startDate: memory.startDate || "",
          endDate: memory.endDate || memory.startDate || "",
          description: memory.description || "",
          tags: Array.isArray(memory.tags) ? memory.tags : [],
        }
      : EMPTY_FORM
  );
  const [customTag, setCustomTag] = useState("");

  // Photo state: existing URLs (when editing) + removed URLs + newly selected File objects with local previews
  const [existingUrls, setExistingUrls] = useState(() =>
    Array.isArray(memory?.photoUrls) ? memory.photoUrls : []
  );
  const [removedUrls, setRemovedUrls] = useState([]);
  const [newPhotos, setNewPhotos] = useState([]); // { file, preview }
  const [dragActive, setDragActive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");
  const previewsRef = useRef([]);

  useEffect(() => {
    previewsRef.current = newPhotos;
  }, [newPhotos]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      previewsRef.current.forEach((p) => URL.revokeObjectURL(p.preview));
    };
  }, []);

  const totalPhotoCount = existingUrls.length + newPhotos.length;

  const handleFilesSelected = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const validationMsg = validatePhotoFiles(incoming, totalPhotoCount);
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setError("");
    const mapped = incoming.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setNewPhotos((prev) => [...prev, ...mapped]);
  };

  const handleRemoveExisting = (url) => {
    setExistingUrls((prev) => prev.filter((u) => u !== url));
    setRemovedUrls((prev) => [...prev, url]);
  };

  const handleRemoveNew = (idx) => {
    setNewPhotos((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const toggleTag = (tag) => {
    setForm((prev) => {
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
      };
    });
  };

  const handleAddCustomTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned || cleaned.length > 20) return;
    if (!form.tags.includes(cleaned)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, cleaned] }));
    }
    setCustomTag("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (form.title.trim().length < 2) {
      setError("Please give your memory a title (at least 2 characters).");
      return;
    }
    if (form.destination.trim().length < 2) {
      setError("Please enter the destination name.");
      return;
    }
    if (!form.startDate) {
      setError("Please select a travel start date.");
      return;
    }
    if (form.endDate && form.endDate < form.startDate) {
      setError("End date cannot be earlier than the start date.");
      return;
    }
    if (form.description.trim().length < 10) {
      setError("Write a short travel story (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    setError("");
    setUploadProgress(0);

    try {
      const files = newPhotos.map((p) => p.file);
      let saved;

      if (isEditing) {
        saved = await updateMemory({
          memoryId: memory.id,
          userId: user.uid,
          data: form,
          existingUrls,
          removedUrls,
          newFiles: files,
          onProgress: setUploadProgress,
        });
      } else {
        saved = await createMemory({
          user,
          profile,
          data: form,
          files,
          onProgress: setUploadProgress,
        });
      }

      onSaved?.(saved, isEditing);
      onClose?.();
    } catch (err) {
      setError(getMemoryErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Modal.Header closeButton={!submitting} className="border-0 pb-0 px-4 pt-4">
        <div>
          <p className="tm-eyebrow mb-1">Travel Journal</p>
          <Modal.Title className="tm-serif fs-3 fw-medium" style={{ color: "var(--tm-ink)" }}>
            {isEditing ? "Edit Travel Memory" : "Capture a New Memory"}
          </Modal.Title>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        {error && (
          <Alert variant="danger" dismissible onClose={() => setError("")} className="small rounded-3">
            {error}
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={7}>
              <Form.Group>
                <Form.Label className="small fw-semibold">Memory Title *</Form.Label>
                <Form.Control
                  required
                  maxLength={100}
                  placeholder="e.g., Sunrise over Pangong Lake"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </Form.Group>
            </Col>

            <Col md={5}>
              <Form.Group>
                <Form.Label className="small fw-semibold">Destination *</Form.Label>
                <Form.Control
                  required
                  maxLength={100}
                  placeholder="e.g., Leh, Ladakh"
                  value={form.destination}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, destination: e.target.value }))
                  }
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">Travel Category *</Form.Label>
                <Form.Select
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                >
                  {MEMORY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">Start Date *</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={form.startDate}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      startDate: e.target.value,
                      endDate: p.endDate && p.endDate < e.target.value ? e.target.value : p.endDate,
                    }))
                  }
                />
              </Form.Group>
            </Col>

            <Col md={4}>
              <Form.Group>
                <Form.Label className="small fw-semibold">End Date</Form.Label>
                <Form.Control
                  type="date"
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                />
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group>
                <Form.Label className="small fw-semibold">Your Travel Story *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={3000}
                  placeholder="Write about your favourite moments, places you discovered, people you met, and how it felt..."
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                />
              </Form.Group>
            </Col>

            {/* Photo Upload Zone */}
            <Col xs={12}>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Form.Label className="small fw-semibold mb-0">
                  Trip Photos ({totalPhotoCount}/{MAX_PHOTOS_PER_MEMORY})
                </Form.Label>
                <small style={{ color: "var(--tm-text-muted)" }}>
                  JPG, PNG, WebP or GIF · max 8 MB each
                </small>
              </div>

              <div
                className={`tm-upload-zone ${dragActive ? "drag-active" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFilesSelected(e.dataTransfer.files);
                }}
              >
                <div className="fs-2 mb-1" aria-hidden="true">
                  📷
                </div>
                <div className="fw-semibold small" style={{ color: "var(--tm-ink)" }}>
                  Click to choose photos or drag &amp; drop them here
                </div>
                <div className="small" style={{ color: "var(--tm-text-muted)" }}>
                  Select multiple photos to build your gallery
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  multiple
                  className="d-none"
                  onChange={(e) => {
                    handleFilesSelected(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>

              {(existingUrls.length > 0 || newPhotos.length > 0) && (
                <Row xs={3} sm={4} md={5} className="g-2 mt-2">
                  {existingUrls.map((url) => (
                    <Col key={url}>
                      <div className="position-relative rounded-3 overflow-hidden" style={{ height: 86 }}>
                        <img src={url} alt="Saved memory" className="w-100 h-100 object-fit-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveExisting(url)}
                          disabled={submitting}
                          aria-label="Remove photo"
                          className="btn btn-dark btn-sm rounded-circle position-absolute top-0 end-0 m-1 p-0 d-flex align-items-center justify-content-center"
                          style={{ width: 22, height: 22, fontSize: "0.7rem" }}
                        >
                          ✕
                        </button>
                      </div>
                    </Col>
                  ))}

                  {newPhotos.map((item, idx) => (
                    <Col key={item.preview}>
                      <div className="position-relative rounded-3 overflow-hidden border border-warning" style={{ height: 86 }}>
                        <img src={item.preview} alt="New upload preview" className="w-100 h-100 object-fit-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveNew(idx)}
                          disabled={submitting}
                          aria-label="Remove selected photo"
                          className="btn btn-danger btn-sm rounded-circle position-absolute top-0 end-0 m-1 p-0 d-flex align-items-center justify-content-center"
                          style={{ width: 22, height: 22, fontSize: "0.7rem" }}
                        >
                          ✕
                        </button>
                      </div>
                    </Col>
                  ))}
                </Row>
              )}
            </Col>

            {/* Tags Selector */}
            <Col xs={12}>
              <Form.Label className="small fw-semibold">Tags (Optional)</Form.Label>
              <div className="d-flex flex-wrap gap-2 mb-2">
                {SUGGESTED_MEMORY_TAGS.map((tag) => {
                  const active = form.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className="btn btn-sm rounded-pill px-3"
                      style={{
                        backgroundColor: active ? "var(--tm-primary)" : "var(--tm-surface-muted)",
                        color: active ? "#ffffff" : "var(--tm-ink)",
                        border: `1px solid ${active ? "var(--tm-primary)" : "var(--tm-border)"}`,
                        fontSize: "0.78rem",
                      }}
                    >
                      {active ? "✓ " : "+ "}
                      {tag}
                    </button>
                  );
                })}
              </div>

              <div className="d-flex gap-2" style={{ maxWidth: 320 }}>
                <Form.Control
                  size="sm"
                  placeholder="Add custom tag..."
                  maxLength={20}
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomTag();
                    }
                  }}
                />
                <Button size="sm" variant="outline-dark" type="button" onClick={handleAddCustomTag}>
                  Add
                </Button>
              </div>
            </Col>
          </Row>

          {submitting && newPhotos.length > 0 && (
            <div className="mt-4">
              <div className="d-flex justify-content-between small mb-1">
                <span>Uploading photos...</span>
                <span>{uploadProgress}%</span>
              </div>
              <ProgressBar now={uploadProgress} style={{ height: 8 }} />
            </div>
          )}

          <div className="d-flex justify-content-end gap-2 mt-4 pt-3 tm-hairline-top">
            <Button
              variant="outline-secondary"
              className="rounded-pill px-4"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="tm-btn-accent rounded-pill px-4"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner size="sm" animation="border" className="me-2" />
                  {isEditing ? "Saving..." : "Publishing..."}
                </>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Save Memory"
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </>
  );
};

const MemoryFormModal = ({
  show,
  user,
  profile,
  memory = null,
  onClose,
  onSaved,
}) => {
  return (
    <Modal show={show} onHide={onClose} size="lg" centered scrollable>
      {show && (
        <MemoryFormInner
          key={memory?.id || "new"}
          user={user}
          profile={profile}
          memory={memory}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
};

export default MemoryFormModal;
