import { FiThumbsUp, FiStar, FiMessageCircle, FiMoreHorizontal, FiTrash2, FiFlag } from "react-icons/fi";
import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import DenunciarPostModal from "../components/modals/DenunciarPostModal";
import { useToast } from "../context/ToastContext";

/**
 * PostActions
 * Componente de interação de postagem.
 *
 * Props:
 * - likesCount: number (quantidade de curtidas)
 * - favoritesCount: number (quantidade de favoritos)
 * - commentsCount: number (quantidade de comentários)
 * - isLiked: boolean (estado visual de curtida ativa)
 * - isFavorited: boolean (estado visual de favorito ativo)
 * - isOwner: boolean (se o usuário logado é o autor do post)
 * - postSlug: string (slug do post, necessário para exclusão, favoritar e curtir)
 * - onPostDeleted: () => void (callback disparado após exclusão bem-sucedida)
 * - onFavoriteToggle: (favorited: boolean) => void (callback após favoritar/desfavoritar)
 * - onLikeToggle: (liked: boolean, likesCount: number) => void (callback após curtir/descurtir)
 * - onCommentsToggle: () => void (callback para abrir/fechar modal de comentários)
 * - className: string (classes Tailwind adicionais)
 *
 * Nota: exclusão de post, favoritar, curtir e comentar possuem lógica de API.
 */
