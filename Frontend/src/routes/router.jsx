import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import App from "../App";

import Home from "../pages/Home";
import RouteError from "../pages/RouteError/RouteError";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

// Every page except Home is loaded only when the user visits it
const MovieDetails = lazy(() => import("../pages/MovieDetails/MovieDetails"));
const About = lazy(() => import("../pages/About/About"));
const Discover = lazy(() => import("../pages/Discover/Discover"));
const Login = lazy(() => import("../pages/Login/Login"));
const Register = lazy(() => import("../pages/Register/Register"));
const Profile = lazy(() => import("../pages/Profile/Profile"));
const Cart = lazy(() => import("../pages/Cart/Cart"));
const Checkout = lazy(() => import("../pages/Checkout/Checkout"));
const Payment = lazy(() => import("../pages/Payment/Payment"));
const PaymentSuccess = lazy(
  () => import("../pages/PaymentSuccess/PaymentSuccess"),
);
const NotFound = lazy(() => import("../pages/NotFound/NotFound"));

const loaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "60vh",
  color: "var(--text-secondary)",
  fontFamily: '"Manrope", sans-serif',
  fontSize: "1rem",
};

function PageLoader() {
  return <div style={loaderStyle}>Loading...</div>;
}

// Wraps a lazy page with its loading fallback
const withLoader = (page) => (
  <Suspense fallback={<PageLoader />}>{page}</Suspense>
);

// Same, and also requires the user to be signed in
const withLoaderProtected = (page) =>
  withLoader(<ProtectedRoute>{page}</ProtectedRoute>);

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "discover",
        element: withLoader(<Discover />),
      },
      {
        path: "movie/:id",
        element: withLoader(<MovieDetails />),
      },
      {
        path: "about",
        element: withLoader(<About />),
      },
      {
        path: "profile",
        element: withLoaderProtected(<Profile />),
      },
      {
        // The cart shows its own "Sign in" message when signed out
        path: "cart",
        element: withLoader(<Cart />),
      },

      // Any address that does not match a page above
      {
        path: "*",
        element: withLoader(<NotFound />),
      },
    ],
  },

  {
    path: "login",
    element: withLoader(<Login />),
    errorElement: <RouteError />,
  },

  {
    path: "register",
    element: withLoader(<Register />),
    errorElement: <RouteError />,
  },

  // Checkout, payment and the success page form one standalone flow
  // (no site navbar or footer, same visual style)
  {
    path: "/checkout",
    element: withLoaderProtected(<Checkout />),
    errorElement: <RouteError />,
  },
  {
    path: "/payment",
    element: withLoaderProtected(<Payment />),
    errorElement: <RouteError />,
  },
  {
    path: "/payment/success",
    element: withLoaderProtected(<PaymentSuccess />),
    errorElement: <RouteError />,
  },
]);

export default router;
