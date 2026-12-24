
import React, { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import MainLayout from "./routes/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import ErrorPage from "./components/ui/ErrorPage";
import Loading from "./components/ui/LoadingPage";

const Home = lazy(() => import("./components/pages/Home"));
const Trips = lazy(() => import("./components/pages/Trip"));
const TripDetails = lazy(() => import("./components/pages/TripDetails"));
const Login = lazy(() => import("./components/pages/Login"));
const Booking = lazy(() => import("./components/pages/Booking"));
const MyBooking = lazy(() => import("./components/pages/MyBooking"));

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
        element: <ProtectedRoute />,
        children: [
          {
            path: "booking/:id",
            element: <Booking />,
          },
          {
            path: "my-bookings",
            element: <MyBooking />,
          },
        ],
      },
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
