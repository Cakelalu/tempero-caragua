import { useState } from "react";
import { useTranslation } from "react-i18next";
import SelecionarPostsFestivalModal from "./SelecionarPostsFestivalModal";

interface FestivalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdicionarFestivalModal({
  isOpen,
  onClose,
  onSuccess,
}: FestivalModalProps) {
  const { t } = useTranslation();
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [permanente, setPermanente] = useState(false);
  const [local, setLocal] = useState("");
  const [imagem, setImagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [festivalIdCriado, setFestivalIdCriado] = useState<string | null>(null);
  const [selecionarPostsOpen, setSelecionarPostsOpen] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");

      const body: any = {
        nome,
        descricao,
        dataInicio: dataInicio ? new Date(dataInicio).toISOString() : new Date().toISOString(),
        dataFim: permanente ? null : (dataFim ? new Date(dataFim).toISOString() : null),
        local,
        imagem,
      };

      const res = await fetch(`${API_URL}/moderador/festival`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error(t("moderator.erroAdicionarFestival", "Erro ao adicionar festival."));

      const festivalData = await res.json();
      const festivalId = festivalData.data?.id;

      if (festivalId) {
        setFestivalIdCriado(festivalId);
        setSelecionarPostsOpen(true);
        setLoading(false);
      } else {
        onSuccess();
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroAdicionarFestival", "Erro ao adicionar festival."));
    } finally {
      if (!festivalIdCriado) setLoading(false);
    }
  };

  const handleSelecionarPostsSucesso = () => {
    setFestivalIdCriado(null);
    setSelecionarPostsOpen(false);
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-pallete-background dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl border border-[var(--color-pallete-gray-dark)] max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)] mb-4">
          {t("moderator.addFestival", "Adicionar Festival")}
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-secondary dark:text-[var(--color-text-muted-dark)] mb-1">
              {t("moderator.nomeFestival", "Nome do Festival")}
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
              placeholder={t("moderator.nomeFestivalPlaceholder", "Ex.: Festival de Camarão")}
              className="w-full rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] px-3 py-2 text-secondary dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green focus:border-pallete-green outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary dark:text-[var(--color-text-muted-dark)] mb-1">
              {t("moderator.descricaoFestival", "Descrição")}
            </label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              rows={3}
              placeholder={t("moderator.descricaoFestivalPlaceholder", "Conte sobre este festival...")}
              className="w-full rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] px-3 py-2 text-secondary dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green focus:border-pallete-green outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary dark:text-[var(--color-text-muted-dark)] mb-1">
                {t("moderator.dataInicio", "Data de Início")}
              </label>
              <input
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] px-3 py-2 text-secondary dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green focus:border-pallete-green outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary dark:text-[var(--color-text-muted-dark)] mb-1">
                {t("moderator.dataFim", "Data de Fim")}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={permanente}
                  onChange={(e) => setPermanente(e.target.checked)}
                  className="rounded text-pallete-green focus:ring-pallete-green"
                />
                <span className="text-sm text-secondary dark:text-[var(--color-text-muted-dark)]">
                  {t("moderator.permanente", "Permanente")}
                </span>
              </div>
              {permanente ? (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {t("moderator.permanenteDesc", "Sem data de fim — festival permanente")}
                </p>
              ) : (
                <input
                  type="datetime-local"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  disabled={permanente}
                  className="w-full rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] px-3 py-2 text-secondary dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green focus:border-pallete-green outline-none"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary dark:text-[var(--color-text-muted-dark)] mb-1">
              {t("moderator.localFestival", "Local (opcional)")}
            </label>
            <input
              type="text"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              placeholder={t("moderator.localFestivalPlaceholder", "Ex.: Praia do Centro")}
              className="w-full rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] px-3 py-2 text-secondary dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green focus:border-pallete-green outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary dark:text-[var(--color-text-muted-dark)] mb-1">
              {t("moderator.imagemFestival", "URL da Imagem (opcional)")}
            </label>
            <input
              type="url"
              value={imagem}
              onChange={(e) => setImagem(e.target.value)}
              placeholder={t("moderator.imagemFestivalPlaceholder", "https://exemplo.com/imagem.jpg")}
              className="w-full rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] px-3 py-2 text-secondary dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green focus:border-pallete-green outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg text-secondary dark:text-[var(--color-text-muted-dark)] hover:bg-gray-100 dark:hover:bg-[var(--color-pallete-surface-dark)] disabled:opacity-50"
            >
              {t("common.cancel", "Cancelar")}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-pallete-green text-white disabled:opacity-50 hover:opacity-90 disabled:cursor-not-allowed"
            >
              {loading ? t("moderator.salvando", "Salvando...") : t("moderator.salvar", "Salvar")}
            </button>
          </div>
        </form>

        <p className="mt-4 text-xs text-gray-400 dark:text-[var(--color-text-muted-dark)] text-center">
          {t("moderator.adicionarPostsDepois", "Após salvar, você poderá selecionar as postagens do festival.")}
        </p>

        {/* Modal de seleção de posts */}
        {selecionarPostsOpen && festivalIdCriado && (
          <SelecionarPostsFestivalModal
            isOpen={selecionarPostsOpen}
            festivalId={festivalIdCriado}
            onClose={() => setSelecionarPostsOpen(false)}
            onSuccess={handleSelecionarPostsSucesso}
          />
        )}
      </div>
    </div>
  );
}
