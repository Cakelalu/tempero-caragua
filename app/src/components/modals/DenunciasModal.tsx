import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

interface DenunciasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type ToastType = "success" | "error";

interface Toast {
  message: string;
  type: ToastType;
}

export default function DenunciasModal({
  isOpen,
  onClose,
  onSuccess,
}: DenunciasModalProps) {
  const { t } = useTranslation();
  const [denuncias, setDenuncias] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);
  const isMountedRef = useRef(false);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    isMountedRef.current = isOpen;

    if (!isOpen) {
      setToast(null);
      setError("");
      setLoading(false);
      setDenuncias([]);
      return;
    }

    // Carrega denúncias quando o modal abre
    setLoading(true);
    setError("");
    const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
    fetch(`${API_URL}/moderador/denuncias`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) throw new Error(t("moderator.erroDenuncias", "Erro ao carregar denúncias."));
        return res.json();
      })
      .then((data) => {
        if (isMountedRef.current) {
          setDenuncias(data.data || data || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMountedRef.current) {
          setError(err instanceof Error ? err.message : t("moderator.erroDenuncias", "Erro ao carregar denúncias."));
          setLoading(false);
        }
      });
  }, [isOpen, t]);

  const resolverDenuncia = async (id: string, status: string) => {
    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      const res = await fetch(`${API_URL}/moderador/denuncias/${id}/resolver`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(t("moderator.erroResolverDenuncia", "Erro ao resolver denúncia."));

      if (status === "RESOLVIDO") {
        showToast(t("moderator.denunciaResolvida", "Denúncia resolvida com sucesso."), "success");
      } else {
        showToast(t("moderator.denunciaRevisada", "Denúncia marcada como revisada."), "success");
      }

      onSuccess();

      // Recarrega a lista
      setLoading(true);
      setError("");
      const apiUrl = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      fetch(`${apiUrl}/moderador/denuncias`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      })
        .then(async (r) => {
          if (!r.ok) throw new Error(t("moderator.erroDenuncias", "Erro ao carregar denúncias."));
          return r.json();
        })
        .then((d) => {
          if (isMountedRef.current) {
            setDenuncias(d.data || d || []);
            setLoading(false);
          }
        })
        .catch((e) => {
          if (isMountedRef.current) {
            setError(e instanceof Error ? e.message : t("moderator.erroDenuncias", "Erro ao carregar denúncias."));
            setLoading(false);
          }
        });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t("moderator.erroResolverDenuncia", "Erro ao resolver denúncia."),
        "error"
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {!isOpen && null}
      {isOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-10 bg-pallete-background dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-6 max-w-2xl w-full mx-4 shadow-xl border border-[var(--color-pallete-gray-dark)] max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
                {t("moderator.readReports", "Denúncias")}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-secondary dark:text-[var(--color-text-muted-dark)] hover:text-pallete-dark-green dark:hover:text-[var(--color-text-primary-dark)]"
              >
                ✕
              </button>
            </div>

            {toast && (
              <div
                className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
                  toast.type === "success"
                    ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-100 dark:border-green-900/20"
                    : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-100 dark:border-red-900/20"
                }`}
              >
                {toast.type === "success" ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
                <span>{toast.message}</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-3">
              {loading ? (
                <div className="text-center py-8 text-secondary dark:text-[var(--color-text-muted-dark)]">
                  {t("moderator.loading", "Carregando...")}
                </div>
              ) : denuncias.length === 0 ? (
                <div className="text-center py-8 text-secondary dark:text-[var(--color-text-muted-dark)]">
                  {t("moderator.semDenuncias", "Nenhuma denúncia registrada.")}
                </div>
              ) : (
                denuncias.map((denuncia: any) => (
                  <div
                    key={denuncia.id}
                    className="border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] rounded-xl p-4 bg-white dark:bg-[var(--color-pallete-surface-dark)]"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-secondary dark:text-[var(--color-text-primary-dark)]">
                          {denuncia.motivo || t("moderator.semMotivo", "Sem motivo")}
                        </h3>
                        <p className="text-sm text-secondary dark:text-[var(--color-text-muted-dark)]">
                          {denuncia.descricao || t("moderator.semDescricao", "Sem descrição")}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          denuncia.status === "PENDENTE"
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                            : denuncia.status === "REVISADO"
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        }`}
                      >
                        {denuncia.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
                      <div className="text-xs text-secondary dark:text-[var(--color-text-muted-dark)]">
                        {t("moderator.denunciadoPor", "Denunciado por")}: {denuncia.usuarioDenunciou?.nomeUsuario || denuncia.usuarioDenunciou?.nome || t("common.unknownAuthor", "Usuário")}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => resolverDenuncia(denuncia.id, "REVISADO")}
                          disabled={denuncia.status !== "PENDENTE"}
                          className="px-3 py-1 rounded text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {t("moderator.revisar", "Revisar")}
                        </button>
                        <button
                          onClick={() => resolverDenuncia(denuncia.id, "RESOLVIDO")}
                          disabled={denuncia.status !== "PENDENTE"}
                          className="px-3 py-1 rounded text-xs font-medium text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {t("moderator.resolver", "Resolver")}
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={onClose}
                className="w-full px-4 py-2 rounded-lg text-secondary dark:text-[var(--color-text-muted-dark)] hover:bg-gray-100 dark:hover:bg-[var(--color-pallete-surface-dark)]"
              >
                {t("common.fechar", "Fechar")}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
