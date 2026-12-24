import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  FloatingLabel,
  Badge,
} from "react-bootstrap";
import { loginUser } from "../services/BlogAxios";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    Email: "",
    Password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await loginUser(form);
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={10} lg={8}>
          <Card className="border-0 shadow-lg rounded-4 overflow-hidden">
            <Row className="g-0">
              {/* Left Welcome Panel */}
              <Col
                md={5}
                className="bg-dark bg-gradient text-white p-4 p-lg-5 d-flex flex-column justify-content-center"
              >
                <Badge bg="primary" pill className="align-self-start mb-3 px-3 py-2">
                  MyBlog
                </Badge>
                <h2 className="fw-bold mb-3">Welcome Back!</h2>
                <p className="text-white-50 mb-0 small lh-lg">
                  Sign in to write new stories, edit your published blogs, and
                  manage everything from your dashboard.
                </p>
              </Col>

              {/* Right Form Panel */}
              <Col md={7} className="bg-white p-4 p-lg-5">
                <h3 className="fw-bold mb-1">Login</h3>
                <p className="text-body-secondary small mb-4">
                  Enter your credentials to access your account.
                </p>

                {error && (
                  <Alert variant="danger" className="rounded-3 py-2 small">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <FloatingLabel
                    controlId="loginEmail"
                    label="Email address"
                    className="mb-3"
                  >
                    <Form.Control
                      type="email"
                      name="Email"
                      placeholder="name@example.com"
                      value={form.Email}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <FloatingLabel
                    controlId="loginPassword"
                    label="Password"
                    className="mb-4"
                  >
                    <Form.Control
                      type="password"
                      name="Password"
                      placeholder="Password"
                      value={form.Password}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-100 rounded-pill fw-semibold shadow-sm"
                  >
                    Sign In
                  </Button>
                </Form>

                <p className="text-center text-body-secondary small mt-4 mb-0">
                  Don't have account?{" "}
                  <Link
                    to="/register"
                    className="fw-semibold text-decoration-none"
                  >
                    Register
                  </Link>
                </p>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Login;
