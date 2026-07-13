import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import EITMenuPage from "../pages/eit/EITMenu/EITMenu";
import NAPMenuPage from "../pages/nap/NAPMenu/NAPMenu";

export default function HomeRouter() {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/unauthorized" />;
    }

    if (user.roles.includes("EIT_Admin")) {
        return <EITMenuPage />;
    }

    if (user.roles.includes("NAP_Admin")) {
        return <NAPMenuPage />;
    }

    return <Navigate to="/unauthorized" />;
}
