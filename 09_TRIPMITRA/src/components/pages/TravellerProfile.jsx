import { useContext, useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../context/authContextInstance";
import { getPublicProfile } from "../../services/userService";
import {
  getLikesSummary,
  getUserMemories,
} from "../../services/memoryService";
import { formatDate, handleImgError } from "../../utils/format";
import LoadingSpinner from "../ui/LoadingSpinner";
import EmptyState from "../ui/EmptyState";

const TravellerProfile = () => {
  const { userId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [pubProfile, setPubProfile] = useState(null);
  const [memories, setMemories] = useState([]);
  const [likeCounts, setLikeCounts] = useState({});
  const [loading, setLoading] = useState(true);

  const isOwnProfile = Boolean(user?.uid && user.uid === userId);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    Promise.all([
      getPublicProfile(userId).catch(() => null),
      getUserMemories(userId, { publicOnly: true }).catch(() => []),
      getLikesSummary(null).catch(() => ({ counts: {} })),
    ])
      .then(([prof, mems, likes]) => {
        if (!active) return;
        setPubProfile(prof);
        setMemories(mems);
        setLikeCounts(likes.counts || {});
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const totalLikesReceived = useMemo(
    () => memories.reduce((sum, m) => sum + (likeCounts[m.id] || 0), 0),
    [memories, likeCounts]
  );

  if (loading) {
    return <LoadingSpinner text="Loading traveller profile..." fullHeight />;
  }

  const displayName =
    pubProfile?.displayName || memories[0]?.authorName || "TripMitra Traveller";
  const photoURL = pubProfile?.photoURL || memories[0]?.authorPhoto || "";
  const bio = pubProfile?.bio || "";
  const city = pubProfile?.city || "";

  return (
    <div style={{ backgroundColor: "var(--tm-canvas)" }}>
      <section className="py-5 tm-hairline-bottom" style={{ backgroundColor: "var(--tm-surface-muted)" }}>
        <Container>
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-4">
            <div className="d-flex flex-column flex-sm-row align-items-center gap-4 text-center text-sm-start">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt={displayName}
                  className="rounded-circle object-fit-cover shadow-sm"
                  style={{ width: 96, height: 96 }}
                />
              ) : (
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center fw-bold fs-1 text-white"
                  style={{ width: 96, height: 96, backgroundColor: "var(--tm-pine)" }}
                >
                  {String(displayName).charAt(0).toUpperCase()}
                </div>
              )}

              <div>
                <p className="tm-eyebrow mb-1">Community Traveller</p>
                <h1 className="tm-serif display-5 fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
                  {displayName}
                </h1>
                {city && <p className="small mb-1" style={{ color: "var(--tm-text-muted)" }}>📍 {city}</p>}
                {bio && <p className="mb-0" style={{ maxWidth: 480, color: "var(--tm-text)" }}>{bio}</p>}
              </div>
            </div>

            <div className="d-flex flex-wrap gap-4 align-items-center">
              <div className="text-center">
                <div className="tm-serif fs-2 fw-medium" style={{ color: "var(--tm-ink)" }}>
                  {memories.length}
                </div>
                <div className="small text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Memories
                </div>
              </div>
              <div className="border-start tm-hairline ps-4 text-center">
                <div className="tm-serif fs-2 fw-medium" style={{ color: "var(--tm-accent)" }}>
                  {totalLikesReceived}
                </div>
                <div className="small text-uppercase" style={{ fontSize: "0.7rem", letterSpacing: "0.1em", color: "var(--tm-text-muted)" }}>
                  Likes
                </div>
              </div>
              {isOwnProfile && (
                <Button variant="outline-dark" size="sm" className="rounded-pill px-4" onClick={() => navigate("/profile")}>
                  Edit Profile
                </Button>
              )}
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="tm-serif fs-2 fw-medium mb-0" style={{ color: "var(--tm-ink)" }}>
            Published Travel Memories
          </h2>
          {isOwnProfile && (
            <Button className="tm-btn-accent rounded-pill px-4" size="sm" onClick={() => navigate("/memories?compose=1")}>
              + Create Memory
            </Button>
          )}
        </div>

        {memories.length === 0 ? (
          <EmptyState
            icon="📸"
            title="No Memories Published Yet"
            message={
              isOwnProfile
                ? "Share photos and stories from your adventures with the TripMitra community."
                : "This traveller has not published any public travel memories yet."
            }
            actionLabel={isOwnProfile ? "Create Memory" : "Explore Community"}
            onAction={() => navigate(isOwnProfile ? "/memories?compose=1" : "/memories")}
          />
        ) : (
          <Row xs={1} sm={2} lg={3} className="g-4">
            {memories.map((memory) => {
              const cover = memory.photoUrls?.[0];
              return (
                <Col key={memory.id}>
                  <article className="tm-memory-card mb-0 h-100 d-flex flex-column">
                    {cover && (
                      <div className="tm-memory-media" style={{ height: 240 }} onClick={() => navigate(`/memories/${memory.id}`)}>
                        <img src={cover} alt={memory.title} loading="lazy" className="w-100 h-100 object-fit-cover" onError={handleImgError} />
                      </div>
                    )}
                    <div className="p-3 d-flex flex-column flex-grow-1">
                      <div className="small d-flex justify-content-between mb-1" style={{ color: "var(--tm-text-muted)" }}>
                        <span>{memory.destination}</span>
                        <span>{formatDate(memory.startDate)}</span>
                      </div>
                      <h3 className="tm-serif fs-5 fw-medium mb-2 flex-grow-1" style={{ color: "var(--tm-ink)", cursor: "pointer" }} onClick={() => navigate(`/memories/${memory.id}`)}>
                        {memory.title}
                      </h3>
                      <div className="tm-hairline-top pt-2 d-flex justify-content-between align-items-center small">
                        <span style={{ color: "var(--tm-accent)" }}>♥ {likeCounts[memory.id] || 0}</span>
                        <button type="button" className="btn btn-link p-0 text-decoration-none fw-semibold" style={{ color: "var(--tm-ink)" }} onClick={() => navigate(`/memories/${memory.id}`)}>
                          Open →
                        </button>
                      </div>
                    </div>
                  </article>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default TravellerProfile;
