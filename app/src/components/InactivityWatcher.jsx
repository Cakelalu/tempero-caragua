import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export const INACTIVITY_LIMIT = 8 * 60 * 1000; // 8 minutos

export default function InactivityWatcher() {
  const navigate = useNavigate();

  useEffect(() => {
    let timeoutId;

    const logoutOnInactivity = () => {
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-change"));
      if (window.location.pathname !== "/login") {
        navigate("/login");
      }
    };

    const resetTimer = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(logoutOnInactivity, INACTIVITY_LIMIT);
    };

    const activityEvents = [
      "mousedown",
      "mousemove",
      "keypress",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer, true);
    });

    // Inicializa o timer ao montar
    resetTimer();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer, true);
      });
    };
  }, [navigate]);

  return null;
}
