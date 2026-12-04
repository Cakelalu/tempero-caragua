import { useState, useCallback, useEffect } from "react";

export function Toast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const ids = toasts.map((t) => t.id);
    const timeouts = ids.map((id) =>
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000)
    );
    return () => timeouts.forEach((t) => clearTimeout(t));
  }, [toasts]);

  const show = useCallback(
    (message, type = "error") => {
      const id = Date.now().toString() + Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, message, type }]);
      return id;
    },
    []
  );

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-md text-sm flex items-center gap-3 shadow-lg min-w-[320px] max-w-md ${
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
      {/* Expor show via window para uso em páginas que não usam o componente diretamente */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function(){
              if(!window.__temperoToast){
                window.__temperoToast = { show: null };
              }
            })();
          `,
        }}
      />
    </>
  );
}

export default Toast;
