import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { trips } from "../../data/Trip";
import { useNavigate } from "react-router-dom";

const Trips = () => {

  const navigate = useNavigate()

  return (
    <Container className="mt-2">
      <Row xs={1} sm={2} md={3} lg={4} className="mt-1 g-4">
        {trips.map((t) => {
          return (
            <>
              <Col>
                <Card className="shadow-lg rounded-5" style={{ height: "420px" }} >
                  <Card.Img variant="top" src={t.image} className="rounded-5" style={{ height: "250px" }} />
                  <Card.Body className="text-center">
                    <Card.Title>{t.name}</Card.Title>
                    <Card.Text>{t.overview}</Card.Text>
                    <Button variant="primary" onClick={() => navigate(`/trips/${t.id}`)} >view details</Button>
                  </Card.Body>
                </Card>
              </Col>
            </>
          );
        })}
      </Row>
    </Container>
  );
};

export default Trips;