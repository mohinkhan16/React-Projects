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
import { registerUser } from "../services/BlogAxios";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    Name: "",
    Email: "",
    Password: "",
    Address: "",
    Phone: "",
    Role: "user",
  });
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const data = new FormData();

      Object.keys(form).forEach((key) => {
        data.append(key, form[key]);
      });

      if (image) {
        data.append("Profile_Pic", image);
      }

      await registerUser(data);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={11} lg={9}>
          <Card className="border-0 shadow-lg rounded-4 overflow-hidden">
            <Row className="g-0">
              {/* Left Branding Panel */}
              <Col
                md={5}
                className="bg-dark bg-gradient text-white p-4 p-lg-5 d-flex flex-column justify-content-center"
              >
                <Badge bg="primary" pill className="align-self-start mb-3 px-3 py-2">
                  Join MyBlog
                </Badge>
                <h2 className="fw-bold mb-3">Start Writing Today</h2>
                <p className="text-white-50 mb-0 small lh-lg">
                  Create your free account to publish articles, upload images,
                  and share your perspective with readers everywhere.
                </p>
              </Col>

              {/* Right Form Panel */}
              <Col md={7} className="bg-white p-4 p-lg-5">
                <h3 className="fw-bold mb-1">Create Account</h3>
                <p className="text-body-secondary small mb-4">
                  It only takes a minute to get started.
                </p>

                {error && (
                  <Alert variant="danger" className="rounded-3 py-2 small">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Row className="g-3">
                    {Object.keys(form)
                      .filter((key) => key !== "Role")
                      .map((key) => (
                        <Col
                          sm={key === "Name" || key === "Phone" ? 6 : 12}
                          key={key}
                        >
                          <FloatingLabel
                            controlId={`register-${key}`}
                            label={key}
                          >
                            <Form.Control
                              type={key === "Password" ? "password" : "text"}
                              name={key}
                              placeholder={key}
                              value={form[key]}
                              onChange={handleChange}
                              required
                            />
                          </FloatingLabel>
                        </Col>
                      ))}

                    <Col xs={12}>
                      <Form.Group controlId="registerProfilePic">
                        <Form.Label className="fw-semibold small">
                          Profile Picture
                        </Form.Label>
                        <Form.Control
                          type="file"
                          accept="image/*"
                          onChange={(e) => setImage(e.target.files[0])}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-100 rounded-pill fw-semibold shadow-sm mt-4"
                  >
                    Create Account
                  </Button>
                </Form>

                <p className="text-center text-body-secondary small mt-4 mb-0">
                  Already have account?{" "}
                  <Link
                    to="/login"
                    className="fw-semibold text-decoration-none"
                  >
                    Login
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

export default Register;
