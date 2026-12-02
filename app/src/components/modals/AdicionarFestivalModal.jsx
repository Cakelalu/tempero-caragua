import { useState, useCallback } from 'react';
import { useTranslation } from "react-i18next";

interface FestivalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdicionarFestivalModal({ isOpen, onClose, onSuccess }: FestivalModalProps) {
  const { t } = useTranslation();

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [local, setLocal] = useState('');
  const [imagem, setImagem] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = `${import.meta.env.VITE_PUBLIC_API_URL || 'http://localhost:4500'}/moderador`;

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/festival`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nome,
          descricao,
          dataInicio,
          dataFim,
          local,
          imagem: imagem || undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || t("moderator.erroAdicionarFestival", "Não foi possível adicionar o festival."));
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || t("moderator.erroAdicionarFestival", "Não foi possível adicionar o festival."));
    } finally {
      setLoading(false);
    }
  }, [nome, descricao, dataInicio, dataFim, local, imagem, t, onSuccess, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm ${isOpen ? '' : 'hidden'}`}
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-[var(--color-pallete-gray-dark)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-pallete-green dark:text-[var(--color-pallete-green-dark)]">
            ➕ {t("moderator.addFestival", "Adicionar Festival")}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            aria-label={t("common.close", "Fechar")}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("moderator.nomeFestival", "Nome do Festival")}
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder={t("moderator.nomeFestivalPlaceholder", "Ex.: Festival de Camarão")}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green dark:focus:ring-[var(--color-pallete-green-dark)] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("moderator.descricaoFestival", "Descrição")}
            </label>
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              rows={3}
              placeholder={t("moderator.descricaoFestivalPlaceholder", "Conte sobre este festival...")}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green dark:focus:ring-[var(--color-pallete-green-dark)] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("moderator.dataInicio", "Data de Início")}
              </label>
              <input
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green dark:focus:ring-[var(--color-pallete-green-dark)] outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("moderator.dataFim", "Data de Fim")}
              </label>
              <input
                type="datetime-local"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green dark:focus-ring-[var(--color-pallete-green-dark)] outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("moderator.localFestival", "Local (opcional)")}
            </label>
            <input
              type="text"
              value={local}
              onChange={(e) => setLocal(e.target.value)}
              placeholder={t("moderator.localFestivalPlaceholder", "Ex.: Praia do Centro")}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green dark:focus-ring-[var(--color-pallete-green-dark)] outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("moderator.imagemFestival", "URL da Imagem (opcional)")}
            </label>
            <input
              type="text"
              value={imagem}
              onChange={(e) => setImagem(e.target.value)}
              placeholder={t("moderator.imagemFestivalPlaceholder", "https://exemplo.com/imagem.jpg")}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-pallete-green dark:focus-ring-[var(--color-pallete-green-dark)] outline-none"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-800">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {t("common.cancel", "Cancelar")}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-pallete-green text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t("moderator.salvando", "Salvando...") : t("moderator.salvar", "Salvar")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
