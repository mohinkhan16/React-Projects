import { useContext, useMemo, useState } from "react";
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from "react-bootstrap";
import { trips } from "../../data/Trip";
import { AuthContext } from "../../context/authContextInstance";
import { isBackendConfigured, postApi } from "../../services/apiClient";
import { parseDurationDays } from "../../utils/format";
import SectionHeading from "../ui/SectionHeading";
import TripCard from "../ui/TripCard";

const AiAssistant = () => {
  const { user } = useContext(AuthContext);

  const [budget, setBudget] = useState("50000");
  const [days, setDays] = useState("6");
  const [category, setCategory] = useState("All");
  const [question, setQuestion] = useState("");

  const [busy, setBusy] = useState(false);
  const [aiReply, setAiReply] = useState("");
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  // Honest real-data catalog matching based on user's budget/duration/category
  const matchingCatalog = useMemo(() => {
    const maxBudget = Number(budget || 999999);
    const maxDays = Number(days || 30);
    return trips
      .filter((t) => {
        const withinBudget = Number(t.price) <= maxBudget;
        const withinDays = parseDurationDays(t.duration) <= maxDays + 1;
        const matchesCat = category === "All" || t.category === category;
        return withinBudget && withinDays && matchesCat;
      })
      .sort((a, b) => Number(b.rating) - Number(a.rating))
      .slice(0, 6);
  }, [budget, days, category]);

  const handleAskAi = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatusMsg({ type: "", text: "" });
    setAiReply("");

    const promptText =
      question.trim() ||
      `Suggest a ${days}-day ${category === "All" ? "domestic or international" : category} travel plan under ₹${Number(budget).toLocaleString("en-IN")} per person.`;

    try {
      const token = user ? await user.getIdToken() : null;
      const res = await postApi(
        "/api/assistant/plan",
        {
          prompt: promptText,
          budget: Number(budget),
          durationDays: Number(days),
          category,
        },
        token
      );

      if (!res.configured) {
        setStatusMsg({
          type: "info",
          text: "AI Travel Assistant backend is not configured yet. Deploy the server endpoint (POST /api/assistant/plan) with your private AI API key (never in frontend .env) and set VITE_API_BASE_URL. Below are real matching packages from our TripMitra catalog.",
        });
        return;
      }

      if (!res.ok) {
        setStatusMsg({ type: "danger", text: res.error || "AI assistant request failed." });
        return;
      }

      setAiReply(res.data?.reply || "No response received from AI backend.");
    } catch (err) {
      setStatusMsg({ type: "danger", text: err?.message || "Unexpected error." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container className="py-5">
      <SectionHeading
        eyebrow="Smart Trip Planning"
        title="AI Travel Assistant"
        subtitle="Set your budget, trip length, and questions to find matching packages or generate a personalized plan."
      />

      <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
          <h5 className="fw-bold mb-0" style={{ color: "var(--tm-ink)" }}>
            Plan Your Ideal Trip
          </h5>
          <Badge bg={isBackendConfigured ? "success" : "secondary"} pill className="px-3 py-2">
            {isBackendConfigured ? "Backend Connected" : "Catalog Matcher Mode (AI Backend Required)"}
          </Badge>
        </div>

        <Form onSubmit={handleAskAi}>
          <Row className="g-3 mb-3">
            <Col md={4}>
              <Form.Label className="small fw-semibold">Max Budget / Person (₹)</Form.Label>
              <Form.Select value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="25000">Up to ₹25,000</option>
                <option value="40000">Up to ₹40,000</option>
                <option value="60000">Up to ₹60,000</option>
                <option value="100000">Up to ₹1,00,000</option>
                <option value="200000">Any Budget</option>
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Label className="small fw-semibold">Preferred Duration</Form.Label>
              <Form.Select value={days} onChange={(e) => setDays(e.target.value)}>
                <option value="4">4 Days</option>
                <option value="5">5 Days</option>
                <option value="6">6 Days</option>
                <option value="7">7+ Days</option>
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Label className="small fw-semibold">Region</Form.Label>
              <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="All">Domestic &amp; International</option>
                <option value="Domestic">India (Domestic)</option>
                <option value="International">International</option>
              </Form.Select>
            </Col>
            <Col xs={12}>
              <Form.Label className="small fw-semibold">Ask a Travel Question</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="e.g., Suggest a peaceful mountain trip in May for a couple with sightseeing and local food..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </Col>
          </Row>

          <Button type="submit" className="tm-btn-accent border-0 rounded-pill px-4" disabled={busy}>
            {busy ? "Asking AI Backend..." : "Generate AI Travel Plan ✨"}
          </Button>
        </Form>

        {statusMsg.text && (
          <Alert variant={statusMsg.type} className="mt-4 mb-0 small">
            {statusMsg.text}
          </Alert>
        )}

        {aiReply && (
          <Card className="border-0 bg-light rounded-4 p-4 mt-4">
            <h6 className="fw-bold mb-2" style={{ color: "var(--tm-ink)" }}>
              AI Recommendation
            </h6>
            <div style={{ whiteSpace: "pre-wrap" }} className="small text-secondary mb-0">
              {aiReply}
            </div>
          </Card>
        )}
      </Card>

      {/* Honest real catalog recommendations */}
      <div className="mt-5">
        <h4 className="fw-bold mb-3" style={{ color: "var(--tm-ink)" }}>
          Matching Packages from Our Catalog ({matchingCatalog.length})
        </h4>
        {matchingCatalog.length === 0 ? (
          <Alert variant="light" className="border rounded-4 small">
            No packages match that exact combination. Try increasing your budget or duration.
          </Alert>
        ) : (
          <Row xs={1} md={2} lg={3} className="g-4">
            {matchingCatalog.map((t) => (
              <Col key={t.id}>
                <TripCard trip={t} />
              </Col>
            ))}
          </Row>
        )}
      </div>
    </Container>
  );
};

export default AiAssistant;
