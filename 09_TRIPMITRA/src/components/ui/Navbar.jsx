import { useContext, useEffect, useState } from "react";
import { Container, Nav, Navbar, Button, Badge, NavDropdown } from "react-bootstrap";
import { NavLink, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { firebaseAuth } from "../../fireBase/fireBase";
import { AuthContext } from "../../context/authContextInstance";
import { WishlistContext } from "../../context/wishlistContextInstance";

function NavbarComponents() {
  const { user, profile, isAdmin, loading } = useContext(AuthContext);
  const { items: wishlistItems } = useContext(WishlistContext);
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setExpanded(false);

  const handleLogout = async () => {
    try {
      closeMenu();
      await signOut(firebaseAuth);
      navigate("/login");
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const displayName =
    profile?.displayName ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Account";

  return (
    <div className={`tm-navbar-wrap ${scrolled ? "is-scrolled" : ""}`}>
      <Container>
        <Navbar
          expand="lg"
          expanded={expanded}
          onToggle={(val) => setExpanded(val)}
          className="py-3"
        >
          <Navbar.Brand
            as={NavLink}
            to="/"
            onClick={closeMenu}
            className="tm-brand me-4 d-flex align-items-center gap-2"
          >
            <span className="tm-brand-icon" aria-hidden="true">✈</span>
            <span>
              Trip<span style={{ color: "var(--tm-primary)" }}>Mitra</span>
            </span>
          </Navbar.Brand>

          <Navbar.Toggle
            aria-controls="trip-navbar"
            className="border-0 shadow-none"
          />

          <Navbar.Collapse id="trip-navbar">
            <Nav className="mx-auto align-items-lg-center">
              <Nav.Link as={NavLink} to="/" end onClick={closeMenu} className="tm-nav-link">
                Home
              </Nav.Link>
              <Nav.Link as={NavLink} to="/trips" onClick={closeMenu} className="tm-nav-link">
                Destinations
              </Nav.Link>
              <NavDropdown
                title={
                  <span className="tm-nav-link px-0 mx-0 d-inline-flex align-items-center gap-1">
                    <span aria-hidden="true">📸</span> Travel Memories
                  </span>
                }
                id="memories-nav-dropdown"
                className="mx-lg-2"
              >
                <NavDropdown.Item as={NavLink} to="/memories" onClick={closeMenu}>
                  Explore Memories
                </NavDropdown.Item>
                <NavDropdown.Item
                  onClick={() => {
                    closeMenu();
                    navigate(user ? "/memories?compose=1" : "/login", {
                      state: user ? undefined : { from: { pathname: "/memories?compose=1" } },
                    });
                  }}
                >
                  Create Memory
                </NavDropdown.Item>
                {user && (
                  <>
                    <NavDropdown.Divider />
                    <NavDropdown.Item as={NavLink} to="/my-memories" onClick={closeMenu}>
                      My Travel Posts
                    </NavDropdown.Item>
                    <NavDropdown.Item as={NavLink} to={`/traveller/${user.uid}`} onClick={closeMenu}>
                      Public Traveller Profile
                    </NavDropdown.Item>
                  </>
                )}
              </NavDropdown>
              {!loading && user && (
                <>
                  <Nav.Link as={NavLink} to="/my-bookings" onClick={closeMenu} className="tm-nav-link">
                    Bookings
                  </Nav.Link>
                  <Nav.Link as={NavLink} to="/wishlist" onClick={closeMenu} className="tm-nav-link d-inline-flex align-items-center gap-1">
                    Wishlist
                    {wishlistItems.length > 0 && (
                      <Badge
                        pill
                        style={{
                          backgroundColor: "var(--tm-accent)",
                          color: "#fff",
                          fontSize: "0.68rem",
                        }}
                      >
                        {wishlistItems.length}
                      </Badge>
                    )}
                  </Nav.Link>
                  {isAdmin && (
                    <Nav.Link as={NavLink} to="/admin" onClick={closeMenu} className="tm-nav-link">
                      Admin
                    </Nav.Link>
                  )}
                </>
              )}
            </Nav>

            <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-3 mt-3 mt-lg-0">
              {!loading && user ? (
                <NavDropdown
                  align="end"
                  title={
                    <span className="small fw-semibold" style={{ color: "var(--tm-ink)" }}>
                      {displayName}
                    </span>
                  }
                  id="user-menu-dropdown"
                >
                  <NavDropdown.Item as={NavLink} to="/profile" onClick={closeMenu}>
                    Account Profile
                  </NavDropdown.Item>
                  <NavDropdown.Item as={NavLink} to={`/traveller/${user.uid}`} onClick={closeMenu}>
                    Public Travel Profile
                  </NavDropdown.Item>
                  <NavDropdown.Item as={NavLink} to="/my-memories" onClick={closeMenu}>
                    My Travel Posts
                  </NavDropdown.Item>
                  <NavDropdown.Item as={NavLink} to="/my-bookings" onClick={closeMenu}>
                    My Bookings
                  </NavDropdown.Item>
                  <NavDropdown.Item as={NavLink} to="/wishlist" onClick={closeMenu}>
                    Saved Wishlist
                  </NavDropdown.Item>
                  {isAdmin && (
                    <NavDropdown.Item as={NavLink} to="/admin" onClick={closeMenu}>
                      Admin Dashboard
                    </NavDropdown.Item>
                  )}
                  <NavDropdown.Divider />
                  <NavDropdown.Item onClick={handleLogout} className="text-danger">
                    Sign out
                  </NavDropdown.Item>
                </NavDropdown>
              ) : (
                !loading && (
                  <Nav.Link
                    as={NavLink}
                    to="/login"
                    onClick={closeMenu}
                    className="small fw-semibold"
                    style={{ color: "var(--tm-ink)" }}
                  >
                    Sign in
                  </Nav.Link>
                )
              )}

              <Button
                as={NavLink}
                to="/trips"
                onClick={closeMenu}
                className="tm-btn-accent rounded-pill px-4 py-2 text-nowrap"
                size="sm"
              >
                Explore Trips ↗
              </Button>
            </div>
          </Navbar.Collapse>
        </Navbar>
      </Container>
    </div>
  );
}

export default NavbarComponents;
