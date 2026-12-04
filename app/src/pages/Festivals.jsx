import { useEffect, useState } from "react";
import { toProxyUrl } from "../utils/imageProxy";
import { useTranslation } from "react-i18next";

const API_BASE_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");

export default function Festivals() {
  const { t } = useTranslation();
  const [festivais, setFestivais] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const carregarFestivais = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/festivais`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!response.ok) throw new Error(t("festivals.erroCarregar", "Não foi carregar os festivais."));

      const data = await response.json();
      setFestivais(data.data || []);
    } catch (err) {
      setError(err.message || t("festivals.erroCarregar", "Não foi carregar os festivais."));
    } finally {
      setLoading(false);
    }
  };

  const obterImagemCapa = (festival) => {
    if (festival.imagem) return festival.imagem;
    return null;
  };

  useEffect(() => {
    (async () => {
      await carregarFestivais();
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)]">
        <p className="text-pallete-green dark:text-[var(--color-pallete-green-dark)] font-medium animate-pulse">
          {t("common.loading", "Carregando festivais...")}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] py-12 px-4 text-center">
        <h1 className="text-lg font-medium text-red-600 dark:text-red-400">{error}</h1>
        <button
          onClick={carregarFestivais}
          className="mt-4 bg-pallete-green text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors"
        >
          {t("common.tryAgain", "Tentar novamente")}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-pallete-green dark:text-[var(--color-pallete-green-dark)] mb-8">
          {t("festivals.title", "Festivais")}
        </h1>

        {festivais.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 dark:text-[var(--color-text-muted-dark)] text-lg">
              {t("festivals.semFestivais", "Nenhum festival cadastrado ainda.")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {festivais.map((festival) => (
              <a
                key={festival.id}
                href={`/festival/${festival.nome.toLowerCase().replace(/\s+/g, "-")}`}
                className="block rounded-xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-md transition-colors dark:bg-[var(--color-pallete-card-dark)] dark:border-[var(--color-pallete-gray-dark)]"
              >
                <div className="relative h-64 w-full bg-gray-200 dark:bg-[var(--color-pallete-gray-dark)]">
                  {obterImagemCapa(festival) ? (
                    <img
                      src={toProxyUrl(obterImagemCapa(festival))}
                      alt={festival.nome}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-gray-400 dark:text-[var(--color-text-muted-dark)] text-xs">
                      {t("cardPost.noImage", "Sem imagem")}
                    </div>
                  )}
                  <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    {festival.dataFim ? t("festivals.ate", "Até") : t("festivals.permanente", "Permanente")}
                  </div>
                  <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    📅 {new Date(festival.dataInicio).toLocaleDateString("pt-BR")}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 dark:text-[var(--color-text-primary-dark)] line-clamp-2 mb-2 text-sm sm:text-base">
                    {festival.nome}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-[var(--color-text-muted-dark)] mb-3 line-clamp-2">
                    {festival.descricao || t("festivals.semDescricao", "Sem descrição")}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-[var(--color-text-muted-dark)]">
                    <span>{t("festivals.posts", "Posts")}: {festival.postCount || 0}</span>
                    {festival.local && <span>• {festival.local}</span>}
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
