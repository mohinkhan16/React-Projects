import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavbarComponents from "../components/ui/Navbar";
import Footer from "../components/ui/Footer";
import Loading from "../components/ui/LoadingPage";

const MainLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className="d-flex flex-column min-vh-100">
      <NavbarComponents />
      <main className="flex-grow-1">
        <Suspense fallback={<Loading />}>
          <div key={pathname} className="tm-page-enter">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
