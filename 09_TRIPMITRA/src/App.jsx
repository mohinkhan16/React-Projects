import React from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import MainLayout from "./routes/MainLayout";
import Home from "./components/pages/Home";
import Trips from "./components/pages/Trip";
import TripDetails from "./components/pages/TripDetails";

const App = () => {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <MainLayout />,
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
      ],
    },
  ]);

  return <RouterProvider router={router} />;
};

export default App;
