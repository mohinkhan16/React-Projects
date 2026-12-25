import { Container, Card, Badge, Button, Stack } from "react-bootstrap";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router-dom";

const ErrorPage = () => {
  const navigate = useNavigate();
  const error = useRouteError();

  const is404 = isRouteErrorResponse(error) && error.status === 404;
  const statusCode = isRouteErrorResponse(error) ? error.status : is404 ? 404 : "ERR";
  const heading = is404
    ? "This route doesn’t exist"
    : "Something took an unexpected detour";
  const description = is404
    ? "We couldn’t find the page you were looking for. Let’s get you back on track."
    : error?.statusText || error?.message || "An unexpected error occurred. Please try again.";

  return (
    <Container
      fluid
      className="min-vh-100 d-flex justify-content-center align-items-center p-3"
      style={{ backgroundColor: "var(--tm-pine)" }}
    >
      <Card
        className="border-0 rounded-4 overflow-hidden text-center w-100 shadow-lg"
        style={{ maxWidth: 480, backgroundColor: "var(--tm-canvas)" }}
      >
        <Card.Header
          className="border-0 py-3 d-flex justify-content-between align-items-center px-4"
          style={{ backgroundColor: "var(--tm-pine)", color: "#ffffff" }}
        >
          <span className="fw-bold fs-5">✈ TripMitra</span>
          <Badge bg="danger" pill>{is404 ? "Not Found" : "Error"}</Badge>
        </Card.Header>

        <Card.Body className="p-4 p-md-5">
          <div
            className="tm-serif display-1 fw-medium"
            style={{ color: "var(--tm-accent)" }}
          >
            {statusCode}
          </div>
          <h2 className="tm-serif fw-medium mb-2" style={{ color: "var(--tm-ink)" }}>{heading}</h2>
          <p className="mb-0" style={{ color: "var(--tm-text-muted)" }}>{description}</p>
        </Card.Body>

        <Card.Footer
          className="bg-transparent p-4 tm-perforation border-0"
        >
          <Stack direction="horizontal" gap={3} className="justify-content-center flex-wrap">
            <Button className="tm-btn-primary rounded-pill px-4" onClick={() => navigate("/trips")}>
              Explore trips
            </Button>
            <Button variant="outline-dark" className="rounded-pill px-4" onClick={() => navigate(-1)}>
              Go back
            </Button>
          </Stack>
        </Card.Footer>
      </Card>
    </Container>
  );
};

export default ErrorPage;
