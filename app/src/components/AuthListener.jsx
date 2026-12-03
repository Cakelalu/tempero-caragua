import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function AuthListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuthExpired = () => {
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-change"));
      if (window.location.pathname !== "/login") {
        navigate("/login");
      }
    };

    window.addEventListener("auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, [navigate]);

  return null;
}
