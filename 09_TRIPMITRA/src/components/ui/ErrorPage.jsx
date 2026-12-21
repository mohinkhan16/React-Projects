import React from "react";
import { Container, Card, Badge, Button, Stack } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const ErrorPage = () => {
  const navigate = useNavigate();

  return (
    <Container
      fluid
      className="min-vh-100 d-flex justify-content-center align-items-center p-3"
      style={{ backgroundColor: "#12343b" }}
    >
      <Card
        className="border-0 rounded-4 overflow-hidden text-center w-100"
        style={{ maxWidth: 480 }}
      >
        <Card.Header
          className="border-0 py-3 d-flex justify-content-between align-items-center"
          style={{ backgroundColor: "#f2a93b", color: "#12343b" }}
        >
          <span className="fw-bold">✈ Trips</span>
          <Badge bg="danger">Cancelled</Badge>
        </Card.Header>

        <Card.Body className="p-4 p-md-5">
          <div
            className="display-1 fw-bold font-monospace"
            style={{ color: "#12343b" }}
          >
            404
          </div>
          <h2 className="fw-bold">This route doesn’t exist</h2>
          <p className="text-muted mb-0">
            We couldn’t find the page you were looking for. Let’s get you back on
            track.
          </p>
        </Card.Body>

        <Card.Footer
          className="bg-white p-4"
          style={{ borderTop: "2px dashed #12343b" }}
        >
          <Stack direction="horizontal" gap={3} className="justify-content-center">
            <Button variant="dark" onClick={() => navigate("/trips")}>
              Explore trips
            </Button>
            <Button variant="outline-dark" onClick={() => navigate(-1)}>
              Go back
            </Button>
          </Stack>
        </Card.Footer>
      </Card>
    </Container>
  );
};

export default ErrorPage;