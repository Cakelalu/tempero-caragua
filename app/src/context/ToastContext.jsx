import { createContext, useContext, useState, useEffect, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const timeouts = toasts.map((t) =>
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== t.id));
      }, 5000)
    );
    return () => timeouts.forEach((t) => clearTimeout(t));
  }, [toasts]);

  const show = useCallback((message, type = "error") => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
    return id;
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ show, dismiss, toasts, setToasts }}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-md text-sm flex items-center gap-3 shadow-lg min-w-[320px] max-w-md ${
              toast.type === "error"
                ? "bg-red-500/90 text-white border border-red-400/50"
                : toast.type === "success"
                ? "bg-green-500/90 text-white border border-green-400/50"
                : "bg-blue-500/90 text-white border border-blue-400/50"
            }`} role="alert">
            <span className="w-5 h-5 flex-shrink-0">
              {toast.type === "error" ? "⚠️" : toast.type === "success" ? "✅" : "ℹ️"}
            </span>
            <span>{toast.message}</span>
            <button
              onClick={() => dismiss(toast.id)}
              className="ml-auto text-white/80 hover:text-white"
              aria-label="Fechar notificação"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast deve ser usado dentro de um ToastProvider");
  }
  return context;
};
