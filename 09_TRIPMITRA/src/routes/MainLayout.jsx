import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavbarComponents from "../components/ui/Navbar";
import Loading from "../components/ui/LoadingPage";

const MainLayout = () => {
  const { pathname } = useLocation();

  return (
    <>
      <NavbarComponents />
      <Suspense key={pathname} fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </>
  );
};

export default MainLayout;