import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Navbar as BsNavbar,
  Nav,
  Container,
  Button,
  Badge,
} from "react-bootstrap";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <BsNavbar
      bg="dark"
      data-bs-theme="dark"
      expand="lg"
      sticky="top"
      className="py-3 shadow border-bottom border-secondary border-opacity-25"
    >
      <Container>
        <BsNavbar.Brand
          as={Link}
          to="/"
          className="fw-bold fs-4 d-flex align-items-center gap-2"
        >
          <Badge bg="primary" pill className="fs-6 px-2 py-1">
            M
          </Badge>
          <span>
            My<span className="text-primary">Blog</span>
          </span>
        </BsNavbar.Brand>

        <BsNavbar.Toggle aria-controls="main-navbar-nav" />

        <BsNavbar.Collapse id="main-navbar-nav">
          <Nav className="ms-auto align-items-lg-center gap-2 mt-3 mt-lg-0">
            <Nav.Link
              as={Link}
              to="/"
              active={location.pathname === "/"}
              className="px-3 rounded-pill"
            >
              Home
            </Nav.Link>

            {token ? (
              <>
                <Nav.Link
                  as={Link}
                  to="/my-blogs"
                  active={location.pathname === "/my-blogs"}
                  className="px-3 rounded-pill"
                >
                  My Blogs
                </Nav.Link>

                <Button
                  as={Link}
                  to="/create"
                  variant="primary"
                  size="sm"
                  className="rounded-pill px-3 py-2 fw-semibold ms-lg-1"
                >
                  + Add Blog
                </Button>

                <Button
                  variant="outline-danger"
                  size="sm"
                  className="rounded-pill px-3 py-2 fw-semibold ms-lg-1"
                  onClick={logout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-light"
                  size="sm"
                  className="rounded-pill px-3 py-2 fw-semibold ms-lg-2"
                >
                  Login
                </Button>

                <Button
                  as={Link}
                  to="/register"
                  variant="primary"
                  size="sm"
                  className="rounded-pill px-3 py-2 fw-semibold"
                >
                  Register
                </Button>
              </>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}

export default Navbar;
