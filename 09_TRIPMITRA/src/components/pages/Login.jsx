import { useContext, useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Form,
  Button,
  Alert,
  Spinner,
  Modal,
} from "react-bootstrap";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { firebaseAuth, googleAuthProvider } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/authContextInstance";
import { syncUserProfile } from "../../services/userService";
import { getFirebaseErrorMessage } from "../../utils/format";

const SCENES = [
  {
    src: "https://images.pexels.com/photos/2166553/pexels-photo-2166553.jpeg?auto=compress&cs=tinysrgb&w=1600",
    place: "Ubud, Bali · Indonesia",
    quote: "Waking up before sunrise for moments that stay with you forever.",
  },
  {
    src: "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1600",
    place: "Kashmir Valley · India",
    quote: "Mirror lakes, quiet peaks, and slow mornings above the mist.",
  },
  {
    src: "https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&cs=tinysrgb&w=1600",
    place: "Paris · France",
    quote: "Get lost in golden avenues and leave with stories worth telling.",
  },
  {
    src: "https://images.pexels.com/photos/1000445/pexels-photo-1000445.jpeg?auto=compress&cs=tinysrgb&w=1600",
    place: "North Goa · India",
    quote: "The trips you talk about years later always start with one yes.",
  },
];

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useContext(AuthContext);

  const [sceneIdx, setSceneIdx] = useState(0);
  const [isLogin, setIsLogin] = useState(true);
  const [input, setInput] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const redirectTo = location.state?.from?.pathname || "/trips";

  if (!authLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (field, e) => {
    setError("");
    setInput((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setError("");
    setInfo("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || googleLoading) return;

    const email = input.email.trim();
    const password = input.password;

    if (!isLogin) {
      if (input.name.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (password !== input.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    setError("");
    setInfo("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(firebaseAuth, email, password);
      } else {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
        await updateProfile(cred.user, { displayName: input.name.trim() });
        try {
          await syncUserProfile(cred.user, { displayName: input.name.trim() });
        } catch {
          // Non-fatal
        }
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (submitting || googleLoading) return;
    setGoogleLoading(true);
    setError("");
    try {
      const cred = await signInWithPopup(firebaseAuth, googleAuthProvider);
      try {
        await syncUserProfile(cred.user);
      } catch {
        // Non-fatal
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    const email = resetEmail.trim();
    if (!email) {
      setResetMessage({ type: "danger", text: "Please enter your email address." });
      return;
    }

    setResetBusy(true);
    setResetMessage({ type: "", text: "" });
    try {
      await sendPasswordResetEmail(firebaseAuth, email);
      setResetMessage({
        type: "success",
        text: "Password reset link sent! Check your inbox and spam folder.",
      });
    } catch (err) {
      setResetMessage({
        type: "danger",
        text: getFirebaseErrorMessage(err),
      });
    } finally {
      setResetBusy(false);
    }
  };

  const activeScene = SCENES[sceneIdx];

  return (
    <section className="tm-auth-shell py-5">
      {/* Crossfading Full-Bleed Travel Photography */}
      {SCENES.map((scene, idx) => (
        <div
          key={scene.place}
          className={`tm-auth-bg-layer ${idx === sceneIdx ? "active" : ""}`}
          style={{ backgroundImage: `url(${scene.src})` }}
          aria-hidden="true"
        />
      ))}
      <div className="tm-auth-scrim" />

      <Container className="position-relative" style={{ zIndex: 5 }}>
        <Row className="align-items-center justify-content-between g-5">
          {/* Left Floating Editorial Story */}
          <Col lg={6} className="text-white d-none d-lg-block pe-lg-5">
            <span className="tm-auth-badge d-inline-flex align-items-center gap-2 mb-4">
              <span
                className="rounded-circle d-inline-block"
                style={{ width: 7, height: 7, backgroundColor: "var(--tm-accent)" }}
              />
              {activeScene.place}
            </span>

            <h1
              className="tm-serif fw-medium mb-4"
              style={{
                fontSize: "clamp(2.6rem, 4.6vw, 4.2rem)",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
              }}
            >
              Collect moments,
              <br />
              not things.
            </h1>

            <p
              className="fs-5 mb-4"
              style={{ maxWidth: 460, color: "rgba(250,248,245,0.82)", lineHeight: 1.65 }}
            >
              {activeScene.quote}
            </p>

            <div className="d-flex flex-wrap gap-2 mb-5">
              <span className="tm-auth-badge">16 Curated Routes</span>
              <span className="tm-auth-badge">Public Travel Journal</span>
              <span className="tm-auth-badge">Private Bookings</span>
            </div>

            {/* Interactive Scene Dots */}
            <div className="d-flex align-items-center gap-2">
              {SCENES.map((s, idx) => (
                <button
                  key={s.place}
                  type="button"
                  aria-label={`Show ${s.place}`}
                  className={`tm-auth-dot ${idx === sceneIdx ? "active" : ""}`}
                  onClick={() => setSceneIdx(idx)}
                />
              ))}
              <span className="small ms-2" style={{ color: "rgba(250,248,245,0.65)", letterSpacing: "0.1em" }}>
                0{sceneIdx + 1} / 0{SCENES.length}
              </span>
            </div>
          </Col>

          {/* Right Floating Frosted Passport Card */}
          <Col lg={5} md={8} className="mx-auto mx-lg-0 ms-lg-auto">
            <div className="tm-auth-card p-4 p-md-5">
              {/* Brand & Animated Pill Toggle */}
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="d-flex align-items-center gap-2">
                  <span className="tm-brand-icon" aria-hidden="true">✈</span>
                  <span className="fs-4 fw-bold" style={{ color: "var(--tm-ink)", fontFamily: "var(--tm-font-heading)", letterSpacing: "-0.03em" }}>
                    Trip<span style={{ color: "var(--tm-primary)" }}>Mitra</span>
                  </span>
                </div>

                <div className="tm-pill-switch">
                  <button
                    type="button"
                    className={`tm-pill-btn py-1 px-3 ${isLogin ? "active" : ""}`}
                    onClick={() => switchMode(true)}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    className={`tm-pill-btn py-1 px-3 ${!isLogin ? "active" : ""}`}
                    onClick={() => switchMode(false)}
                  >
                    Sign up
                  </button>
                </div>
              </div>

              <p className="tm-eyebrow mb-1">
                {isLogin ? "Traveller Access" : "New Explorer"}
              </p>
              <h2 className="tm-serif fs-2 fw-medium mb-1" style={{ color: "var(--tm-ink)" }}>
                {isLogin ? "Welcome back" : "Create your account"}
              </h2>
              <p className="small mb-4" style={{ color: "var(--tm-text-muted)" }}>
                {isLogin
                  ? "Sign in to manage bookings, wishlist & share memories."
                  : "Join the TripMitra community in less than a minute."}
              </p>

              {error && (
                <Alert variant="danger" dismissible onClose={() => setError("")} className="py-2 small rounded-3">
                  {error}
                </Alert>
              )}
              {info && (
                <Alert variant="success" dismissible onClose={() => setInfo("")} className="py-2 small rounded-3">
                  {info}
                </Alert>
              )}

              {/* Google Quick Continue */}
              <button
                type="button"
                className="tm-auth-google-btn w-100 mb-3"
                onClick={handleGoogle}
                disabled={submitting || googleLoading}
              >
                {googleLoading ? (
                  <>
                    <Spinner size="sm" animation="border" />
                    Connecting to Google...
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    Continue with Google
                  </>
                )}
              </button>

              <div className="d-flex align-items-center gap-3 my-3">
                <div className="flex-grow-1 tm-hairline-top" />
                <span className="small text-uppercase" style={{ fontSize: "0.68rem", letterSpacing: "0.12em", color: "var(--tm-text-muted)" }}>
                  or with email
                </span>
                <div className="flex-grow-1 tm-hairline-top" />
              </div>

              <Form onSubmit={handleSubmit}>
                {!isLogin && (
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold mb-1" style={{ color: "var(--tm-ink)" }}>
                      Full Name
                    </Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="e.g., Aarav Mehta"
                      value={input.name}
                      onChange={(e) => handleChange("name", e)}
                      className="tm-auth-input"
                      required
                    />
                  </Form.Group>
                )}

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold mb-1" style={{ color: "var(--tm-ink)" }}>
                    Email Address
                  </Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="you@example.com"
                    value={input.email}
                    onChange={(e) => handleChange("email", e)}
                    className="tm-auth-input"
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <Form.Label className="small fw-semibold mb-0" style={{ color: "var(--tm-ink)" }}>
                      Password
                    </Form.Label>
                    {isLogin && (
                      <button
                        type="button"
                        className="btn btn-link p-0 text-decoration-none fw-semibold"
                        style={{ color: "var(--tm-accent)", fontSize: "0.78rem" }}
                        onClick={() => {
                          setResetEmail(input.email);
                          setResetMessage({ type: "", text: "" });
                          setShowReset(true);
                        }}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={input.password}
                      onChange={(e) => handleChange("password", e)}
                      className="tm-auth-input pe-5"
                      required
                      minLength={isLogin ? 1 : 6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="btn btn-link text-decoration-none position-absolute top-50 end-0 translate-middle-y pe-3 small fw-semibold"
                      style={{ color: "var(--tm-text-muted)", fontSize: "0.76rem" }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </Form.Group>

                {!isLogin && (
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-semibold mb-1" style={{ color: "var(--tm-ink)" }}>
                      Confirm Password
                    </Form.Label>
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      placeholder="Repeat password"
                      value={input.confirmPassword}
                      onChange={(e) => handleChange("confirmPassword", e)}
                      className="tm-auth-input"
                      required
                    />
                  </Form.Group>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting || googleLoading}
                  className="w-100 tm-btn-primary rounded-pill py-2 mt-2"
                >
                  {submitting ? (
                    <>
                      <Spinner size="sm" animation="border" className="me-2" />
                      {isLogin ? "Signing in..." : "Creating account..."}
                    </>
                  ) : isLogin ? (
                    "Sign in to TripMitra →"
                  ) : (
                    "Create Free Account →"
                  )}
                </Button>
              </Form>

              <p className="text-center small mt-4 mb-0" style={{ color: "var(--tm-text-muted)" }}>
                {isLogin ? "New to TripMitra? " : "Already have an account? "}
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none fw-semibold small align-baseline"
                  style={{ color: "var(--tm-accent)" }}
                  onClick={() => switchMode(!isLogin)}
                >
                  {isLogin ? "Create an account" : "Sign in"}
                </button>
              </p>

              <div className="text-center mt-3 pt-3 tm-hairline-top" style={{ fontSize: "0.72rem", color: "var(--tm-text-muted)" }}>
                🔒 Protected by Firebase Authentication
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Forgot Password Modal */}
      <Modal show={showReset} onHide={() => !resetBusy && setShowReset(false)} centered>
        <Modal.Header closeButton={!resetBusy} className="border-0 pb-0">
          <Modal.Title className="tm-serif fs-4 fw-medium" style={{ color: "var(--tm-ink)" }}>
            Reset your password
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4">
          <p className="text-secondary small">
            Enter your registered email address and we will send a password reset link.
          </p>
          {resetMessage.text && (
            <Alert variant={resetMessage.type} className="py-2 small">
              {resetMessage.text}
            </Alert>
          )}
          <Form onSubmit={handlePasswordReset}>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Email Address</Form.Label>
              <Form.Control
                type="email"
                placeholder="you@example.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                className="tm-auth-input"
                required
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" className="rounded-pill px-3" onClick={() => setShowReset(false)} disabled={resetBusy}>
                Cancel
              </Button>
              <Button type="submit" className="tm-btn-primary rounded-pill px-4" disabled={resetBusy}>
                {resetBusy ? "Sending..." : "Send Link"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </section>
  );
};

export default Login;
