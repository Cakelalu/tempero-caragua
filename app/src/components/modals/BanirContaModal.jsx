import { useState, useCallback } from 'react';
import { useTranslation } from "react-i18next";

interface BanirContaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BanirContaModal({ isOpen, onClose, onSuccess }: BanirContaModalProps) {
  const { t } = useTranslation();

  const [usuarioId, setUsuarioId] = useState('');
  const [motivo, setMotivo] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [permanente, setPermanente] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_URL = `${import.meta.env.VITE_PUBLIC_API_URL || 'http://localhost:4500'}/moderador`;

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!usuarioId.trim()) {
      setError(t("moderator.erroUsuarioId", "Informe o ID do usuário."));
      setLoading(false);
      return;
    }

    if (!motivo.trim()) {
      setError(t("moderator.erroMotivo", "Informe o motivo do banimento."));
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/banir/${usuarioId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          motivo,
          dataFim: permanente ? null : dataFim || undefined,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || t("moderator.erroBanir", "Não foi possível banir a conta."));
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || t("moderator.erroBanir", "Não foi possível banir a conta."));
    } finally {
      setLoading(false);
    }
  }, [usuarioId, motivo, permanente, dataFim, t, onSuccess, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-[var(--color-pallete-gray-dark)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-red-600 dark:text-red-400">
            🚫 {t("moderator.banAccount", "Banir Conta")}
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
              {t("moderator.idUsuario", "ID do Usuário")}
            </label>
            <input
              type="text"
              value={usuarioId}
              onChange={(e) => setUsuarioId(e.target.value)}
              placeholder={t("moderator.idUsuarioPlaceholder", "Ex.: uuid-do-usuario")}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t("moderator.motivoBanimento", "Motivo do Banimento")}
            </label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              rows={3}
              placeholder={t("moderator.motivoBanimentoPlaceholder", "Informe o motivo do banimento...")}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 outline-none"
              required
            />
          </div>

          <div className="bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] p-4 rounded-lg border border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
            <label className="flex items-center gap-3 cursor-pointer mb-0">
              <input
                type="checkbox"
                checked={permanente}
                onChange={() => setPermanente(!permanente)}
                className="rounded text-red-500 focus:ring-red-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {t("moderator.banimentoPermanente", "Banimento permanente")}
              </span>
            </label>
          </div>

          {!permanente && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t("moderator.dataFimBanimento", "Data de Término do Banimento")}
              </label>
              <input
                type="datetime-local"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-gray-900 dark:text-[var(--color-text-primary-dark)] focus:ring-2 focus:ring-red-500 dark:focus:ring-red-500 outline-none"
              />
            </div>
          )}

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
              className="bg-red-500 text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t("moderator.banindo", "Banindo...") : t("moderator.confirmarBanimento", "Confirmar Banimento")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
