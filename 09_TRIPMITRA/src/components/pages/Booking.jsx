
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { trips } from "../../data/Trip";

import {
    Container,
    Row,
    Col,
    Card,
    Form,
    Button,
    Badge,
    Stack
} from "react-bootstrap";

const theme = {
    ink: "#12343b",
    accent: "#f2a93b",
    light: "#f7f8f6"
};

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const trip = trips.find((t) => t.id === Number(id));

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        date: "",
        members: "1"
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const totalPrice = Number(trip?.price || 0) * Number(formData.members);

    const handleSubmit = (e) => {
        e.preventDefault();

        const bookingDetails = {
            tripName: trip.name,
            destination: trip.destination,
            ...formData,
            totalPrice
        };

        console.log("Booking Details:", bookingDetails);

        alert("Your booking request has been submitted!");
    };

    if (!trip) {
        return (
            <Container className="py-5 text-center">
                <h2>Trip Not Found</h2>
                <Button variant="dark" onClick={() => navigate("/trips")}>
                    Explore Trips
                </Button>
            </Container>
        );
    }

    return (
        <Container fluid className="py-5" style={{ backgroundColor: theme.light }}>
            <Container>

                {/* Header */}
                <div className="text-center mb-5">
                    <Badge
                        className="px-3 py-2 mb-3"
                        style={{
                            backgroundColor: "#fce8c6",
                            color: theme.ink
                        }}
                    >
                        YOUR JOURNEY STARTS HERE
                    </Badge>

                    <h1 className="display-5 fw-bold" style={{ color: theme.ink }}>
                        Let's Plan Your Next Escape.
                    </h1>

                    <p className="text-secondary">
                        Complete your details and get ready for an unforgettable journey.
                    </p>
                </div>

                {/* Booking Steps */}
                <Stack
                    direction="horizontal"
                    gap={3}
                    className="justify-content-center mb-4 flex-wrap"
                >
                    <Badge bg="dark" className="p-2 px-3">
                        01. Your Trip
                    </Badge>

                    <span className="text-secondary">━━━━</span>

                    <Badge
                        className="p-2 px-3"
                        style={{ backgroundColor: theme.accent, color: theme.ink }}
                    >
                        02. Your Details
                    </Badge>

                    <span className="text-secondary">━━━━</span>

                    <Badge bg="secondary" className="p-2 px-3">
                        03. Confirmation
                    </Badge>
                </Stack>

                {/* Main Booking Card */}
                <Card className="border-0 rounded-4 overflow-hidden shadow-lg">
                    <Row className="g-0">

                        {/* LEFT IMAGE SECTION */}
                        <Col lg={5}>
                            <div
                                className="position-relative h-100"
                                style={{ minHeight: "650px" }}
                            >
                                <Card.Img
                                    src={trip.image}
                                    alt={trip.name}
                                    className="w-100 h-100 rounded-0"
                                    style={{
                                        objectFit: "cover",
                                        position: "absolute",
                                        inset: 0
                                    }}
                                    onError={(e) => {
                                        e.currentTarget.src =
                                            "https://placehold.co/800x1000?text=Travel+Destination";
                                    }}
                                />

                                <div
                                    className="position-absolute top-0 start-0 w-100 h-100"
                                    style={{
                                        background: "linear-gradient(to bottom, rgba(0,0,0,0.05), rgba(0,0,0,0.85))"
                                    }}
                                />

                                <div className="position-absolute top-0 start-0 p-4">
                                    <Badge
                                        className="px-3 py-2"
                                        style={{
                                            backgroundColor: theme.accent,
                                            color: theme.ink
                                        }}
                                    >
                                        EXCLUSIVE TRIP
                                    </Badge>
                                </div>

                                <div className="position-absolute bottom-0 start-0 p-4 p-md-5 text-white w-100">

                                    <p className="fw-semibold mb-2" style={{ color: theme.accent }}>
                                        ✈ {trip.destination}
                                    </p>

                                    <h1 className="display-5 fw-bold mb-3">
                                        {trip.name}
                                    </h1>

                                    <p className="opacity-75">
                                        {trip.overview}
                                    </p>

                                    <hr className="border-light opacity-50" />

                                    <Row className="g-3">
                                        <Col xs={6}>
                                            <div className="small opacity-75">
                                                DURATION
                                            </div>
                                            <h6 className="fw-bold">
                                                {trip.duration}
                                            </h6>
                                        </Col>

                                        <Col xs={6}>
                                            <div className="small opacity-75">
                                                RATING
                                            </div>
                                            <h6 className="fw-bold">
                                                ★ {trip.rating}
                                            </h6>
                                        </Col>
                                    </Row>

                                    <hr className="border-light opacity-50" />

                                    <div className="small opacity-75">
                                        PRICE PER PERSON
                                    </div>

                                    <h2 className="fw-bold mb-0">
                                        ₹{Number(trip.price).toLocaleString("en-IN")}
                                    </h2>
                                </div>
                            </div>
                        </Col>

                        {/* RIGHT FORM SECTION */}
                        <Col lg={7}>
                            <Card.Body className="p-4 p-md-5">

                                <div className="mb-4">
                                    <h3 className="fw-bold" style={{ color: theme.ink }}>
                                        Your Booking Details
                                    </h3>

                                    <p className="text-secondary">
                                        Tell us a little about yourself.
                                    </p>
                                </div>

                                <Form onSubmit={handleSubmit}>

                                    <Form.Group className="mb-4">
                                        <Form.Label className="fw-semibold">
                                            Full Name
                                        </Form.Label>

                                        <Form.Control
                                            size="lg"
                                            type="text"
                                            name="name"
                                            placeholder="Enter your full name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Label className="fw-semibold">
                                            Email Address
                                        </Form.Label>

                                        <Form.Control
                                            size="lg"
                                            type="email"
                                            name="email"
                                            placeholder="example@gmail.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Label className="fw-semibold">
                                            Phone Number
                                        </Form.Label>

                                        <Form.Control
                                            size="lg"
                                            type="tel"
                                            name="phone"
                                            placeholder="Enter phone number"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            pattern="[0-9]{10}"
                                            maxLength={10}
                                        />
                                    </Form.Group>

                                    <Row className="g-3">
                                        <Col md={7}>
                                            <Form.Group className="mb-4">
                                                <Form.Label className="fw-semibold">
                                                    Travel Date
                                                </Form.Label>

                                                <Form.Control
                                                    size="lg"
                                                    type="date"
                                                    name="date"
                                                    min={new Date().toISOString().split("T")[0]}
                                                    value={formData.date}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </Form.Group>
                                        </Col>

                                        <Col md={5}>
                                            <Form.Group className="mb-4">
                                                <Form.Label className="fw-semibold">
                                                    Travellers
                                                </Form.Label>

                                                <Form.Select
                                                    size="lg"
                                                    name="members"
                                                    value={formData.members}
                                                    onChange={handleChange}
                                                >
                                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                                        <option key={n} value={n}>
                                                            {n} {n === 1 ? "Person" : "Persons"}
                                                        </option>
                                                    ))}
                                                </Form.Select>
                                            </Form.Group>
                                        </Col>
                                    </Row>

                                    {/* PRICE SUMMARY */}
                                    <Card
                                        className="border-0 rounded-4 p-3 mb-4"
                                        style={{ backgroundColor: "#f3f5f2" }}
                                    >
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-secondary">
                                                Price per person
                                            </span>

                                            <strong>
                                                ₹{Number(trip.price).toLocaleString("en-IN")}
                                            </strong>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-secondary">
                                                Travellers
                                            </span>

                                            <strong>{formData.members}</strong>
                                        </div>

                                        <hr />

                                        <div className="d-flex justify-content-between align-items-center">
                                            <h5 className="fw-bold mb-0">
                                                Total Amount
                                            </h5>

                                            <h4 className="fw-bold mb-0" style={{ color: theme.ink }}>
                                                ₹{totalPrice.toLocaleString("en-IN")}
                                            </h4>
                                        </div>
                                    </Card>

                                    {/* BUTTONS */}
                                    <Button
                                        type="submit"
                                        size="lg"
                                        className="w-100 py-3 fw-bold border-0 rounded-3"
                                        style={{
                                            backgroundColor: theme.accent,
                                            color: theme.ink
                                        }}
                                    >
                                        Confirm My Trip →
                                    </Button>

                                    <Button
                                        variant="link"
                                        className="w-100 mt-3 text-secondary text-decoration-none"
                                        onClick={() => navigate(-1)}
                                    >
                                        ← Back to Trip Details
                                    </Button>

                                    <p className="text-center text-secondary small mt-2 mb-0">
                                        🔒 Your information is kept private.
                                    </p>

                                </Form>
                            </Card.Body>
                        </Col>
                    </Row>
                </Card>
            </Container>
        </Container>
    );
};

export default Booking;
