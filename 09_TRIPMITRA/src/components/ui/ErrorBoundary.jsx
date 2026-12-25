import { Component } from "react";
import { Container, Card, Button } from "react-bootstrap";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("TripMitra ErrorBoundary:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: "" });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container
          fluid
          className="min-vh-100 d-flex justify-content-center align-items-center p-3"
          style={{ backgroundColor: "var(--tm-ink)" }}
        >
          <Card className="border-0 rounded-4 shadow-lg text-center p-4 p-md-5" style={{ maxWidth: 480 }}>
            <div className="fs-1 mb-3">⚠️</div>
            <h2 className="fw-bold mb-2" style={{ color: "var(--tm-ink)" }}>
              Something went wrong
            </h2>
            <p className="text-secondary mb-4">{this.state.errorMessage}</p>
            <div className="d-flex justify-content-center gap-2">
              <Button className="tm-btn-accent rounded-pill px-4" onClick={this.handleReload}>
                Go Home
              </Button>
              <Button variant="outline-dark" className="rounded-pill px-4" onClick={() => window.location.reload()}>
                Reload Page
              </Button>
            </div>
          </Card>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
