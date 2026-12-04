import { useState } from "react";
import { useTranslation } from "react-i18next";

interface BanirContaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BanirContaModal({
  isOpen,
  onClose,
  onSuccess,
}: BanirContaModalProps) {
  const { t } = useTranslation();
  const [banidos, setBanidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pesquisa, setPesquisa] = useState("");

  if (!isOpen) return null;

  const carregarBanidos = async () => {
    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      const res = await fetch(`${API_URL}/moderador/banidos`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error(t("moderator.erroBanidos", "Erro ao carregar banidos."));
      const data = await res.json();
      setBanidos(data.data || data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroBanidos", "Erro ao carregar banidos."));
    } finally {
      setLoading(false);
    }
  };

  const banidosFiltrados = banidos.filter((b: any) => {
    const nome = (b.usuario?.nome || b.usuario?.nomeUsuario || "").toLowerCase();
    const email = (b.usuario?.email || "").toLowerCase();
    const termo = pesquisa.toLowerCase();
    return nome.includes(termo) || email.includes(termo);
  });

  const banirUsuario = async (id: string) => {
    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      const res = await fetch(`${API_URL}/moderador/banir/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error(t("moderator.erroBanir", "Erro ao banir usuário."));
      onSuccess();
      carregarBanidos();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroBanir", "Erro ao banir usuário."));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-pallete-background dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-6 max-w-2xl w-full mx-4 shadow-xl border border-[var(--color-pallete-gray-dark)] max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
            {t("moderator.banirConta", "Banir Conta")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-secondary dark:text-[var(--color-text-muted-dark)] hover:text-pallete-dark-green dark:hover:text-[var(--color-text-primary-dark)]"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Campo de pesquisa */}
        <div className="mb-4">
          <input
            type="text"
            placeholder={t("moderator.pesquisarConta", "Pesquisar conta por nome ou email")}
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] text-secondary dark:text-[var(--color-text-primary-dark)] focus:outline-none focus:ring-2 focus:ring-pallete-green"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {loading ? (
            <div className="text-center py-8 text-secondary dark:text-[var(--color-text-muted-dark)]">
              {t("moderator.loading", "Carregando...")}
            </div>
          ) : banidosFiltrados.length === 0 ? (
            <div className="text-center py-8 text-secondary dark:text-[var(--color-text-muted-dark)]">
              {pesquisa ? t("moderator.semResultado", "Nenhuma conta encontrada.") : t("moderator.semBanidos", "Nenhum usuário banido.")}
            </div>
          ) : (
            banidosFiltrados.map((banimento: any) => (
              <div
                key={banimento.id}
                className="border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] rounded-xl p-4 bg-white dark:bg-[var(--color-pallete-surface-dark)]"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-secondary dark:text-[var(--color-text-primary-dark)]">
                      {banimento.usuario?.nome || banimento.usuario?.nomeUsuario || t("common.unknownUser", "Usuário")}
                    </h3>
                    <p className="text-sm text-secondary dark:text-[var(--color-text-muted-dark)]">
                      {banimento.motivo || t("moderator.semMotivo", "Sem motivo")}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                    BANIDO
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
                  <div className="text-xs text-secondary dark:text-[var(--color-text-muted-dark)]">
                    {t("moderator.dataBanimento", "Data")}: {banimento.createdAt || t("common.naoDisponivel", "N/A")}
                  </div>
                  <button
                    onClick={() => banirUsuario(banimento.id)}
                    className="px-3 py-1 rounded text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    {t("moderator.desbanir", "Desbanir")}
                  </button>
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
    </div>
  );
}
