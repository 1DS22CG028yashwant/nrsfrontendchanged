// Pages/OAuthSuccess.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export const OAuthSuccess = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      // Save token
      localStorage.setItem("auth-token", token);

      try {
        const decoded = jwtDecode(token);
        console.log("✅ OAuth decoded user:", decoded);

        // Save role (optional)
        const role = decoded?.user?.role || "customer";
        localStorage.setItem("role", role);

        // Redirect to homepage as logged in
        navigate("/", { replace: true });
        window.location.reload(); // 🔄 force app to re-render as logged in
      } catch (err) {
        console.error("❌ Failed to decode token", err);
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  return <p>Logging you in...</p>;
};
