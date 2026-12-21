import React, { useState } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  FloatingLabel,
  Form,
  Button,
  Nav,
} from "react-bootstrap";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { firebaseAuth, googleAuthProvider } from "../../fireBase/fireBase";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [login, setLogin] = useState(true);
  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const handleChange = (field, e) => {
    setInput((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (login) {
      const result = await signInWithEmailAndPassword(
        firebaseAuth,
        input.email,
        input.password
      );
      console.log("login", result);
    } else {
      const result = await createUserWithEmailAndPassword(
        firebaseAuth,
        input.email,
        input.password
      );
      console.log("sign up", result);
    }

    navigate("/trips");
  };

  const handleGoogle = async () => {
    const result = await signInWithPopup(firebaseAuth, googleAuthProvider);
    console.log("login google", result);
    navigate("/trips");
  };

  const ink = "#12343b";
  const accent = "#f2a93b";

  return (
    <Container
      fluid
      className="min-vh-100 d-flex align-items-center py-4"
      style={{ backgroundColor: "#e8eef0" }}
    >
      <Container>
        <Card className="border-0 rounded-4 shadow-lg overflow-hidden">
          <Row className="g-0">
            <Col
              lg={5}
              className="text-white p-4 p-md-5 d-flex flex-column justify-content-between"
              style={{ backgroundColor: ink }}
            >
              <div>
                <div className="fw-bold fs-5" style={{ color: accent }}>
                  ✈ Trips
                </div>
                <h1 className="display-5 fw-bold mt-4">
                  Your next journey starts here.
                </h1>
              </div>

              <div className="mt-5">
                <div className="d-flex align-items-center">
                  <div className="display-6 fw-bold">YOU</div>
                  <div
                    className="flex-grow-1 mx-3"
                    style={{ borderTop: `2px dashed ${accent}` }}
                  />
                  <span className="fs-3" style={{ color: accent }}>
                    ✈
                  </span>
                  <div
                    className="flex-grow-1 mx-3"
                    style={{ borderTop: `2px dashed ${accent}` }}
                  />
                  <div className="display-6 fw-bold">GO</div>
                </div>
                <div className="d-flex justify-content-between opacity-75 small">
                  <span>Right where you are</span>
                  <span>Anywhere you want</span>
                </div>
              </div>
            </Col>

            <Col lg={7} className="bg-white p-4 p-md-5">
              <Nav
                variant="underline"
                activeKey={login ? "login" : "signup"}
                onSelect={(key) => setLogin(key === "login")}
                className="mb-4 fs-5"
              >
                <Nav.Item>
                  <Nav.Link eventKey="login" className="text-dark">
                    Login
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="signup" className="text-dark">
                    Sign up
                  </Nav.Link>
                </Nav.Item>
              </Nav>

              <h3 className="fw-bold mb-4" style={{ color: ink }}>
                {login ? "Welcome back, traveller" : "Get your boarding pass"}
              </h3>

              <Form onSubmit={handleSubmit}>
                <FloatingLabel
                  controlId="floatingInput"
                  label="Email address"
                  className="mb-3"
                >
                  <Form.Control
                    type="email"
                    placeholder="name@example.com"
                    value={input.email}
                    onChange={(e) => handleChange("email", e)}
                    className="border-0 border-bottom border-2 rounded-0"
                    required
                  />
                </FloatingLabel>

                <FloatingLabel
                  controlId="floatingPassword"
                  label="Password"
                  className="mb-4"
                >
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    value={input.password}
                    onChange={(e) => handleChange("password", e)}
                    className="border-0 border-bottom border-2 rounded-0"
                    required
                  />
                </FloatingLabel>

                <Row className="g-3">
                  <Col sm={6} className="d-grid">
                    <Button
                      type="submit"
                      size="lg"
                      className="border-0 fw-bold"
                      style={{ backgroundColor: accent, color: ink }}
                    >
                      {login ? "Login" : "Sign up"}
                    </Button>
                  </Col>
                  <Col sm={6} className="d-grid">
                    <Button
                      variant="outline-dark"
                      size="lg"
                      type="button"
                      onClick={handleGoogle}
                    >
                      Google
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Col>
          </Row>
        </Card>
      </Container>
    </Container>
  );
};

export default Login;