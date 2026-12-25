import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Tabs,
  Tab,
  Table,
  Button,
  Form,
  Badge,
  Modal,
  Alert,
  ProgressBar,
} from "react-bootstrap";
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { firebaseDB } from "../../fireBase/fireBase";
import {
  deleteTripFromFirestore,
  getAllTrips,
  saveTripToFirestore,
} from "../../services/tripService";
import { getAllUsers } from "../../services/userService";
import { deleteReview, getAllReviews } from "../../services/reviewService";
import { createNotificationRecord } from "../../services/notificationService";
import {
  formatCurrency,
  formatDate,
  getFirebaseErrorMessage,
  getTimestampMillis,
  normalizeStatus,
} from "../../utils/format";
import StatusBadge from "../ui/StatusBadge";
import LoadingSpinner from "../ui/LoadingSpinner";
import ConfirmationModal from "../ui/ConfirmationModal";
import EmptyState from "../ui/EmptyState";

const EMPTY_TRIP_FORM = {
  id: "",
  name: "",
  destination: "",
  category: "Domestic",
  price: "",
  duration: "5 Days / 4 Nights",
  difficulty: "Easy",
  rating: "4.8",
  bestTimeToVisit: "October to March",
  image: "",
  overview: "",
  highlightsText: "",
  inclusionsText: "Hotel, Breakfast, Transfers, Sightseeing",
  exclusionsText: "Flights, Personal expenses",
};

