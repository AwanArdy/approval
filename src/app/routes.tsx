import { createHashRouter } from "react-router";
import Login from "./pages/Login";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";

export const router = createHashRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/user",
    Component: UserDashboard,
  },
  {
    path: "/admin",
    Component: AdminDashboard,
  },
]);
