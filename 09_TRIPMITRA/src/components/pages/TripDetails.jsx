import { useNavigate, useParams } from "react-router-dom";
import { trips } from "../../data/Trip";
import {
  Container,
  Row,
  Col,
  Card,
  Image,
  Badge,
  ListGroup,
  Accordion,
  Button,
} from "react-bootstrap";

const TripDetails = () => {
  const { id } = useParams();

  const trip = trips.find((t) => t.id === Number(id));

  const navigate = useNavigate();

  return (
    <>
      <Container>
        <Row className="mt-4">
          <Col>
            <Card className="shadow-lg rounded-5">
              <Image
                src={trip.image}
                alt={trip.name}
                className="rounded-5"
                style={{ height: "500px", objectFit: "cover" }}
              ></Image>
            </Card>
          </Col>
        </Row>

        <Row>
          <Col lg={8}>
            <h1 className="mt-3">{trip.name}</h1>
            <h5 className="text-secondary">{trip.destination}</h5>

            <div className="d-flex gap-2">
              <Badge>₹{trip.price} </Badge>
              <Badge bg="secondary">{trip.duration}</Badge>
              <Badge bg="success">{trip.rating}</Badge>
              <Badge bg="warning">{trip.difficulty}</Badge>
            </div>

            <Card className="mt-3 p-3 shadow">
              <h5>Overview</h5>
              <h6>{trip.overview}</h6>
            </Card>

            <Card className="mt-3 p-3 shadow">
              <h5>Highlights</h5>

              <ListGroup variant="flush" className="mt-3">
                {trip.highlights.map((t) => {
                  return <ListGroup.Item className="">{t}</ListGroup.Item>;
                })}
              </ListGroup>
            </Card>

            <Card className="mt-3 p-3 shadow">
              <h5>Itinerary</h5>

              <Accordion flush>
                {trip.itinerary.map((t, index) => {
                  return (
                    <Accordion.Item eventKey={index} key={index}>
                      <Accordion.Header>
                        Day-{index + 1} - {t.title}{" "}
                      </Accordion.Header>
                      <Accordion.Body>{t.description}</Accordion.Body>
                    </Accordion.Item>
                  );
                })}
              </Accordion>
            </Card>

            <Row>
              <Col lg={6}>
                <Card className="mt-3 p-3 shadow">
                  <h6>Inclusion</h6>
                  <ListGroup variant="flush">
                    {trip.inclusions.map((t) => {
                      return <ListGroup.Item>✅ {t}</ListGroup.Item>;
                    })}
                  </ListGroup>
                </Card>
              </Col>
              <Col lg={6}>
                <Card className="mt-3 p-3 shadow">
                  <h6>Exclusions</h6>
                  <ListGroup variant="flush">
                    {trip.exclusions.map((t) => {
                      return <ListGroup.Item> ❌ {t}</ListGroup.Item>;
                    })}
                  </ListGroup>
                </Card>
              </Col>
            </Row>

            <Card className="mt-3 p-3 shadow">
              <h5>Best time to visit</h5>
              <h6>{trip.bestTimeToVisit}</h6>
            </Card>

            <Button
              className="mt-3 mb-5"
              variant="outline-secondary"
              onClick={() => navigate(-1)}
            >
              Back to trips
            </Button>
          </Col>

          <Col lg={4} className="mt-5">
            <Card className="mt-2 p-3 shadow sticky-top" style={{ top: "80px" }} >
              <h3>₹ {trip.price} </h3>

              <h5 className="mb-3">{trip.duration}</h5>

              <div className="d-grid gap-2">
                <Button variant="outline-success">Book now</Button>
                <Button variant="outline-secondary">Inquiry now </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default TripDetails;