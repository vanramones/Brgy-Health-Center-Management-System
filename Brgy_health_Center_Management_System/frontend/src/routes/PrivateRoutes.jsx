import { Navigate, Outlet } from "react-router-dom";
import { isUserLoggedIn, getUserProfile } from "../services/auth";

const PrivateRoutes = () => {
  if (!isUserLoggedIn()) {
    return <Navigate to="/login" replace />;
  }

  const userProfile = getUserProfile();
  return <Outlet context={{ userProfile }} />;
};

export default PrivateRoutes;