import { useNavigate, useParams } from "react-router-dom";
import { trips } from "../../data/Trip";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  ListGroup,
  Accordion,
  Button,
  Tabs,
  Tab,
  Stack,
} from "react-bootstrap";

const theme = { ink: "#12343b", accent: "#f2a93b" };

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const trip = trips.find((t) => t.id === Number(id));

  if (!trip) {
    return (
      <Container className="text-center py-5">
        <h2 className="mb-3">Trip not found</h2>
        <Button variant="dark" onClick={() => navigate("/trips")}>
          Explore trips
        </Button>
      </Container>
    );
  }

  const price = `₹${trip.price.toLocaleString("en-IN")}`;

  const facts = [
    { label: "Duration", value: trip.duration },
    { label: "Difficulty", value: trip.difficulty },
    { label: "Rating", value: `★ ${trip.rating}` },
    { label: "Best time", value: trip.bestTimeToVisit },
  ];

  const lists = [
    { title: "Included", items: trip.inclusions, icon: "✓", color: "text-success" },
    { title: "Not included", items: trip.exclusions, icon: "✕", color: "text-danger" },
  ];

  return (
    <Container className="py-4">
      <Button
        variant="link"
        className="text-dark text-decoration-none px-0 mb-2"
        onClick={() => navigate(-1)}
      >
        ← Back to trips
      </Button>

      <Card className="border-0 rounded-4 overflow-hidden shadow">
        <Card.Img
          src={trip.image}
          alt={trip.name}
          className="rounded-0 object-fit-cover"
          style={{ height: "55vh", minHeight: 280 }}
        />
        <Card.Body
          className="text-white p-4"
          style={{ backgroundColor: theme.ink }}
        >
          <div className="fw-semibold" style={{ color: theme.accent }}>
            ✈ {trip.destination}
          </div>
          <h1 className="fw-bold mb-4">{trip.name}</h1>
          <Row className="g-3">
            {facts.map((fact) => (
              <Col xs={6} md={3} key={fact.label}>
                <div className="small opacity-75">{fact.label}</div>
                <div className="fw-bold">{fact.value}</div>
              </Col>
            ))}
          </Row>
        </Card.Body>
      </Card>

      <Row className="g-4 mt-1">
        <Col lg={8}>
          <Tabs defaultActiveKey="overview" variant="underline" className="mb-4">
            <Tab eventKey="overview" title="Overview">
              <p className="lead">{trip.overview}</p>
              <Stack direction="horizontal" gap={2} className="flex-wrap">
                {trip.highlights.map((item) => (
                  <Badge
                    key={item}
                    pill
                    bg="light"
                    text="dark"
                    className="border fs-6 fw-normal py-2 px-3"
                  >
                    {item}
                  </Badge>
                ))}
              </Stack>
            </Tab>

            <Tab eventKey="itinerary" title="Itinerary">
              <Accordion flush defaultActiveKey={String(trip.itinerary[0]?.day)}>
                {trip.itinerary.map((step) => (
                  <Accordion.Item eventKey={String(step.day)} key={step.day}>
                    <Accordion.Header>
                      <Badge bg="dark" className="me-3">
                        Day {step.day}
                      </Badge>
                      {step.title}
                    </Accordion.Header>
                    <Accordion.Body>{step.description}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Tab>

            <Tab eventKey="included" title="What’s included">
              <Row className="g-3">
                {lists.map((list) => (
                  <Col md={6} key={list.title}>
                    <Card className="h-100 rounded-4">
                      <Card.Body>
                        <Card.Title>{list.title}</Card.Title>
                        <ListGroup variant="flush">
                          {list.items.map((item) => (
                            <ListGroup.Item key={item} className="px-0">
                              <span className={`${list.color} fw-bold me-2`}>
                                {list.icon}
                              </span>
                              {item}
                            </ListGroup.Item>
                          ))}
                        </ListGroup>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Tab>
          </Tabs>
        </Col>

        <Col lg={4}>
          <Card className="rounded-4 shadow sticky-top" style={{ top: 80 }}>
            <Card.Body className="p-4">
              <div className="text-muted small">Price per person</div>
              <h2 className="fw-bold mb-0">{price}</h2>
              <div className="text-muted">{trip.duration}</div>
              <hr style={{ borderTop: `2px dashed ${theme.ink}` }} />
              <div className="d-grid gap-2">
                <Button
                  size="lg"
                  className="border-0 fw-bold"
                  style={{ backgroundColor: theme.accent, color: theme.ink }}
                  onClick={()=>navigate(`/booking/${trip.id}`)}
                >
                  Book now
                </Button>
                <Button variant="outline-dark">Send inquiry</Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default TripDetails;