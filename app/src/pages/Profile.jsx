import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { FiUser, FiTrash2 } from 'react-icons/fi';
import { toProxyUrl } from '../utils/imageProxy';
import { withImageKitTransform } from '../utils/imageTransform';
import CreatePost from '../components/CreatePost';
import { useTranslation } from "react-i18next";
import { useToast } from "../context/ToastContext";

export default function Profile() {
  const { t, i18n } = useTranslation();
  const { show } = useToast();
  const { id: urlUserId } = useParams();

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(null);

  // 1. Estados para gerenciar os dados vindos do seu backend
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState(null);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // 2. Configurações de Integração com a sua API
  const API_URL = `${import.meta.env.VITE_PUBLIC_API_URL}/user`;

  // Obtém o ID do usuário logado a partir dos dados de perfil salvos no login/cadastro
  const getUserLoggedId = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.id || null;
    } catch {
      return null;
    }
  };

  const userLoggedId = getUserLoggedId();

  // 3. Função para carregar os dados cadastrais + página 1 de posts (Primeira carga da página)
  const carregarPerfilCompleto = useCallback(async () => {
    try {
      setLoading(true);
      const targetUserId = urlUserId || getUserLoggedId();
      const response = await fetch(`${API_URL}/u/${targetUserId ? targetUserId : ''}?page=1`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) throw new Error(t("profile.couldNotLoadProfile", "Não foi possível carregar o perfil."));

      const data = await response.json();

      setProfile(data.profile);
      setPosts(data.posts);
      setHasMore(data.pagination.hasMore);
      setIsFollowing(data.profile?.isFollowing ?? null);
    } catch (error) {
      console.error('Erro na requisição inicial:', error);
    } finally {
      setLoading(false);
    }
  }, [urlUserId, userLoggedId, API_URL]);

  // 4. Função otimizada para carregar apenas as próximas páginas de posts (Limite de 5)
  const carregarMaisPosts = async () => {
    if (loadingPosts || !hasMore) return;

    try {
      setLoadingPosts(true);
      const proximaPagina = page + 1;

      const response = await fetch(`${API_URL}/u/posts/?page=${proximaPagina}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) throw new Error(t("profile.couldNotLoadPosts", "Erro ao carregar mais postagens."));

      const data = await response.json();

      // Concatena de forma otimizada os 5 novos posts aos que já estavam na tela
      setPosts((postsAtuais) => [...postsAtuais, ...data.posts]);
      setPage(proximaPagina);
      setHasMore(data.pagination.hasMore);
    } catch (error) {
      console.error('Erro ao paginar posts:', error);
    } finally {
      setLoadingPosts(false);
    }
  };

  const handleFollowProfile = async () => {
    if (!profile) return;
    try {
      const response = await fetch(`${API_URL}/u/${profile.id}/seguir`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      if (!response.ok) throw new Error(t("profile.couldNotFollow", "Não foi possível seguir o usuário."));
      setIsFollowing(true);
      // Atualiza o contador de seguidores
      setProfile((prev) => prev ? { ...prev, stats: { ...prev.stats, followersCount: prev.stats.followersCount + 1 } } : prev);
    } catch (error) {
      console.error('Erro ao seguir perfil:', error);
    }
  };

  const handleUnfollowProfile = async () => {
    if (!profile) return;
    try {
      const response = await fetch(`${API_URL}/u/${profile.id}/deixar-seguir`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      if (!response.ok) throw new Error(t("profile.couldNotUnfollow", "Não foi possível deixar de seguir o usuário."));
      setIsFollowing(false);
      // Atualiza o contador de seguidores
      setProfile((prev) => prev ? { ...prev, stats: { ...prev.stats, followersCount: Math.max(0, prev.stats.followersCount - 1) } } : prev);
    } catch (error) {
      console.error('Erro ao deixar de seguir perfil:', error);
    }
  };

  const handleDeletePost = (slug, e) => {
    if (e) e.stopPropagation();
    if (!slug) return;
    setConfirmDeleteSlug(slug);
  };

  const executarDeletePost = async () => {
    if (!confirmDeleteSlug) return;

    setDeletingPostId(confirmDeleteSlug);
    setConfirmDeleteSlug(null);

    try {
      const response = await fetch(`${API_URL}/post/${confirmDeleteSlug}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || t("profile.couldNotDeletePost", "Não foi possível excluir a publicação."));
      }

      // Remove o post da lista local sem recarregar a página
      setPosts((prev) => prev.filter((post) => post.slug !== confirmDeleteSlug));
      // Atualiza o contador de posts do perfil
      setProfile((prev) => prev ? { ...prev, stats: { ...prev.stats, postsCount: Math.max(0, prev.stats.postsCount - 1) } } : prev);
    } catch (error) {
      console.error('Erro ao excluir postagem:', error);
      show(error.message || t("profile.couldNotDeletePostMsg", "Erro ao excluir a publicação."), "error");
    } finally {
      setDeletingPostId(null);
    }
  };

  useEffect(() => {
    carregarPerfilCompleto();
  }, [carregarPerfilCompleto]);

  // Trata o campo 'imagens' stringificado vindo do Prisma
  const obterLinkDaImagem = (imagensString) => {
    if (!imagensString) return null;
    try {
      const parsed = JSON.parse(imagensString);
      return Array.isArray(parsed) && parsed.length > 0 ? toProxyUrl(withImageKitTransform(parsed[0], { width: 400, quality: 70, format: "webp" })) : null;
    } catch {
      return null;
    }
  };

  // 5. Estados de Carregamento e Telas de Erro de Interface
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] text-base font-medium text-gray-600 dark:text-[var(--color-text-muted-dark)]">
        {t("profile.loadingProfile", "Carregando dados do perfil...")}
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)] gap-2 px-4 text-center">
        <p className="text-base font-semibold text-red-500">{t("profile.profileNotFound", "Perfil não encontrado.")}</p>
        <p className="text-sm text-gray-500 dark:text-[var(--color-text-muted-dark)]">{t("profile.checkConnection", "Verifique sua conexão ou se seu login ainda está ativo.")}</p>
      </div>
    );
  }

  // 6. Renderização da Interface Visual com Tailwind CSS
  return (
    <div className="bg-gray-50 pb-16 dark:bg-[var(--color-pallete-surface-dark)]">
      {/* Banner / Foto de Capa */}
      <div className="relative h-44 w-full bg-gray-200 dark:bg-[var(--color-pallete-gray-dark)] md:h-60">
        {profile.imagemBanner ? (
          <img src={toProxyUrl(withImageKitTransform(profile.imagemBanner, { width: 1200, quality: 80, format: "webp" }))} alt="Banner" className="h-full w-full object-cover" loading="eager" />
        ) : (
          <div className="h-full w-full bg-gradient-to-r from-orange-400 to-amber-500" />
        )}

        {/* Foto de Perfil Redonda Sobreposta */}
        <div className="absolute md:-bottom-15 -bottom-14 left-4 sm:left-15 md:left-25">
          {profile.imagemPerfil ? (
            <img
              src={toProxyUrl(withImageKitTransform(profile.imagemPerfil, { width: 400, quality: 80, format: "webp" }))}
              alt={profile.nome}
              className="h-28 w-28 rounded-full border-4 border-white bg-white object-cover shadow-sm md:h-32 md:w-32"
              loading="eager"
            />
          ) : (
            <div className="h-28 w-28 rounded-full border-4 border-white bg-gray-200 dark:bg-[var(--color-pallete-gray-dark)] shadow-sm md:h-32 md:w-32 flex items-center justify-center">
              <FiUser size={20} className="text-gray-400 dark:text-[var(--color-text-muted-dark)]" />
            </div>
          )}
        </div>

        {/* Barra de Contadores no canto direito, mesma altura da foto */}
        <div className="absolute -bottom-14 right-4 sm:-bottom-1/6 sm:right-15 md:-bottom-1/4 md:right-25 flex items-center gap-0 sm:gap-6 rounded-md border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] bg-white p-0.5 sm:p-4 shadow-sm dark:bg-[var(--color-pallete-card-dark)] whitespace-nowrap">
          <div className="text-center">
            <span className="block text-sm font-bold text-gray-800 dark:text-[var(--color-text-primary-dark)] sm:text-lg">{profile.stats.postsCount}</span>
            <span className="text-[8px] text-gray-400 dark:text-[var(--color-text-muted-dark)] uppercase font-bold tracking-wider sm:text-[10px]">{t("profile.posts", "Posts")}</span>
          </div>
          <div className="text-center border-x border-gray-100 dark:border-[var(--color-pallete-gray-dark)] px-1 sm:px-6">
            <span className="block text-sm font-bold text-gray-800 dark:text-[var(--color-text-primary-dark)] sm:text-lg">{profile.stats.followersCount}</span>
            <span className="text-[8px] text-gray-400 dark:text-[var(--color-text-muted-dark)] uppercase font-bold tracking-wider sm:text-[10px]">{t("profile.followers", "Seguidores")}</span>
          </div>
          <div className="text-center">
            <span className="block text-sm font-bold text-gray-800 dark:text-[var(--color-text-primary-dark)] sm:text-lg">{profile.stats.followingCount}</span>
            <span className="text-[8px] text-gray-400 dark:text-[var(--color-text-muted-dark)] uppercase font-bold tracking-wider sm:text-[10px]">{t("profile.following", "Seguindo")}</span>
          </div>
          {isFollowing !== null && profile.id !== userLoggedId && (
            <button
              onClick={isFollowing ? handleUnfollowProfile : handleFollowProfile}
              className="ml-2 px-3 py-1 rounded-lg text-xs font-medium transition-colors border bg-black text-white border-white hover:bg-gray-800 dark:bg-[var(--color-text-primary-dark)] dark:text-[var(--color-text-secondary-dark)] dark:border-[var(--color-text-secondary-dark)] dark:hover:bg-[var(--color-text-muted-dark)]"
            >
              {isFollowing ? t("profile.followingLabel", "Seguindo") : t("profile.follow", "Seguir")}
            </button>
          )}
        </div>
      </div>

      {/* Grid Centralizado de Informações */}
      <div className="mx-auto max-w-7xl px-4 pt-16 md:px-8">
        {/* Bloco de Nome, Bio e Métricas */}
        <div className="flex flex-col justify-between gap-6 border-b border-gray-200 dark:border-[var(--color-pallete-gray-dark)] pb-6 md:flex-row md:items-start">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900 dark:text-[var(--color-text-primary-dark)] md:text-2xl">{profile.nome}</h1>
            <p className="text-xs text-gray-400 dark:text-[var(--color-text-muted-dark)] md:text-sm">@{profile.nomeUsuario}</p>
            {profile.biografia && (
              <p className="mt-3 max-w-xl text-sm text-gray-600 dark:text-[var(--color-text-muted-dark)] whitespace-pre-line leading-relaxed">
                {profile.biografia}
              </p>
            )}
          </div>


        </div>

        {/* Bloco Inferior com as Imagens/Postagens */}
        <div className="mt-8">
          <h2 className="text-base font-bold text-gray-900 dark:text-[var(--color-text-primary-dark)] mb-4">{t("profile.myPublications", "Minhas Publicações")}</h2>

          {posts.length === 0 ? (
            <div className="grid grid-cols-3 gap-4 sm:grid-cols-1 md:grid-cols-2">
              {profile.id === userLoggedId && (
                <button
                  aria-label="Criar publicação"
                  className="cols-1 flex row-1 items-center justify-center rounded-xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] bg-white text-7xl text-pallete-dark-green-2 shadow-sm transition hover:border-pallete-muted-yellow hover:shadow-md dark:bg-[var(--color-pallete-card-dark)] dark:text-[var(--color-pallete-dark-green-dark)] dark:hover:border-[var(--color-pallete-muted-yellow-dark)]"
                  onClick={() => setIsCreatePostOpen(true)}
                  type="button"
                >
                  +
                </button>
              )}
              <div className="text-center cols-2 row-1 text-sm text-gray-400 dark:text-[var(--color-text-muted-dark)] py-16 bg-white rounded-xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] shadow-sm cols-1 sm:cols-1 md:cols-2 dark:bg-[var(--color-pallete-card-dark)]">
                {t("profile.noPublications", "Nenhuma publicação encontrada neste perfil.")}
              </div>
            </div>
          ) : (
            <>
              {/* Grid Responsivo das Publicações */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 grid-flow-row">
                {profile.id === userLoggedId && (
                  <button
                    aria-label="Criar publicação"
                    className="cols-1 flex min-w-0 items-center  justify-center rounded-xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] bg-white text-7xl text-pallete-dark-green-2 shadow-sm transition hover:border-pallete-muted-yellow hover:shadow-md dark:bg-[var(--color-pallete-card-dark)] dark:text-[var(--color-pallete-dark-green-dark)] dark:hover:border-[var(--color-pallete-muted-yellow-dark)]"
                    onClick={() => setIsCreatePostOpen(true)}
                    type="button"
                  >
                    <text className='-translate-y-1/16'>+</text>
                  </button>
                )}
                {posts.map((post) => (
                  <div key={post.id} className="overflow-hidden min-w-0 cols-1 rounded-xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] bg-white shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer dark:bg-[var(--color-pallete-card-dark)]" onClick={() => { window.location.href = `/posts/${post.slug || post.id}`; }}>
                    <div className="h-44 w-full bg-gray-50 flex items-center justify-center dark:bg-[var(--color-pallete-gray-dark)]">
                      {obterLinkDaImagem(post.imagens) ? (
                        <img
                          src={obterLinkDaImagem(post.imagens)}
                          alt={post.titulo}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="text-gray-400 dark:text-[var(--color-text-muted-dark)] text-xs translate-y-1/6">{t("cardPost.noImage", "Sem imagem")}</div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between">
                        {/* Título de tamanho 12, preto e negrito como definido */}
                        <h3 className="font-bold text-black dark:text-[var(--color-text-primary-dark)] text-[12px] line-clamp-2 leading-snug">{post.titulo}</h3>
                        {profile.id === userLoggedId && (
                          <button
                            onClick={(e) => handleDeletePost(post.slug, e)}
                            disabled={deletingPostId === post.slug}
                            className={`text-gray-400 hover:text-red-600 hover:bg-red-50 rounded p-1.5 transition-colors ${deletingPostId === post.slug ? 'opacity-50 cursor-not-allowed' : ''}`}
                            title="Excluir publicação"
                            aria-label="Excluir publicação"
                          >
                            <FiTrash2 size={14} strokeWidth={2} />
                          </button>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-400 dark:text-[var(--color-text-muted-dark)] mt-1 block">
                        {new Date(post.dataPostagem).toLocaleDateString(i18n.language === "en" ? "en-US" : "pt-BR")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Botão Paginador Otimizado */}
              {hasMore && (
                <div className="mt-8 flex justify-center">
                  <button
                    onClick={carregarMaisPosts}
                    disabled={loadingPosts}
                    className="rounded-full bg-orange-500 px-6 py-2 text-xs font-semibold text-white shadow-sm hover:bg-orange-600 transition-colors disabled:bg-orange-300"
                  >
                    {loadingPosts ? t("profile.buscando", "Buscando...") : t("profile.loadMorePublications", "Carregar mais publicações")}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {profile.id === userLoggedId && isCreatePostOpen && (
        <CreatePost
          authorId={profile.id}
          onClose={() => setIsCreatePostOpen(false)}
          onPostCreated={carregarPerfilCompleto}
          profileImage={toProxyUrl(profile.imagemPerfil) || 'https://placeholder.com'}
          userName={profile.nomeUsuario ? `@${profile.nomeUsuario}` : profile.nome}
        />
      )}

      {/* Modal de confirmação de exclusão */}
      {confirmDeleteSlug && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setConfirmDeleteSlug(null)}>
          <div
            className="bg-white rounded-2xl p-6 shadow-2xl w-full max-w-sm dark:bg-[var(--color-pallete-card-dark)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-900 dark:text-[var(--color-text-primary-dark)] mb-2">{t("profile.deletePublicationConfirm", "Excluir publicação")}</h3>
            <p className="text-gray-600 dark:text-[var(--color-text-muted-dark)] mb-6">
              {t("profile.deletePublicationConfirm", "Tem certeza que deseja excluir esta publicação? Esta ação não poderá ser desfeita.")}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDeleteSlug(null)}
                className="px-4 py-2 rounded-lg text-gray-600 dark:text-[var(--color-text-muted-dark)] hover:bg-gray-100 dark:hover:bg-[var(--color-pallete-gray-dark)] transition-colors"
              >
                {t("common.cancel", "Cancelar")}
              </button>
              <button
                onClick={executarDeletePost}
                disabled={deletingPostId === confirmDeleteSlug}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deletingPostId === confirmDeleteSlug ? t("post.deleting", "Excluindo...") : t("postActions.deletePost", "Excluir")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
