import React, { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import MainLayout from "./routes/MainLayout";
import ErrorPage from "./components/ui/ErrorPage";
import Loading from "./components/ui/LoadingPage";
import Booking from "./components/pages/Booking";

const Home = lazy(() => import("./components/pages/Home"));
const Trips = lazy(() => import("./components/pages/Trip"));
const TripDetails = lazy(() => import("./components/pages/TripDetails"));
const Login = lazy(() => import("./components/pages/Login"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "trips",
        element: <Trips />,
      },
      {
        path: "trips/:id",
        element: <TripDetails />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path:"booking/:id",
        element:<Booking/>
      }
    ],
  },
]);

const App = () => {
  return (
    <Suspense fallback={<Loading />}>
      <RouterProvider router={router} />
    </Suspense>
  );
};

export default App;