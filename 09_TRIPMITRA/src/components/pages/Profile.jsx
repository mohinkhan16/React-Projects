import { useContext, useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Tabs,
  Tab,
  Badge,
  Spinner,
} from "react-bootstrap";
import { updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { firebaseAuth } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/authContextInstance";
import { updateUserProfile } from "../../services/userService";
import { getUserReviews } from "../../services/reviewService";
import {
  getUserNotifications,
  markNotificationRead,
} from "../../services/notificationService";
import { formatDate, getFirebaseErrorMessage } from "../../utils/format";
import EmptyState from "../ui/EmptyState";

const Profile = () => {
  const { user, profile, isAdmin, refreshProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loadingExtra, setLoadingExtra] = useState(true);

  const form = {
    displayName: edits.displayName ?? (profile?.displayName || user?.displayName || ""),
    phone: edits.phone ?? (profile?.phone || ""),
    city: edits.city ?? (profile?.city || ""),
    bio: edits.bio ?? (profile?.bio || ""),
  };

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    Promise.all([
      getUserReviews(user.uid).catch(() => []),
      getUserNotifications(user.uid).catch(() => []),
    ])
      .then(([revList, notifList]) => {
        if (!active) return;
        setReviews(revList);
        setNotifications(notifList);
      })
      .finally(() => {
        if (active) setLoadingExtra(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.uid || saving) return;
    if (form.phone && !/^[0-9]{10}$/.test(form.phone.trim())) {
      setFeedback({ type: "danger", text: "Phone number must be 10 digits." });
      return;
    }

    setSaving(true);
    setFeedback({ type: "", text: "" });
    try {
      await updateUserProfile(user.uid, form, user.photoURL || "");
      if (firebaseAuth.currentUser && form.displayName.trim()) {
        await updateProfile(firebaseAuth.currentUser, {
          displayName: form.displayName.trim(),
        });
      }
      await refreshProfile();
      setFeedback({ type: "success", text: "Profile updated and synced to your public traveller card." });
    } catch (err) {
      setFeedback({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (notifId) => {
    try {
      await markNotificationRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
      );
    } catch {
      // Ignore quietly
    }
  };

  const initials = (form.displayName || user?.email || "T")
    .charAt(0)
    .toUpperCase();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      {/* Editorial Cover Banner */}
      <div className="tm-profile-cover" />

      <Container className="pb-5" style={{ marginTop: "-68px", position: "relative", zIndex: 2 }}>
        {/* Header Identity Bar */}
        <Card className="border tm-hairline rounded-4 bg-white p-4 mb-4">
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-4">
            <div className="d-flex flex-column flex-sm-row align-items-center gap-4 text-center text-sm-start">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold fs-1 text-white shadow-sm flex-shrink-0"
                style={{
                  width: 96,
                  height: 96,
                  backgroundColor: "var(--tm-pine)",
                  border: "4px solid #ffffff",
                }}
              >
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={form.displayName}
                    className="w-100 h-100 rounded-circle object-fit-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div>
                <div className="d-flex align-items-center justify-content-center justify-content-sm-start gap-2 flex-wrap mb-1">
                  <h1 className="tm-serif fs-2 fw-medium mb-0" style={{ color: "var(--tm-ink)" }}>
                    {form.displayName || "TripMitra Traveller"}
                  </h1>
                  <Badge bg={isAdmin ? "warning" : "dark"} text={isAdmin ? "dark" : "white"} pill className="px-3 py-1">
                    {isAdmin ? "Admin" : "Member"}
                  </Badge>
                </div>
                <p className="small mb-0" style={{ color: "var(--tm-text-muted)" }}>
                  {user?.email} {form.city ? `· 📍 ${form.city}` : ""}
                </p>
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-center gap-2">
              <Button variant="outline-dark" size="sm" className="rounded-pill px-3" onClick={() => navigate(`/traveller/${user.uid}`)}>
                Public Profile
              </Button>
              <Button variant="outline-dark" size="sm" className="rounded-pill px-3" onClick={() => navigate("/my-memories")}>
                My Posts
              </Button>
              <Button variant="outline-dark" size="sm" className="rounded-pill px-3" onClick={() => navigate("/my-bookings")}>
                Bookings
              </Button>
              <Button variant="outline-dark" size="sm" className="rounded-pill px-3" onClick={() => navigate("/wishlist")}>
                Wishlist
              </Button>
              {isAdmin && (
                <Button className="tm-btn-accent rounded-pill px-3" size="sm" onClick={() => navigate("/admin")}>
                  Admin
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Main Tabs */}
        <Tabs defaultActiveKey="profile" variant="underline" className="mb-4">
          <Tab eventKey="profile" title="Profile Details">
            <Card className="border tm-hairline rounded-4 bg-white p-4 p-md-5">
              <p className="tm-eyebrow mb-1">Personal Information</p>
              <h3 className="tm-serif fs-3 fw-medium mb-4" style={{ color: "var(--tm-ink)" }}>
                Edit your traveller profile
              </h3>

              {feedback.text && (
                <Alert
                  variant={feedback.type}
                  dismissible
                  onClose={() => setFeedback({ type: "", text: "" })}
                  className="small rounded-3"
                >
                  {feedback.text}
                </Alert>
              )}

              <Form onSubmit={handleSave}>
                <Row className="g-4">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold mb-1">Full Name</Form.Label>
                      <Form.Control
                        required
                        className="tm-auth-input"
                        value={form.displayName}
                        onChange={(e) => setEdits((p) => ({ ...p, displayName: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold mb-1">Email (Private · Read-only)</Form.Label>
                      <Form.Control className="tm-auth-input bg-light" value={user?.email || ""} disabled readOnly />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold mb-1">Phone Number (Private)</Form.Label>
                      <Form.Control
                        className="tm-auth-input"
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        value={form.phone}
                        onChange={(e) =>
                          setEdits((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "") }))
                        }
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold mb-1">City (Public)</Form.Label>
                      <Form.Control
                        className="tm-auth-input"
                        placeholder="e.g., Ahmedabad, Mumbai"
                        value={form.city}
                        onChange={(e) => setEdits((p) => ({ ...p, city: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>
                  <Col xs={12}>
                    <Form.Group>
                      <Form.Label className="small fw-semibold mb-1">Short Bio (Public)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        maxLength={300}
                        className="tm-auth-input"
                        placeholder="Tell other explorers about your travel style..."
                        value={form.bio}
                        onChange={(e) => setEdits((p) => ({ ...p, bio: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-flex justify-content-end mt-4">
                  <Button type="submit" className="tm-btn-primary rounded-pill px-5 py-2" disabled={saving}>
                    {saving ? (
                      <>
                        <Spinner size="sm" animation="border" className="me-2" />
                        Saving...
                      </>
                    ) : (
                      "Save Profile →"
                    )}
                  </Button>
                </div>
              </Form>
            </Card>
          </Tab>

          <Tab eventKey="notifications" title={`Notifications (${unreadCount})`}>
            <Card className="border tm-hairline rounded-4 bg-white p-4">
              {loadingExtra ? (
                <p className="text-secondary mb-0">Loading notifications...</p>
              ) : notifications.length === 0 ? (
                <EmptyState
                  icon="🔔"
                  title="No Notifications Yet"
                  message="Booking confirmations, status updates, and cancellation notices will appear here."
                  className="py-4"
                />
              ) : (
                <div className="d-grid gap-3">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-3 border tm-hairline"
                      style={{ backgroundColor: n.read ? "#ffffff" : "var(--tm-surface-muted)" }}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                          <div className="fw-semibold d-flex align-items-center gap-2" style={{ color: "var(--tm-ink)" }}>
                            {n.title}
                            {!n.read && (
                              <Badge pill style={{ backgroundColor: "var(--tm-accent)" }}>
                                New
                              </Badge>
                            )}
                          </div>
                          <p className="small text-secondary mb-1">{n.message}</p>
                          <small className="text-muted">
                            {formatDate(n.createdAt, "Just now")} · Email status: {n.emailStatus || "pending"}
                          </small>
                        </div>
                        {!n.read && (
                          <Button size="sm" variant="outline-dark" className="rounded-pill px-3" onClick={() => handleMarkRead(n.id)}>
                            Mark read
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Tab>

          <Tab eventKey="reviews" title={`My Reviews (${reviews.length})`}>
            <Card className="border tm-hairline rounded-4 bg-white p-4">
              {loadingExtra ? (
                <p className="text-secondary mb-0">Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <EmptyState
                  icon="⭐"
                  title="No Reviews Written Yet"
                  message="Once you complete a trip, you can leave a verified rating and review on its destination page."
                  className="py-4"
                />
              ) : (
                <div className="d-grid gap-3">
                  {reviews.map((r) => (
                    <div key={r.id} className="p-3 rounded-3 border tm-hairline">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong style={{ color: "var(--tm-ink)" }}>{r.tripName}</strong>
                        <span style={{ color: "var(--tm-accent)" }}>{"★".repeat(r.rating)}</span>
                      </div>
                      <p className="small text-secondary mb-1">{r.comment}</p>
                      <small className="text-muted">{formatDate(r.createdAt, "Recently")}</small>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </Tab>
        </Tabs>
      </Container>
    </div>
  );
};

export default Profile;
