import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toProxyUrl } from "../../utils/imageProxy";
import { withImageKitTransform } from "../../utils/imageTransform";

interface SelecionarPostsFestivalModalProps {
  isOpen: boolean;
  festivalId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SelecionarPostsFestivalModal({
  isOpen,
  festivalId,
  onClose,
  onSuccess,
}: SelecionarPostsFestivalModalProps) {
  const { t } = useTranslation();
  const [posts, setPosts] = useState([]);
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");

  const carregarPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/posts?limit=100`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error(t("moderator.erroCarregarPosts", "Não foi carregar as postagens."));
      const data = await res.json();
      const lista = Array.isArray(data) ? data : data.data || [];
      setPosts(lista);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroCarregarPosts", "Não foi carregar as postagens."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      carregarPosts();
      setSelectedSlugs(new Set());
    }
  }, [isOpen, carregarPosts]);

  const togglePost = (slug: string) => {
    const novo = new Set(selectedSlugs);
    if (novo.has(slug)) {
      novo.delete(slug);
    } else {
      novo.add(slug);
    }
    setSelectedSlugs(novo);
  };

  const isSelected = (slug: string) => selectedSlugs.has(slug);

  const obterImagemCapa = (post: any) => {
    if (!post?.imagens) return null;
    try {
      const parsed = typeof post.imagens === "string" ? JSON.parse(post.imagens) : post.imagens;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : null;
    } catch {
      return null;
    }
  };

  const salvarSelecao = async () => {
    if (selectedSlugs.size === 0) {
      onSuccess();
      onClose();
      return;
    }

    setSaving(true);
    setError("");

    try {
      for (const slug of selectedSlugs) {
        const res = await fetch(`${API_URL}/moderador/festival/${festivalId}/posts`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ postSlug: slug }),
        });
        if (!res.ok) {
          // Ignora se já estiver associado (409) ou post não encontrado (404)
          if (res.status !== 409 && res.status !== 404) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.error || t("moderator.erroAdicionarPosts", "Erro ao adicionar posts ao festival."));
          }
        }
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroAdicionarPosts", "Erro ao adicionar posts ao festival."));
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-pallete-background dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-6 max-w-lg w-full mx-4 shadow-xl border border-[var(--color-pallete-gray-dark)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
            {t("moderator.selecionarPosts", "Selecionar Posts para o Festival")}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-secondary dark:text-[var(--color-text-muted-dark)]">
            {t("moderator.postsSelecionados", "Posts selecionados")}: {selectedSlugs.size}
          </span>
          <button
            onClick={() => setSelectedSlugs(new Set())}
            disabled={selectedSlugs.size === 0}
            className="text-xs text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t("moderator.limparSelecao", "Limpar seleção")}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-pallete-green dark:text-[var(--color-pallete-green-dark)] font-medium animate-pulse">
              {t("moderator.carregando", "Carregando...")}
            </p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-[var(--color-text-muted-dark)]">
              {t("moderator.semPostsDisponiveis", "Nenhuma postagem disponível.")}
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
            {posts.map((post: any) => (
              <div
                key={post.slug || post.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] hover:border-pallete-green/50 transition-colors cursor-pointer group"
                onClick={() => togglePost(post.slug || post.id)}
              >
                <input
                  type="checkbox"
                  checked={isSelected(post.slug || post.id)}
                  onChange={(e) => {
                    e.stopPropagation();
                    togglePost(post.slug || post.id);
                  }}
                  className="rounded text-pallete-green focus:ring-pallete-green h-4 w-4"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <img
                      src={obterImagemCapa(post) ? toProxyUrl(withImageKitTransform(obterImagemCapa(post), { width: 200, quality: 70, format: "webp" })) : ""}
                      alt={post.titulo}
                      className="w-10 h-10 rounded object-cover border border-gray-200 dark:border-[var(--color-pallete-gray-dark)]"
                    />
                    <span className="text-xs text-gray-400 dark:text-[var(--color-text-muted-dark)]">
                      {post.slug}
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900 dark:text-[var(--color-text-primary-dark)] line-clamp-1 mb-1">
                    {post.titulo || t("common.noTitle", "Sem título")}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-[var(--color-text-muted-dark)]">
                    {t("cardPost.by", "por")} {post.user?.nomeUsuario || post.user?.nome || t("common.unknownAuthor", "Autor desconhecido")}
                  </p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${isSelected(post.slug || post.id) ? "text-pallete-green" : "text-gray-400"}`}>
                  {isSelected(post.slug || post.id) ? "✓ " : ""}
                  {t("moderator.adicionar", "Adicionar")}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 dark:border-[var(--color-pallete-gray-dark)]">
          <button
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg text-secondary dark:text-[var(--color-text-muted-dark)] hover:bg-gray-100 dark:hover:bg-[var(--color-pallete-surface-dark)] disabled:opacity-50"
          >
            {t("common.cancel", "Cancelar")}
          </button>
          <button
            onClick={salvarSelecao}
            disabled={saving || selectedSlugs.size === 0}
            className="px-4 py-2 rounded-lg bg-pallete-green text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
          >
            {saving ? t("moderator.salvando", "Salvando...") : t("moderator.confirmar", "Confirmar")}
          </button>
        </div>
      </div>
    </div>
  );
}
