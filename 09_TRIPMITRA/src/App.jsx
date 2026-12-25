import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import MainLayout from "./routes/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import ErrorPage from "./components/ui/ErrorPage";
import Loading from "./components/ui/LoadingPage";

const Home = lazy(() => import("./components/pages/Home"));
const Trips = lazy(() => import("./components/pages/Trip"));
const TripDetails = lazy(() => import("./components/pages/TripDetails"));
const Login = lazy(() => import("./components/pages/Login"));
const Booking = lazy(() => import("./components/pages/Booking"));
const BookingConfirmation = lazy(() =>
  import("./components/pages/BookingConfirmation")
);
const MyBooking = lazy(() => import("./components/pages/MyBooking"));
const Wishlist = lazy(() => import("./components/pages/Wishlist"));
const Profile = lazy(() => import("./components/pages/Profile"));
const TravelMemories = lazy(() => import("./components/pages/TravelMemories"));
const MemoryDetails = lazy(() => import("./components/pages/MemoryDetails"));
const TravellerProfile = lazy(() => import("./components/pages/TravellerProfile"));
const MyTravelPosts = lazy(() => import("./components/pages/MyTravelPosts"));
const AdminDashboard = lazy(() => import("./components/pages/AdminDashboard"));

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
        path: "memories",
        element: <TravelMemories />,
      },
      {
        path: "memories/:id",
        element: <MemoryDetails />,
      },
      {
        path: "traveller/:userId",
        element: <TravellerProfile />,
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
            path: "booking-confirmation/:bookingId",
            element: <BookingConfirmation />,
          },
          {
            path: "my-bookings",
            element: <MyBooking />,
          },
          {
            path: "wishlist",
            element: <Wishlist />,
          },
          {
            path: "my-memories",
            element: <MyTravelPosts />,
          },
          {
            path: "profile",
            element: <Profile />,
          },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          {
            path: "admin",
            element: <AdminDashboard />,
          },
        ],
      },
      {
        path: "*",
        element: <ErrorPage />,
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
