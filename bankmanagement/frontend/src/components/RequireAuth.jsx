import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAuthToken } from "../services/auth.js";

export default function RequireAuth() {
  const location = useLocation();

  if (!getAuthToken()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
