
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  getDocs,
  query,
  where
} from "firebase/firestore";

import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Spinner
} from "react-bootstrap";

import { firebaseDB, firebaseAuth } from "../../fireBase/fireBase";

const MyBooking = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const user = firebaseAuth.currentUser;

        if (!user) {
          navigate("/login");
          return;
        }

        const q = query(
          collection(firebaseDB, "bookings"),
          where("userId", "==", user.uid)
        );

        const snapshot = await getDocs(q);

        const bookingList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));

        setBookings(bookingList);

      } catch (error) {
        console.log("My Booking Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [navigate]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-2">Loading bookings...</p>
      </div>
    );
  }

  return (
    <Container className="py-5">

      <div className="text-center mb-5">
        <h1 className="fw-bold" style={{ color: "#12343b" }}>
          My Bookings
        </h1>
        <p className="text-secondary">
          Your travel bookings are all in one place.
        </p>
      </div>

      {bookings.length === 0 ? (

        <div className="text-center py-5">
          <h3 className="fw-bold">No Bookings Yet!</h3>

          <p className="text-secondary">
            You haven't booked any trips yet.
            Explore our destinations and plan your next journey.
          </p>

          <Button
            onClick={() => navigate("/trips")}
            style={{
              backgroundColor: "#12343b",
              border: "none"
            }}
          >
            Explore Trips
          </Button>
        </div>

      ) : (

        <Row className="g-4">
          {bookings.map((booking) => (

            <Col md={6} lg={4} key={booking.id}>
              <Card className="h-100 border-0 shadow-sm rounded-4">

                <Card.Body className="p-4">

                  <h4 className="fw-bold" style={{ color: "#12343b" }}>
                    {booking.tripName}
                  </h4>

                  <p className="text-secondary">
                    {booking.destination}
                  </p>

                  <hr />

                  <p>
                    <strong>Name:</strong> {booking.name}
                  </p>

                  <p>
                    <strong>Email:</strong> {booking.email}
                  </p>

                  <p>
                    <strong>Phone:</strong> {booking.phone}
                  </p>

                  <p>
                    <strong>Travel Date:</strong> {booking.date}
                  </p>

                  <p>
                    <strong>Travellers:</strong> {booking.members}
                  </p>

                  <hr />

                  <h5 className="fw-bold">
                    Total: ₹{Number(booking.totalPrice).toLocaleString("en-IN")}
                  </h5>

                  <p className="mb-0">
                    <strong>Status:</strong> {booking.status}
                  </p>

                </Card.Body>
              </Card>
            </Col>

          ))}
        </Row>

      )}

    </Container>
  );
};

export default MyBooking;
