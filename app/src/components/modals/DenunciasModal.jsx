import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from "react-i18next";

interface DenunciasModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DenunciasModal({ isOpen, onClose, onSuccess }: DenunciasModalProps) {
  const { t } = useTranslation();

  const [denuncias, setDenuncias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resolvingId, setResolvingId] = useState(null);

  const API_URL = `${import.meta.env.VITE_PUBLIC_API_URL || 'http://localhost:4500'}/moderador`;

  const carregarDenuncias = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/denuncias?limit=20`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error(t("moderator.erroCarregarDenuncias", "Não foi possível carregar denúncias."));
      const data = await response.json();
      setDenuncias(data.data || data || []);
    } catch (err) {
      setError(err.message || t("moderator.erroCarregarDenuncias", "Não foi possível carregar denúncias."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) carregarDenuncias();
  }, [isOpen, carregarDenuncias]);

  const resolverDenuncia = async (id, status) => {
    setResolvingId(id);
    try {
      const response = await fetch(`${API_URL}/denuncias/${id}/resolver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error(t("moderator.erroResolverDenuncia", "Não foi possível resolver a denúncia."));
      carregarDenuncias();
      onSuccess();
    } catch (err) {
      setError(err.message || t("moderator.erroResolverDenuncia", "Não foi possível resolver a denúncia."));
    } finally {
      setResolvingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-2xl w-full max-w-2xl p-6 border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-pallete-green dark:text-[var(--color-pallete-green-dark)]">
            📋 {t("moderator.readReports", "Ler Denúncias")}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
            aria-label={t("common.close", "Fechar")}
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-500 dark:text-gray-400">
              {t("moderator.carregando", "Carregando...")}
            </div>
          ) : error ? (
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm border border-red-100 dark:border-red-800 text-center">
              {error}
            </div>
          ) : denuncias.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              {t("moderator.semDenuncias", "Nenhuma denúncia encontrada.")}
            </div>
          ) : (
            <div className="space-y-3">
              {denuncias.map((denuncia) => (
                <div
                  key={denuncia.id}
                  className="p-4 rounded-lg border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)]"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-[var(--color-text-primary-dark)]">
                        #{denuncia.id} - {denuncia.tipo === 'POST' ? t("moderator.tipoPost", "Post") : t("moderator.tipoUsuario", "Usuário")}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {t("moderator.denunciadoPor", "Denunciado por")}: {denuncia.usuarioDenunciou?.nomeUsuario || '-'}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      denuncia.status === 'PENDENTE'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200'
                        : denuncia.status === 'REVISADO'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200'
                          : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200'
                    }`}>
                      {denuncia.status === 'PENDENTE' ? t("moderator.statusPendente", "Pendente") : denuncia.status === 'REVISADO' ? t("moderator.statusRevisado", "Revisado") : t("moderator.statusResolvido", "Resolvido")}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">{denuncia.motivo}</p>
                  {denuncia.descricao && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 italic mb-3">{denuncia.descricao}</p>
                  )}
                  {denuncia.status === 'PENDENTE' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => resolverDenuncia(denuncia.id, 'REVISADO')}
                        disabled={resolvingId === denuncia.id}
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors disabled:opacity-50"
                      >
                        {t("moderator.marcarRevisado", "Marcar Revisado")}
                      </button>
                      <button
                        onClick={() => resolverDenuncia(denuncia.id, 'RESOLVIDO')}
                        disabled={resolvingId === denuncia.id}
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-colors disabled:opacity-50"
                      >
                        {t("moderator.marcarResolvido", "Marcar Resolvido")}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="bg-pallete-green text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-colors"
          >
            {t("common.close", "Fechar")}
          </button>
        </div>
      </div>
    </div>
  );
}
