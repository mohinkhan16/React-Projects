import { Container, Row, Col, Card, Button, Badge } from "react-bootstrap";
import { trips } from "../../data/Trip";
import { useNavigate } from "react-router-dom";

const Trips = () => {
  const navigate = useNavigate();

  return (
    <Container fluid className="py-5 px-lg-5 bg-light">
      <Container>
        <div className="text-center mb-5">
          <p className="text-uppercase text-secondary fw-semibold">
            Explore the world
          </p>

          <h1 className="fw-bold display-5">
            Find Your Next Adventure
          </h1>

          <p className="text-secondary">
            Discover amazing destinations and create unforgettable memories.
          </p>
        </div>

        <Row xs={1} sm={2} lg={3} className="g-4">
          {trips.map((t) => (
            <Col key={t.id}>
              <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="position-relative">
                  <Card.Img
                    variant="top"
                    src={t.image}
                    alt={t.name}
                    style={{ height: "250px", objectFit: "cover" }}
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/800x550?text=Travel+Destination";
                    }}
                  />

                  <Badge
                    bg="light"
                    text="dark"
                    className="position-absolute top-0 end-0 m-3 p-2"
                  >
                    ⭐ {t.rating}
                  </Badge>
                </div>

                <Card.Body className="d-flex flex-column p-4">
                  <div className="d-flex justify-content-between mb-2">
                    <small className="text-secondary">
                      📍 {t.destination}
                    </small>

                    <small className="text-secondary">
                      {t.duration}
                    </small>
                  </div>

                  <Card.Title className="fw-bold fs-4">
                    {t.name}
                  </Card.Title>

                  <Card.Text className="text-secondary flex-grow-1">
                    {t.overview}
                  </Card.Text>

                  <hr />

                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <small className="text-secondary">Starting from</small>
                      <h5 className="fw-bold mb-0">
                        ₹{Number(t.price).toLocaleString("en-IN")}
                      </h5>
                    </div>

                    <Button
                      variant="dark"
                      className="rounded-pill px-4"
                      onClick={() => navigate(`/trips/${t.id}`)}
                    >
                      Explore <span aria-hidden="true">→</span>
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </Container>
  );
};

export default Trips;