const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [trips, setTrips] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingFilter, setBookingFilter] = useState("All");
  const [updatingId, setUpdatingId] = useState(null);

  // Trip Add/Edit Modal
  const [showTripModal, setShowTripModal] = useState(false);
  const [editingTrip, setEditingTrip] = useState(false);
  const [tripForm, setTripForm] = useState(EMPTY_TRIP_FORM);
  const [savingTrip, setSavingTrip] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'trip'|'review', item }
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setAlert({ type: "", text: "" });
    try {
      const [tripsData, bookingsSnap, usersData, reviewsData] = await Promise.all([
        getAllTrips(),
        getDocs(collection(firebaseDB, "bookings")).catch(() => null),
        getAllUsers().catch(() => []),
        getAllReviews().catch(() => []),
      ]);

      setTrips(tripsData);
      setBookings(
        bookingsSnap
          ? bookingsSnap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt))
          : []
      );
      setUsers(usersData);
      setReviews(reviewsData);
    } catch (err) {
      setAlert({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAllTrips(),
      getDocs(collection(firebaseDB, "bookings")).catch(() => null),
      getAllUsers().catch(() => []),
      getAllReviews().catch(() => []),
    ])
      .then(([tripsData, bookingsSnap, usersData, reviewsData]) => {
        if (!active) return;
        setTrips(tripsData);
        setBookings(
          bookingsSnap
            ? bookingsSnap.docs
                .map((d) => ({ id: d.id, ...d.data() }))
                .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt))
            : []
        );
        setUsers(usersData);
        setReviews(reviewsData);
      })
      .catch((err) => {
        if (active) setAlert({ type: "danger", text: getFirebaseErrorMessage(err) });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const normalized = bookings.map((b) => ({
      ...b,
      normStatus: normalizeStatus(b.status),
    }));
    const pending = normalized.filter((b) => b.normStatus === "Pending").length;
    const confirmed = normalized.filter((b) => b.normStatus === "Confirmed").length;
    const completed = normalized.filter((b) => b.normStatus === "Completed").length;
    const cancelled = normalized.filter((b) => b.normStatus === "Cancelled").length;

    // Revenue counted strictly from verified paid bookings only
    const verifiedRevenue = normalized
      .filter((b) => b.paymentStatus === "paid" && b.normStatus !== "Cancelled")
      .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

    return {
      totalUsers: users.length,
      totalTrips: trips.length,
      totalBookings: bookings.length,
      pending,
      confirmed,
      completed,
      cancelled,
      verifiedRevenue,
    };
  }, [bookings, trips, users]);

  const filteredBookings = useMemo(() => {
    const term = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const s = normalizeStatus(b.status);
      const matchesTab = bookingFilter === "All" || s === bookingFilter;
      const matchesSearch =
        !term ||
        (b.tripName || "").toLowerCase().includes(term) ||
        (b.name || "").toLowerCase().includes(term) ||
        (b.email || "").toLowerCase().includes(term) ||
        b.id.toLowerCase().includes(term);
      return matchesTab && matchesSearch;
    });
  }, [bookings, bookingFilter, bookingSearch]);

  const bookingCountByUser = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (b.userId) map[b.userId] = (map[b.userId] || 0) + 1;
    });
    return map;
  }, [bookings]);

  const handleStatusChange = async (booking, newStatus) => {
    setUpdatingId(booking.id);
    setAlert({ type: "", text: "" });
    try {
      await updateDoc(doc(firebaseDB, "bookings", booking.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: newStatus } : b))
      );
      createNotificationRecord({
        userId: booking.userId,
        email: booking.email,
        type: "booking_updated",
        title: `Booking ${newStatus}: ${booking.tripName}`,
        message: `Your booking (#${booking.id.slice(0, 6)}) status has been updated to ${newStatus}.`,
        bookingId: booking.id,
      });
      setAlert({ type: "success", text: `Booking #${booking.id.slice(0, 6)} updated to ${newStatus}.` });
    } catch (err) {
      setAlert({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setUpdatingId(null);
    }
  };

  const openAddTrip = () => {
    const maxId = trips.reduce((m, t) => Math.max(m, Number(t.id || 0)), 0);
    setEditingTrip(false);
    setTripForm({ ...EMPTY_TRIP_FORM, id: String(maxId + 1) });
    setShowTripModal(true);
  };

  const openEditTrip = (trip) => {
    setEditingTrip(true);
    setTripForm({
      id: String(trip.id),
      name: trip.name || "",
      destination: trip.destination || "",
      category: trip.category || "Domestic",
      price: String(trip.price || ""),
      duration: trip.duration || "",
      difficulty: trip.difficulty || "Easy",
      rating: String(trip.rating || "4.8"),
      bestTimeToVisit: trip.bestTimeToVisit || "",
      image: trip.image || "",
      overview: trip.overview || "",
      highlightsText: (trip.highlights || []).join(", "),
      inclusionsText: (trip.inclusions || []).join(", "),
      exclusionsText: (trip.exclusions || []).join(", "),
    });
    setShowTripModal(true);
  };

  const handleSaveTrip = async (e) => {
    e.preventDefault();
    if (savingTrip) return;
    setSavingTrip(true);
    setAlert({ type: "", text: "" });
    try {
      const splitList = (str) =>
        String(str || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

      const payload = {
        id: Number(tripForm.id),
        name: tripForm.name.trim(),
        destination: tripForm.destination.trim(),
        category: tripForm.category,
        price: Number(tripForm.price),
        duration: tripForm.duration.trim(),
        difficulty: tripForm.difficulty,
        rating: Number(tripForm.rating || 4.8),
        bestTimeToVisit: tripForm.bestTimeToVisit.trim(),
        image: tripForm.image.trim(),
        overview: tripForm.overview.trim(),
        highlights: splitList(tripForm.highlightsText),
        inclusions: splitList(tripForm.inclusionsText),
        exclusions: splitList(tripForm.exclusionsText),
        itinerary: editingTrip
          ? trips.find((t) => Number(t.id) === Number(tripForm.id))?.itinerary || []
          : [{ day: 1, title: "Arrival", description: "Check in and explore the destination." }],
      };

      await saveTripToFirestore(payload, false);
      setShowTripModal(false);
      setAlert({ type: "success", text: `Trip "${payload.name}" saved to Firestore.` });
      await loadAll();
    } catch (err) {
      setAlert({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setSavingTrip(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === "trip") {
        await deleteTripFromFirestore(deleteTarget.item.id);
        setAlert({ type: "success", text: "Trip removed." });
      } else {
        await deleteReview(deleteTarget.item.id);
        setAlert({ type: "success", text: "Review deleted." });
      }
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      setAlert({ type: "danger", text: getFirebaseErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading admin dashboard..." fullHeight />;
  }

  const pct = (count) =>
    stats.totalBookings > 0 ? Math.round((count / stats.totalBookings) * 100) : 0;

  return (
    <Container className="py-5">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <p className="fw-bold small mb-1" style={{ color: "var(--tm-accent)", letterSpacing: "0.08em" }}>
            ADMINISTRATION
          </p>
          <h1 className="fw-bold mb-1" style={{ color: "var(--tm-ink)" }}>
            TripMitra Admin Dashboard
          </h1>
          <p className="text-secondary small mb-0">
            Protected by role-based verification and Firestore security rules.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-dark" size="sm" className="rounded-pill px-3" onClick={loadAll}>
            ↻ Refresh Data
          </Button>
          <Button className="tm-btn-accent border-0 rounded-pill px-4" size="sm" onClick={openAddTrip}>
            + Add New Trip
          </Button>
        </div>
      </div>

      {alert.text && (
        <Alert variant={alert.type} dismissible onClose={() => setAlert({ type: "", text: "" })}>
          {alert.text}
        </Alert>
      )}

      {/* KPI Cards */}
      <Row className="g-3 mb-4">
        {[
          { label: "Total Bookings", value: stats.totalBookings, color: "var(--tm-ink)" },
          { label: "Total Trips", value: stats.totalTrips, color: "var(--tm-ink)" },
          { label: "Registered Users", value: stats.totalUsers, color: "var(--tm-ink)" },
          { label: "Verified Revenue", value: formatCurrency(stats.verifiedRevenue), color: "var(--tm-success)" },
        ].map((kpi) => (
          <Col sm={6} lg={3} key={kpi.label}>
            <Card className="h-100 border-0 shadow-sm rounded-4 p-4">
              <div className="small text-secondary mb-1">{kpi.label}</div>
              <h3 className="fw-bold mb-0" style={{ color: kpi.color }}>
                {kpi.value}
              </h3>
            </Card>
          </Col>
        ))}
      </Row>

      <Tabs defaultActiveKey="overview" variant="underline" className="mb-4">
        <Tab eventKey="overview" title="Overview & Analytics">
          <Row className="g-4">
            <Col lg={7}>
              <Card className="border-0 shadow-sm rounded-4 p-4 h-100">
                <h5 className="fw-bold mb-4" style={{ color: "var(--tm-ink)" }}>
                  Booking Status Breakdown
                </h5>
                <div className="d-grid gap-3">
                  {[
                    { label: "Pending", count: stats.pending, variant: "warning" },
                    { label: "Confirmed", count: stats.confirmed, variant: "success" },
                    { label: "Completed", count: stats.completed, variant: "primary" },
                    { label: "Cancelled", count: stats.cancelled, variant: "danger" },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold">{row.label}</span>
                        <span>
                          {row.count} ({pct(row.count)}%)
                        </span>
                      </div>
                      <ProgressBar
                        now={pct(row.count)}
                        variant={row.variant}
                        style={{ height: 10, borderRadius: 99 }}
                      />
                    </div>
                  ))}
                </div>
              </Card>
            </Col>

            <Col lg={5}>
              <Card className="border-0 shadow-sm rounded-4 p-4 h-100">
                <h5 className="fw-bold mb-3" style={{ color: "var(--tm-ink)" }}>
                  Revenue Policy Note
                </h5>
                <p className="small text-secondary mb-3">
                  <strong>Verified Revenue ({formatCurrency(stats.verifiedRevenue)})</strong>{" "}
                  counts only non-cancelled bookings whose <code>paymentStatus</code> is{" "}
                  <code>"paid"</code> (set exclusively by your backend after Razorpay
                  signature verification).
                </p>
                <div className="small text-secondary d-grid gap-1 border-top pt-3">
                  <div>Pending bookings: <strong>{stats.pending}</strong></div>
                  <div>Active reviews: <strong>{reviews.length}</strong></div>
                  <div>Domestic trips: <strong>{trips.filter((t) => t.category === "Domestic").length}</strong></div>
                  <div>International trips: <strong>{trips.filter((t) => t.category === "International").length}</strong></div>
                </div>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="bookings" title={`Bookings (${bookings.length})`}>
          <Card className="border-0 shadow-sm rounded-4 p-4">
            <Row className="g-2 mb-3">
              <Col md={6}>
                <Form.Control
                  size="sm"
                  type="search"
                  placeholder="Search by customer, email, trip, or booking ID..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                />
              </Col>
              <Col md={3}>
                <Form.Select
                  size="sm"
                  value={bookingFilter}
                  onChange={(e) => setBookingFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </Form.Select>
              </Col>
            </Row>

            {filteredBookings.length === 0 ? (
              <EmptyState icon="📋" title="No bookings found" className="py-4" />
            ) : (
              <div className="table-responsive">
                <Table hover className="align-middle small mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Ref</th>
                      <th>Customer</th>
                      <th>Trip</th>
                      <th>Travel Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="font-monospace">#{b.id.slice(0, 6)}</td>
                        <td>
                          <div className="fw-semibold">{b.name}</div>
                          <div className="text-secondary">{b.email}</div>
                        </td>
                        <td>{b.tripName}</td>
                        <td>{formatDate(b.date)}</td>
                        <td className="fw-semibold">{formatCurrency(b.totalPrice)}</td>
                        <td>
                          <StatusBadge status={b.status} />
                        </td>
                        <td>
                          <Form.Select
                            size="sm"
                            style={{ minWidth: 130 }}
                            disabled={updatingId === b.id}
                            value={normalizeStatus(b.status)}
                            onChange={(e) => handleStatusChange(b, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </Form.Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card>
        </Tab>

        <Tab eventKey="trips" title={`Trips (${trips.length})`}>
          <Card className="border-0 shadow-sm rounded-4 p-4">
            <div className="table-responsive">
              <Table hover className="align-middle small mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Package</th>
                    <th>Destination</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Rating</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map((t) => (
                    <tr key={t.id}>
                      <td>{t.id}</td>
                      <td className="fw-semibold">{t.name}</td>
                      <td>{t.destination}</td>
                      <td>
                        <Badge bg={t.category === "International" ? "info" : "dark"} pill>
                          {t.category || "Domestic"}
                        </Badge>
                      </td>
                      <td>{formatCurrency(t.price)}</td>
                      <td>★ {t.rating}</td>
                      <td className="text-end text-nowrap">
                        <Button size="sm" variant="outline-dark" className="me-2 rounded-pill" onClick={() => openEditTrip(t)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="outline-danger" className="rounded-pill" onClick={() => setDeleteTarget({ type: "trip", item: t })}>
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card>
        </Tab>

        <Tab eventKey="users" title={`Users (${users.length})`}>
          <Card className="border-0 shadow-sm rounded-4 p-4">
            {users.length === 0 ? (
              <EmptyState icon="👥" title="No user records accessible" message="Ensure Firestore rules grant admin read access to the users collection." className="py-4" />
            ) : (
              <div className="table-responsive">
                <Table hover className="align-middle small mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>City</th>
                      <th>Bookings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="fw-semibold">{u.displayName || "—"}</td>
                        <td>{u.email}</td>
                        <td>
                          <Badge bg={u.role === "admin" ? "warning" : "secondary"} text={u.role === "admin" ? "dark" : "white"} pill>
                            {u.role || "user"}
                          </Badge>
                        </td>
                        <td>{u.city || "—"}</td>
                        <td>{bookingCountByUser[u.uid || u.id] || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card>
        </Tab>

        <Tab eventKey="reviews" title={`Reviews (${reviews.length})`}>
          <Card className="border-0 shadow-sm rounded-4 p-4">
            {reviews.length === 0 ? (
              <EmptyState icon="⭐" title="No reviews submitted yet" className="py-4" />
            ) : (
              <div className="table-responsive">
                <Table hover className="align-middle small mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Traveller</th>
                      <th>Trip</th>
                      <th>Rating</th>
                      <th>Comment</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((r) => (
                      <tr key={r.id}>
                        <td className="fw-semibold">{r.userName}</td>
                        <td>{r.tripName}</td>
                        <td style={{ color: "var(--tm-accent)" }}>{"★".repeat(r.rating)}</td>
                        <td style={{ maxWidth: 320 }}>{r.comment}</td>
                        <td className="text-end">
                          <Button size="sm" variant="outline-danger" className="rounded-pill" onClick={() => setDeleteTarget({ type: "review", item: r })}>
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Card>
        </Tab>
      </Tabs>

      {/* Add/Edit Trip Modal */}
      <Modal show={showTripModal} onHide={() => !savingTrip && setShowTripModal(false)} size="lg" centered>
        <Modal.Header closeButton={!savingTrip}>
          <Modal.Title className="h5 fw-bold" style={{ color: "var(--tm-ink)" }}>
            {editingTrip ? "Edit Travel Package" : "Add New Travel Package"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSaveTrip}>
            <Row className="g-3">
              <Col md={8}>
                <Form.Label className="small fw-semibold">Package Name</Form.Label>
                <Form.Control
                  required
                  value={tripForm.name}
                  onChange={(e) => setTripForm((p) => ({ ...p, name: e.target.value }))}
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Category</Form.Label>
                <Form.Select
                  value={tripForm.category}
                  onChange={(e) => setTripForm((p) => ({ ...p, category: e.target.value }))}
                >
                  <option value="Domestic">Domestic</option>
                  <option value="International">International</option>
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Destination</Form.Label>
                <Form.Control
                  required
                  value={tripForm.destination}
                  onChange={(e) => setTripForm((p) => ({ ...p, destination: e.target.value }))}
                />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Price (INR)</Form.Label>
                <Form.Control
                  required
                  type="number"
                  min={1}
                  value={tripForm.price}
                  onChange={(e) => setTripForm((p) => ({ ...p, price: e.target.value }))}
                />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Difficulty</Form.Label>
                <Form.Select
                  value={tripForm.difficulty}
                  onChange={(e) => setTripForm((p) => ({ ...p, difficulty: e.target.value }))}
                >
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Challenging">Challenging</option>
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Duration</Form.Label>
                <Form.Control
                  required
                  value={tripForm.duration}
                  onChange={(e) => setTripForm((p) => ({ ...p, duration: e.target.value }))}
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Best Time to Visit</Form.Label>
                <Form.Control
                  value={tripForm.bestTimeToVisit}
                  onChange={(e) => setTripForm((p) => ({ ...p, bestTimeToVisit: e.target.value }))}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Cover Image URL</Form.Label>
                <Form.Control
                  required
                  type="url"
                  placeholder="https://..."
                  value={tripForm.image}
                  onChange={(e) => setTripForm((p) => ({ ...p, image: e.target.value }))}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Overview</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  required
                  value={tripForm.overview}
                  onChange={(e) => setTripForm((p) => ({ ...p, overview: e.target.value }))}
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Highlights (comma separated)</Form.Label>
                <Form.Control
                  value={tripForm.highlightsText}
                  onChange={(e) => setTripForm((p) => ({ ...p, highlightsText: e.target.value }))}
                />
              </Col>
            </Row>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button variant="outline-secondary" onClick={() => setShowTripModal(false)} disabled={savingTrip}>
                Cancel
              </Button>
              <Button type="submit" className="tm-btn-primary border-0 px-4" disabled={savingTrip}>
                {savingTrip ? "Saving..." : "Save Trip"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <ConfirmationModal
        show={Boolean(deleteTarget)}
        title={deleteTarget?.type === "trip" ? "Delete Trip?" : "Delete Review?"}
        message="Are you sure you want to delete this record?"
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Container>
  );
};

export default AdminDashboard;
