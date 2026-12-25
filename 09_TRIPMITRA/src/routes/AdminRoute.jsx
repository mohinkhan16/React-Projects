import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Container, Card, Button } from "react-bootstrap";
import { AuthContext } from "../context/authContextInstance";
import Loading from "../components/ui/LoadingPage";

const AdminRoute = () => {
  const { user, isAdmin, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return <Loading />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <Container className="py-5">
        <Card className="border-0 shadow-sm rounded-4 text-center p-4 p-md-5 mx-auto" style={{ maxWidth: 520 }}>
          <div className="fs-1 mb-3">🔒</div>
          <h2 className="fw-bold mb-2" style={{ color: "var(--tm-ink)" }}>
            Admin Access Required
          </h2>
          <p className="text-secondary mb-4">
            This area is restricted to authorized TripMitra administrators. Admin
            privileges are verified via Firebase custom claims or protected role
            records enforced by Firestore security rules.
          </p>
          <div>
            <Button href="/" className="tm-btn-primary rounded-pill px-4 border-0">
              Back to Home
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  return <Outlet />;
};

export default AdminRoute;
