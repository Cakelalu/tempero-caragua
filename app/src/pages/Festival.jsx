import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toProxyUrl } from "../utils/imageProxy";
import { withImageKitTransform } from "../utils/imageTransform";
import { useTranslation } from "react-i18next";

const API_BASE_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");

export default function Festival() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const navigate = useNavigate();

  const [festival, setFestival] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [solicitando, setSolicitando] = useState(null);
  const [solicitado, setSolicitado] = useState(null);

  const getUserLogged = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.id ? user : null;
    } catch {
      return null;
    }
  };

  const userLogged = getUserLogged();

  const carregarFestival = async () => {
    if (!slug) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/festivais/${slug}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError(t("festivals.naoEncontrado", "Festival não encontrado."));
          return;
        }
        throw new Error(t("festivals.erroCarregar", "Não foi carregar o festival."));
      }

      const data = await response.json();
      setFestival(data.data || null);
    } catch (err) {
      setError(err.message || t("festivals.erroCarregar", "Não foi carregar o festival."));
    } finally {
      setLoading(false);
    }
  };

  const solicitarInclusao = async (postSlug) => {
    if (!userLogged) {
      navigate("/login");
      return;
    }

    setSolicitando(postSlug);
    try {
      const response = await fetch(`${API_BASE_URL}/post-festival-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ postSlug, festivalId: festival.id }),
      });

      if (response.status === 409) {
        setSolicitado(postSlug);
        return;
      }

      if (!response.ok) throw new Error(t("moderator.erroAdicionarPosts", "Erro ao solicitar inclusão"));

      setSolicitado(postSlug);
    } catch (err) {
      console.error(err);
    } finally {
      setSolicitando(null);
    }
  };

  const obterImagemCapa = (post) => {
    if (!post?.imagens) return null;
    try {
      const parsed = typeof post.imagens === "string" ? JSON.parse(post.imagens) : post.imagens;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : null;
    } catch {
      return null;
    }
  };

  const jaSolicitado = (postSlug) => solicitado === postSlug;
  const estaSolicitando = (postSlug) => solicitando === postSlug;

  useEffect(() => {
    (async () => {
      await carregarFestival();
    })();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)]">
        <p className="text-pallete-green dark:text-[var(--color-pallete-green-dark)] font-medium animate-pulse">
          {t("common.loading", "Carregando festival...")}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] py-12 px-4 text-center">
        <h1 className="text-lg font-medium text-red-600 dark:text-red-400">{error}</h1>
        <button
          onClick={() => navigate("/festivais")}
          className="mt-4 bg-pallete-green text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors"
        >
          {t("festivals.voltar", "Voltar aos festivais")}
        </button>
      </div>
    );
  }

  if (!festival) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] py-12 px-4 text-center">
        <h1 className="text-lg font-medium text-red-600 dark:text-red-400">
          {t("festivals.naoEncontrado", "Festival não encontrado.")}
        </h1>
        <button
          onClick={() => navigate("/festivais")}
          className="mt-4 bg-pallete-green text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors"
        >
          {t("festivals.voltar", "Voltar aos festivais")}
        </button>
      </div>
    );
  }

  const posts = festival.posts || [];
  const ehPermanente = !festival.dataFim;

  return (
    <div className="min-h-screen bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
      {/* Header do festival */}
      <div className="relative h-64 sm:h-80 lg:h-96 w-full overflow-hidden">
        {festival.imagem ? (
          <img
            src={toProxyUrl(withImageKitTransform(festival.imagem, { width: 1600, quality: 80, format: "webp" }))}
            alt={festival.nome}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center">
            <span className="text-white font-bold text-xl sm:text-2xl">{festival.nome}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 sm:p-8 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  ehPermanente
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                }`}
                >
                  {ehPermanente ? "🏷️ " : "📅 "}
                  {ehPermanente ? t("festivals.permanente", "Permanente") : t("festivals.comDataFim", "Com data de fim")}
                </span>
                <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2 sm:mt-0">
                  {festival.nome}
                </h1>
              </div>
              {festival.local && (
                <div className="flex items-center gap-2 text-white/90">
                  <span>📍</span>
                  <span className="text-sm sm:text-base">{festival.local}</span>
                </div>
              )}
            </div>
            <p className="mt-4 text-lg text-white/90 max-w-2xl">
              {festival.descricao || t("festivals.semDescricao", "Sem descrição")}
            </p>
            <div className="mt-4 flex items-center gap-4 text-white/80 text-sm">
              <span>📅 {t("festivals.inicio", "Início")}: {new Date(festival.dataInicio).toLocaleString("pt-BR")}</span>
              {festival.dataFim && (
                <span>📅 {t("festivals.fim", "Fim")}: {new Date(festival.dataFim).toLocaleString("pt-BR")}</span>
              )}
              <span>📝 {t("festivals.postsCount", "Posts")}: {posts.length}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
              {t("festivals.postsRelacionados", "Posts relacionados")}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {t("festivals.abrirPost", "Clique em um card para ler a postagem completa.")}
            </p>
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 dark:text-[var(--color-text-muted-dark)] text-lg">
              {t("festivals.semPosts", "Nenhum post relacionado a este festival ainda.")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => {
              const imagem = obterImagemCapa(post);
              const autor = post.user?.nomeUsuario || post.user?.nome || t("common.unknownAuthor", "Autor desconhecido");
              const likes = post._count?.liked || 0;
              const jaPediu = jaSolicitado(post.slug);
              const estaPedindo = estaSolicitando(post.slug);

              return (
                <div key={post.slug} className="relative group">
                  <a
                    href={`/posts/${post.slug}`}
                    className="block rounded-xl overflow-hidden bg-white border border-gray-100 shadow-sm hover:shadow-md transition-colors dark:bg-[var(--color-pallete-card-dark)] dark:border-[var(--color-pallete-gray-dark)]"
                  >
                    <div className="relative h-48 w-full bg-gray-200 dark:bg-[var(--color-pallete-gray-dark)]">
                      {imagem ? (
                        <img
                          src={toProxyUrl(withImageKitTransform(imagem, { width: 800, quality: 70, format: "webp" }))}
                          alt={post.titulo}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-gray-400 dark:text-[var(--color-text-muted-dark)] text-xs">
                          {t("cardPost.noImage", "Sem imagem")}
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                        ❤️ {likes}
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 dark:text-[var(--color-text-primary-dark)] line-clamp-2 mb-2 text-sm sm:text-base">
                        {post.titulo}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-[var(--color-text-muted-dark)] mb-3">
                        {t("cardPost.by", "por")} {autor}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-[var(--color-text-muted-dark)]">
                        {new Date(post.dataPostagem).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </a>

                  {/* Botão para pedir inclusão no festival */}
                  <button
                    onClick={() => solicitarInclusao(post.slug)}
                    disabled={estaPedindo || jaPediu || !userLogged}
                    className={`absolute bottom-2 left-2 right-2 ${userLogged ? "bg-pallete-green text-white" : "bg-gray-400 text-gray-200"} ${jaPediu ? "opacity-50 cursor-not-allowed" : ""} text-xs font-medium px-3 py-1.5 rounded-md transition-all hover:opacity-90 disabled:cursor-not-allowed`}
                  >
                    {estaPedindo ? t("festivals.solicitando", "Solicitando...") : jaPediu ? t("festivals.solicitado", "Solicitado") : t("festivals.pedirInclusao", "Pedir inclusão neste festival")}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