export default function PostActions({
    likesCount = 0,
    favoritesCount = 0,
    commentsCount = 0,
    isLiked = false,
    isFavorited = false,
    isOwner = false,
    postSlug = "",
    onPostDeleted,
    onFavoriteToggle,
    onLikeToggle,
    onCommentsToggle,
    className = "",
}) {
    const { t } = useTranslation();
    const { show } = useToast();
    const [menuOpen, setMenuOpen] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [isLiking, setIsLiking] = useState(false);
    const [isFavoriting, setIsFavoriting] = useState(false);
    const [denunciarModalOpen, setDenunciarModalOpen] = useState(false);
    // Estados locais para optimistic update (inicializados com os props)
    const [localIsLiked, setLocalIsLiked] = useState(isLiked);
    const [localIsFavorited, setLocalIsFavorited] = useState(isFavorited);
    const [localLikesCount, setLocalLikesCount] = useState(likesCount);
    const [localFavoritesCount, setLocalFavoritesCount] = useState(favoritesCount);
    const lastLikeClickRef = useRef(0);
    const lastFavoriteClickRef = useRef(0);
    const menuRef = useRef(null);

    // Sincroniza estados locais com os props quando o pai atualiza (após resposta do servidor)
    useEffect(() => {
        setLocalIsLiked(isLiked);
        setLocalIsFavorited(isFavorited);
        setLocalLikesCount(likesCount);
        setLocalFavoritesCount(favoritesCount);
    }, [isLiked, isFavorited, likesCount, favoritesCount]);

    const API_BASE_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");

    const toggleMenu = () => setMenuOpen((prev) => !prev);
    const closeMenu = () => setMenuOpen(false);

    // Fecha o menu ao clicar fora dele
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                closeMenu();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [menuRef]);

    const handleDelete = async () => {
        if (!postSlug) return;

        setDeleting(true);
        try {
            const response = await fetch(`${API_BASE_URL}/user/post/${postSlug}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.error || t("post.cannotDeletePost", "Não foi possível excluir a postagem."));
            }

            setConfirmDelete(false);
            closeMenu();
            onPostDeleted?.();
        } catch (error) {
            console.error("Erro ao excluir postagem:", error);
            show(error.message || t("post.cannotDeletePost", "Erro ao excluir a postagem."), "error");
        } finally {
            setDeleting(false);
        }
    };

    const handleLike = async () => {
        if (!postSlug) return;

        // Debounce: ignora cliques abaixo de 800 ms para evitar duplicação
        const now = Date.now();
        if (now - lastLikeClickRef.current < 800) return;
        lastLikeClickRef.current = now;

        setIsLiking(true);

        // Estado otimístico: atualiza imediatamente a UI
        const prevLiked = localIsLiked;
        const prevCount = localLikesCount;
        const optimisticLiked = !prevLiked;
        const optimisticCount = prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1;

        setLocalIsLiked(optimisticLiked);
        setLocalLikesCount(optimisticCount);
        onLikeToggle?.(optimisticLiked, optimisticCount);

        try {
            const response = await fetch(`${API_BASE_URL}/user/post/${postSlug}/curtir`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.error || t("post.cannotLike", "Não foi possível curtir a postagem."));
            }

            const result = await response.json();
            // Sincroniza com a verdade do servidor
            setLocalIsLiked(result.liked ?? optimisticLiked);
            setLocalLikesCount(result.likesCount ?? optimisticCount);
            onLikeToggle?.(result.liked ?? optimisticLiked, result.likesCount ?? optimisticCount);
        } catch (error) {
            // Reverte o estado otimístico em caso de falha
            setLocalIsLiked(prevLiked);
            setLocalLikesCount(prevCount);
            onLikeToggle?.(prevLiked, prevCount);
            console.error("Erro ao curtir postagem:", error);
            show(error.message || t("post.cannotLike", "Erro ao curtir a postagem."), "error");
        } finally {
            setIsLiking(false);
        }
    };

    const handleFavorite = async () => {
        if (!postSlug) return;

        // Debounce: ignora cliques abaixo de 800 ms para evitar duplicação
        const now = Date.now();
        if (now - lastFavoriteClickRef.current < 800) return;
        lastFavoriteClickRef.current = now;

        setIsFavoriting(true);

        // Estado otimístico: atualiza imediatamente a UI
        const prevFavorited = localIsFavorited;
        const prevCount = localFavoritesCount;
        const optimisticFavorited = !prevFavorited;
        const optimisticCount = prevFavorited ? Math.max(0, prevCount - 1) : prevCount + 1;

        setLocalIsFavorited(optimisticFavorited);
        setLocalFavoritesCount(optimisticCount);
        onFavoriteToggle?.(optimisticFavorited);

        try {
            const response = await fetch(`${API_BASE_URL}/user/post/${postSlug}/favoritar`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.error || t("post.cannotFavorite", "Não foi possível atualizar os favoritos."));
            }

            const result = await response.json();
            // Sincroniza com a verdade do servidor
            setLocalIsFavorited(result.favorited ?? optimisticFavorited);
            setLocalFavoritesCount(result.favoritesCount ?? optimisticCount);
            onFavoriteToggle?.(result.favorited ?? optimisticFavorited);
        } catch (error) {
            // Reverte o estado otimístico em caso de falha
            setLocalIsFavorited(prevFavorited);
            setLocalFavoritesCount(prevCount);
            onFavoriteToggle?.(prevFavorited);
            console.error("Erro ao favoritar postagem:", error);
            show(error.message || t("post.cannotFavorite", "Erro ao atualizar os favoritos."), "error");
        } finally {
            setIsFavoriting(false);
        }
    };

    return (
        <>
        <div
            className={`flex items-center gap-4 ${className}`}
        >
            {/* Botão Curtir */}
            <button
                type="button"
                onClick={handleLike}
                disabled={isLiking}
                aria-label={localIsLiked ? t("postActions.unlike", "Descurtir") : t("postActions.like", "Curtir")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    localIsLiked
                        ? "text-black bg-black/10 hover:bg-black/20 dark:text-white dark:bg-white/10"
                        : "text-black hover:text-black hover:bg-gray-50 dark:text-white dark:hover:text-pallete-green dark:hover:bg-[var(--color-pallete-gray-dark)]"
                }`}
            >
                <FiThumbsUp size={16} className={localIsLiked ? "text-black" : "text-black dark:text-white"} />
                <span className={localIsLiked ? "text-black font-medium" : "text-black dark:text-white"}>{localLikesCount}</span>
            </button>

            {/* Botão Favoritar */}
            <button
                type="button"
                onClick={handleFavorite}
                disabled={isFavoriting}
                aria-label={localIsFavorited ? t("postActions.unfavorite", "Desfavoritar") : t("postActions.favorite", "Favoritar")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    localIsFavorited
                        ? "text-black bg-black/10 hover:bg-black/20 dark:text-white dark:bg-white/10"
                        : "text-black hover:text-black hover:bg-gray-50 dark:text-white dark:hover:text-pallete-green dark:hover:bg-[var(--color-pallete-gray-dark)]"
                }`}
            >
                <FiStar size={16} className={localIsFavorited ? "text-black fill-black" : "text-black dark:text-white"} />
                <span className={localIsFavorited ? "text-black font-medium" : "text-black dark:text-white"}>{localFavoritesCount}</span>
            </button>

            {/* Botão Comentários */}
            <button
                type="button"
                onClick={onCommentsToggle}
                aria-label={t("postActions.comments", "Comentários")}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    "text-black hover:text-black hover:bg-gray-50 dark:text-white dark:hover:text-pallete-green dark:hover:bg-[var(--color-pallete-gray-dark)]"
                }`}
            >
                <FiMessageCircle size={16} className="text-black dark:text-white" />
                <span className="text-black dark:text-white">{commentsCount}</span>
            </button>

            {/* Divisor visual */}
            <div className="h-4 w-px bg-gray-200 dark:bg-[var(--color-pallete-gray-dark)] mx-2" />

            {/* Botão Mais opções */}
            <div ref={menuRef} className="relative">
                <button
                    type="button"
                    onClick={toggleMenu}
                    aria-label={t("postActions.moreOptions", "Mais opções")}
                    aria-expanded={menuOpen}
                    className="rounded-lg p-1.5 text-black hover:text-black hover:bg-gray-100 dark:text-white dark:hover:text-white dark:hover:bg-[var(--color-pallete-gray-dark)] transition-colors"
                >
                    <FiMoreHorizontal size={18} />
                </button>

                {/* Menu dropdown condicional */}
                {menuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 dark:bg-[var(--color-pallete-card-dark)] dark:border-[var(--color-pallete-gray-dark)] z-10">
                        {isOwner ? (
                            <>
                                {confirmDelete ? (
                                    <div className="p-4 bg-white dark:bg-[var(--color-pallete-card-dark)] border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
                                        <p className="text-sm text-red-600 dark:text-red-400 mb-3">{t("post.deletePostConfirm", "Tem certeza que deseja excluir esta postagem?")}</p>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setConfirmDelete(false)}
                                                className="flex-1 px-4 py-2 text-sm font-medium text-black hover:bg-gray-50 dark:text-[var(--color-text-muted-dark)] dark:hover:bg-[var(--color-pallete-gray-dark)] rounded-lg transition-colors"
                                            >
                                                {t("common.cancel", "Cancelar")}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleDelete}
                                                disabled={deleting}
                                                className="flex-1 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {deleting ? t("post.deleting", "Excluindo...") : t("postActions.deletePost", "Excluir")}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setConfirmDelete(true);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-2"
                                    >
                                        <FiTrash2 size={16} className="text-red-500" />
                                        {t("postActions.deletePost", "Excluir post")}
                                    </button>
                                )}
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => {
                                    closeMenu();
                                    setDenunciarModalOpen(true);
                                }}
                                className="w-full text-left px-4 py-2 text-sm font-medium text-black hover:text-black hover:bg-gray-50 dark:text-white dark:hover:text-white dark:hover:bg-[var(--color-pallete-gray-dark)] transition-colors flex items-center gap-2"
                            >
                                <FiFlag size={16} className="text-black dark:text-white" />
                                {t("post.denunciar", "Denunciar post")}
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>

        {/* Modal de denúncia */}
        <DenunciarPostModal
          isOpen={denunciarModalOpen}
          onClose={() => setDenunciarModalOpen(false)}
          onSuccess={() => {
            setDenunciarModalOpen(false);
            show(t("moderator.denunciaEnviada", "Denúncia registrada com sucesso."), "success");
          }}
          alvoId={postSlug}
          tipo="post"
        />
        </>
    );
}
