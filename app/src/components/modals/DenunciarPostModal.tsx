import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface DenunciarPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  alvoId: string;
  tipo: string;
}

type ToastType = "success" | "error";

interface Toast {
  message: string;
  type: ToastType;
}

export default function DenunciarPostModal({
  isOpen,
  onClose,
  onSuccess,
  alvoId,
  tipo,
}: DenunciarPostModalProps) {
  const { t } = useTranslation();
  const [motivo, setMotivo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    if (!isOpen) {
      setToast(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setToast(null);

    try {
      const API_URL =
        (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      const res = await fetch(`${API_URL}/denuncias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ tipo, alvoId, motivo, descricao }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(
          data.error || data.message || t("moderator.erroDenunciar", "Erro ao registrar denúncia.")
        );
      }

      showToast(t("moderator.denunciaEnviada", "Denúncia registrada com sucesso."), "success");
      onSuccess();
      setTimeout(() => onClose(), 1500);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t("moderator.erroDenunciar", "Erro ao registrar denúncia."),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
            {t("moderator.denunciarPost", "Denunciar postagem")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-secondary hover:text-pallete-dark-green dark:hover:text-[var(--color-text-primary-dark)]"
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t("moderator.motivo", "Motivo")}
            </label>
            <select
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              required
            >
              <option value="">{t("moderator.selecioneMotivo", "Selecione um motivo")}</option>
              <option value="conteudo_inadequado">{t("moderator.conteudoInadequado", "Conteúdo inadequado")}</option>
              <option value="spam">{t("moderator.spam", "Spam")}</option>
              <option value="assedio">{t("moderator.assedio", "Assédio")}</option>
              <option value="falso">{t("moderator.informacaoFalsa", "Informação falsa")}</option>
              <option value="outro">{t("moderator.outro", "Outro")}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t("moderator.descricao", "Descrição adicional")}
            </label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder={t("moderator.descricaoPlaceholder", "Descreva detalhadamente o problema...")}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              {t("common.cancel", "Cancelar")}
            </button>
            <button
              type="submit"
              disabled={loading || !motivo}
              className="flex-1 px-4 py-3 rounded-xl bg-pallete-orange text-white font-semibold hover:bg-pallete-dark-orange disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? t("common.enviando", "Enviando...") : t("moderator.enviarDenuncia", "Enviar denúncia")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
