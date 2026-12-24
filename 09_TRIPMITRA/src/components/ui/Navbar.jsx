
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Button from "react-bootstrap/Button";
import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { signOut } from "firebase/auth";
import { firebaseAuth } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/AuthContext";

function NavbarComponents() {
  const { user, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(firebaseAuth);
      navigate("/login");
    } catch (error) {
      console.log("Logout Error:", error);
    }
  };

  return (
    <Container fluid className="py-3" style={{ backgroundColor: "#f7f8f6" }}>
      <Container>
        <Navbar
          expand="lg"
          className="px-3 py-2 rounded-4 shadow-sm"
          style={{ backgroundColor: "#ffffff" }}
        >
          <Navbar.Brand
            as={NavLink}
            to="/"
            className="fw-bold fs-5 me-4"
            style={{ color: "#12343b" }}
          >
            Trip<span style={{ color: "#f2a93b" }}>Mitra.</span>
          </Navbar.Brand>

          <Navbar.Toggle
            aria-controls="trip-navbar"
            className="border-0 shadow-none"
          />

          <Navbar.Collapse id="trip-navbar">
            <Nav className="mx-auto align-items-lg-center">
              <Nav.Link
                as={NavLink}
                to="/"
                end
                className="rounded-pill px-3 py-2 fw-semibold"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? "#12343b" : "transparent",
                  color: isActive ? "#ffffff" : "#12343b",
                })}
              >
                Home
              </Nav.Link>

              <Nav.Link
                as={NavLink}
                to="/trips"
                className="fw-semibold px-3 py-2"
                style={({ isActive }) => ({
                  color: isActive ? "#f2a93b" : "#12343b",
                })}
              >
                Destinations
              </Nav.Link>

              {!loading && (
                user ? (
                  <>
                    <Nav.Link
                      as={NavLink}
                      to="/my-bookings"
                      className="fw-semibold px-3 py-2"
                      style={({ isActive }) => ({
                        color: isActive ? "#f2a93b" : "#12343b",
                      })}
                    >
                      My Bookings
                    </Nav.Link>

                    <Button
                      className="rounded-pill px-3 py-2 fw-semibold ms-lg-2 border-0"
                      onClick={handleLogout}
                      style={{
                        backgroundColor: "#12343b",
                        color: "#ffffff",
                      }}
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <Nav.Link
                    as={NavLink}
                    to="/login"
                    className="fw-semibold px-3 py-2"
                    style={({ isActive }) => ({
                      color: isActive ? "#f2a93b" : "#12343b",
                    })}
                  >
                    Login
                  </Nav.Link>
                )
              )}
            </Nav>

            <Button
              as={NavLink}
              to="/trips"
              className="rounded-pill px-3 py-2 fw-bold border-0"
              style={{
                backgroundColor: "#f2a93b",
                color: "#12343b",
              }}
            >
              Plan Your Trip ↗
            </Button>
          </Navbar.Collapse>
        </Navbar>
      </Container>
    </Container>
  );
}

export default NavbarComponents;
