import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from "react-i18next";
import AdicionarFestivalModal from '../components/modals/AdicionarFestivalModal';
import DenunciasModal from '../components/modals/DenunciasModal';
import BanirContaModal from '../components/modals/BanirContaModal';

export default function Moderator() {
  const { t } = useTranslation();

  const [postsCurtidos, setPostsCurtidos] = useState([]);
  const [usuariosMaisPosts, setUsuariosMaisPosts] = useState([]);
  const [usuariosNovos, setUsuariosNovos] = useState([]);
  const [banimentos, setBanimentos] = useState([]);
  const [requisicoesFestival, setRequisicoesFestival] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [festivalModalOpen, setFestivalModalOpen] = useState(false);
  const [denunciasModalOpen, setDenunciasModalOpen] = useState(false);
  const [banirModalOpen, setBanirModalOpen] = useState(false);

  const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || 'http://localhost:4500').replace(/\/$/, '');

  const getUserLogged = useCallback(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.id ? user : null;
    } catch {
      return null;
    }
  }, []);

  const [userLogged] = useState(getUserLogged());

  const carregarRelatorios = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!userLogged) {
      setError(t("moderator.notLogged", "Usuário não autenticado."));
      setLoading(false);
      return;
    }

    try {
      // Carregar todos os relatórios em paralelo
      const [
        postsRes,
        usuariosRes,
        novosRes,
        bansRes,
        reqsRes
      ] = await Promise.all([
        fetch(`${API_URL}/moderador/posts-mais-curtidos?limit=10`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
        fetch(`${API_URL}/moderador/usuarios-mais-postagens?limit=10`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
        fetch(`${API_URL}/moderador/ultimos-usuarios?limit=10`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
        fetch(`${API_URL}/moderador/historico-banimentos?limit=10`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
        fetch(`${API_URL}/moderador/festival-requests`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        }),
      ]);

      if (!postsRes.ok) throw new Error(t("moderator.erroPostsCurtidos", "Não foi carregar postagens mais curtidas."));
      const postsData = await postsRes.json();
      setPostsCurtidos(postsData.data || postsData || []);

      if (!usuariosRes.ok) throw new Error(t("moderator.erroUsuariosPosts", "Não foi carregar usuários com mais postagens."));
      const usuariosData = await usuariosRes.json();
      setUsuariosMaisPosts(usuariosData.data || usuariosData || []);

      if (!novosRes.ok) throw new Error(t("moderator.erroNovosUsuarios", "Não foi carregar últimos usuários cadastrados."));
      const novosData = await novosRes.json();
      setUsuariosNovos(novosData.data || novosData || []);

      if (!bansRes.ok) throw new Error(t("moderator.erroBanimentos", "Não foi carregar histórico de banimentos."));
      const bansData = await bansRes.json();
      setBanimentos(bansData.data || bansData || []);

      if (!reqsRes.ok) throw new Error(t("moderator.erroGeral", "Erro ao carregar requisições de festival."));
      const reqsData = await reqsRes.json();
      setRequisicoesFestival(reqsData.data || reqsData || []);
    } catch (err) {
      const mensagem = err.message || t("moderator.erroGeral", "Erro ao carregar relatórios.");

      // Se for erro de autenticação (401), redireciona para login
      if (err.message?.includes('401') || err.message?.includes('Token não enviado') || err.message?.includes('Token inválido') || err.message?.includes('Token revogado') || err.message?.includes('Falha na autenticação') || err.message?.includes('Usuário não autenticado')) {
        localStorage.removeItem("user");
        sessionStorage.removeItem("tempero_2fa_temp_token");
        sessionStorage.removeItem("tempero_2fa_email");
        window.dispatchEvent(new Event("auth-change"));
        window.location.href = "/login";
        return;
      }

      // Se for erro 403 (moderador sem 2FA configurado), redireciona para setup
      if (err.message?.includes('403') || err.message?.includes('TWO_FACTOR_SETUP_REQUIRED') || err.message?.includes('Configuração de autenticação de dois fatores é obrigatória')) {
        window.location.href = "/verificar-2fa?setup=true";
        return;
      }

      setError(mensagem);
    } finally {
      setLoading(false);
    }
  }, [userLogged, API_URL, t]);

  useEffect(() => {
    async function load() {
      await carregarRelatorios();
    }
    load();

    // Escuta eventos de auth-change para recarregar quando houver login/logout
    const handleAuthChange = () => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      if (user.id) {
        // Usuário fez login, recarrega a página
        window.location.reload();
      }
    };

    window.addEventListener("auth-change", handleAuthChange);
    return () => window.removeEventListener("auth-change", handleAuthChange);
  }, [carregarRelatorios]);

  const formatarTempoRestante = (expiresAt) => {
    if (!expiresAt) return t("moderator.permanente", "Permanente");
    const diff = new Date(expiresAt) - new Date();
    if (diff <= 0) return t("moderator.expirado", "Expirado");
    const dias = Math.floor(diff / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${dias}d ${horas}h`;
  };

  const desfazerBanimento = async (usuarioId) => {
    if (!window.confirm(t("moderator.confirmDesbanir", "Tem certeza que deseja desfazer o banimento deste usuário?"))) return;

    try {
      const res = await fetch(`${API_URL}/moderador/desbanir/${usuarioId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) throw new Error(t("moderator.erroDesbanir", "Não foi possível desfazer o banimento."));
      await carregarRelatorios();
    } catch (err) {
      setError(err.message || t("moderator.erroDesbanir", "Não foi possível desfazer o banimento."));
    }
  };

  const aprovarRequisicao = async (requisicaoId) => {
    try {
      const res = await fetch(`${API_URL}/moderador/festival-requests/${requisicaoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACEITO' }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error(t("moderator.erroGeral", "Erro ao aprovar requisição."));
      await carregarRelatorios();
    } catch (err) {
      setError(err.message || t("moderator.erroGeral", "Erro ao aprovar requisição."));
    }
  };

  const rejeitarRequisicao = async (requisicaoId) => {
    try {
      const res = await fetch(`${API_URL}/moderador/festival-requests/${requisicaoId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REJEITADO' }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error(t("moderator.erroGeral", "Erro ao rejeitar requisição."));
      await carregarRelatorios();
    } catch (err) {
      setError(err.message || t("moderator.erroGeral", "Erro ao rejeitar requisição."));
    }
  };

  // Se não está autenticado, mostrar aviso
  if (!userLogged) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] text-center p-6">
        <div className="text-red-500 dark:text-red-400 font-medium mb-4">
          {t("moderator.notLogged", "Usuário não autenticado.")}
        </div>
        <button
          onClick={() => window.location.href = "/login"}
          className="bg-pallete-green text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors"
        >
          {t("common.tryAgain", "Fazer login")}
        </button>
      </div>
    );
  }

  // Se está carregando, mostrar loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)]">
        <div className="text-pallete-green dark:text-[var(--color-pallete-green-dark)] font-medium animate-pulse">
          {t("moderator.loading", "Carregando relatórios...")}
        </div>
      </div>
    );
  }

  // Se há erro, mostrar erro mas ainda permitir abrir modais
  return (
    <div className="min-h-screen bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)] text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-pallete-green dark:text-[var(--color-pallete-green-dark)]">
              🔐 {t("moderator.title", "Área do Moderador")}
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              {t("moderator.subtitle", "Relatórios e ferramentas de moderação da comunidade.")}
            </p>
          </div>
          {userLogged && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-pallete-green/10 dark:bg-[var(--color-pallete-green-dark)]/20 border border-pallete-green/20 dark:border-[var(--color-pallete-green-dark)]/30 text-pallete-green dark:text-[var(--color-pallete-green-dark)] text-sm font-medium">
              {t("moderator.loggedAs", "Logado como")}: {userLogged.nome || userLogged.email}
            </div>
          )}
        </header>

        {/* Erro de carregamento (se houver) */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-100 dark:border-red-900/20">
            <p className="text-sm font-medium">{error}</p>
            <button
              onClick={carregarRelatorios}
              className="mt-2 text-xs text-pallete-green dark:text-pallete-green underline"
            >
              {t("common.tryAgain", "Tentar novamente")}
            </button>
          </div>
        )}

        {/* Ações rápidas */}
        <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => setFestivalModalOpen(true)}
            className="bg-pallete-green text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-colors flex items-center justify-center gap-2"
          >
            ➕ {t("moderator.addFestival", "Adicionar Festival")}
          </button>
          <button
            onClick={() => setDenunciasModalOpen(true)}
            className="bg-pallete-green text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-colors flex items-center justify-center gap-2"
          >
            📋 {t("moderator.readReports", "Ler Denúncias")}
          </button>
          <button
            onClick={() => setBanirModalOpen(true)}
            className="bg-red-500 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-colors flex items-center justify-center gap-2"
          >
            🚫 {t("moderator.banAccount", "Banir Conta")}
          </button>
        </div>

        {/* Grid de relatórios */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* 1. Postagens mais curtidas */}
          <section className="lg:col-span-2 bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-sm border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)] flex justify-between items-center">
              <h2 className="text-lg font-bold">{t("moderator.topPosts", "Postagens Mais Curtidas")}</h2>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                {postsCurtidos.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm divide-y divide-gray-100 dark:divide-[var(--color-pallete-gray-dark)]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)]">
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.titulo", "Título")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.feitoPor", "Feito por")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.criadoEm", "Criado em")}</th>
                    <th className="px-4 py-3 text-right text-gray-500 dark:text-gray-400 font-medium">{t("moderator.curtidas", "Curtidas")}</th>
                  </tr>
                </thead>
                <tbody>
                  {postsCurtidos.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        {t("moderator.semPostsCurtidos", "Nenhuma postagem encontrada.")}
                      </td>
                    </tr>
                  ) : (
                    postsCurtidos.map((post) => (
                      <tr key={post.slug || post.id} className="hover:bg-gray-50 dark:hover:bg-[var(--color-pallete-surface-dark)]/50">
                        <td className="px-4 py-3 text-gray-900 dark:text-[var(--color-text-primary-dark)] font-medium">
                          {post.titulo || t("common.noTitle", "Sem título")}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {post.autorNome || post.nomeUsuario || t("common.unknownAuthor", "Usuário")}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {post.dataPostagem ? new Date(post.dataPostagem).toLocaleString('pt-BR') : '-'}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-pallete-green dark:text-[var(--color-pallete-green-dark)]">
                          {post.quantidadeCurtidas ?? post.curtidas ?? 0}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* 2. Usuários com mais postagens */}
          <section className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-sm border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)] flex justify-between items-center">
              <h2 className="text-lg font-bold">{t("moderator.topUsers", "Usuários com Mais Postagens")}</h2>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                {usuariosMaisPosts.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm divide-y divide-gray-100 dark:divide-[var(--color-pallete-gray-dark)]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)]">
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.nome", "Nome")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.cadastradoEm", "Cadastrado em")}</th>
                    <th className="px-4 py-3 text-right text-gray-500 dark:text-gray-400 font-medium">{t("moderator.qtdPosts", "Qtd. Postagens")}</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosMaisPosts.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        {t("moderator.semUsuarios", "Nenhum usuário encontrado.")}
                      </td>
                    </tr>
                  ) : (
                    usuariosMaisPosts.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-[var(--color-pallete-surface-dark)]/50">
                        <td className="px-4 py-3 text-gray-900 dark:text-[var(--color-text-primary-dark)] font-medium">
                          {u.nome || t("common.unknownAuthor", "Usuário")}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {u.createdAt ? new Date(u.createdAt).toLocaleString('pt-BR') : '-'}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-pallete-green dark:text-[var(--color-pallete-green-dark)]">
                          {u.quantidadePosts ?? u.postCount ?? 0}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. Últimos usuários cadastrados */}
          <section className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-sm border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)] flex justify-between items-center">
              <h2 className="text-lg font-bold">{t("moderator.newUsers", "Últimos Usuários Cadastrados")}</h2>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                {usuariosNovos.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm divide-y divide-gray-100 dark:divide-[var(--color-pallete-gray-dark)]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)]">
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.nome", "Nome")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.cadastradoEm", "Cadastrado em")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.atualizadoEm", "Atualizado em")}</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosNovos.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        {t("moderator.semUsuarios", "Nenhum usuário encontrado.")}
                      </td>
                    </tr>
                  ) : (
                    usuariosNovos.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-[var(--color-pallete-surface-dark)]/50">
                        <td className="px-4 py-3 text-gray-900 dark:text-[var(--color-text-primary-dark)] font-medium">
                          {u.nome || t("common.unknownAuthor", "Usuário")}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {u.createdAt ? new Date(u.createdAt).toLocaleString('pt-BR') : '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {u.updatedAt ? new Date(u.updatedAt).toLocaleString('pt-BR') : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. Histórico de banimentos */}
          <section className="lg:col-span-2 bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-sm border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)] flex justify-between items-center">
              <h2 className="text-lg font-bold">{t("moderator.banHistory", "Histórico de Banimentos")}</h2>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                {banimentos.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm divide-y divide-gray-100 dark:divide-[var(--color-pallete-gray-dark)]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)]">
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.nome", "Nome")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.banidoEm", "Banido em")}</th>
                    <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.tempoRestante", "Tempo Restante")}</th>
                    <th className="px-4 py-3 text-right text-gray-500 dark:text-gray-400 font-medium">{t("moderator.acao", "Ação")}</th>
                  </tr>
                </thead>
                <tbody>
                  {banimentos.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                        {t("moderator.semBanimentos", "Nenhum banimento registrado.")}
                      </td>
                    </tr>
                  ) : (
                    banimentos.map((b) => (
                      <tr key={b.id || b.usuarioId} className="hover:bg-gray-50 dark:hover:bg-[var(--color-pallete-surface-dark)]/50">
                        <td className="px-4 py-3 text-gray-900 dark:text-[var(--color-text-primary-dark)] font-medium">
                          {b.nomeUsuario || b.nome || t("common.unknownAuthor", "Usuário")}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {b.banidoEm || b.createdAt ? new Date(b.banidoEm || b.createdAt).toLocaleString('pt-BR') : '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {formatarTempoRestante(b.expiresAt || b.dataFim)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => desfazerBanimento(b.id || b.usuarioId)}
                            className="text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
                          >
                            {t("moderator.desfazer", "Desfazer Banimento")}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* 5. Requisições de Posts para Festival */}
        <section className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-xl shadow-sm border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)] flex justify-between items-center">
            <h2 className="text-lg font-bold">{t("moderator.requisicoesFestival", "Requisições de Posts para Festival")}</h2>
            <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
              {requisicoesFestival.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm divide-y divide-gray-100 dark:divide-[var(--color-pallete-gray-dark)]">
              <thead>
                <tr className="bg-gray-50 dark:bg-[var(--color-pallete-surface-dark)]">
                  <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.solicitante", "Solicitante")}</th>
                  <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.postPara", "Post para o festival")}</th>
                  <th className="px-4 py-3 text-left text-gray-500 dark:text-gray-400 font-medium">{t("moderator.statusPendente", "Pendente")}</th>
                  <th className="px-4 py-3 text-right text-gray-500 dark:text-gray-400 font-medium">{t("moderator.acao", "Ação")}</th>
                </tr>
              </thead>
              <tbody>
                {requisicoesFestival.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      {t("moderator.semRequisicoes", "Nenhuma requisição pendente.")}
                    </td>
                  </tr>
                ) : (
                  requisicoesFestival.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-[var(--color-pallete-surface-dark)]/50">
                      <td className="px-4 py-3 text-gray-900 dark:text-[var(--color-text-primary-dark)] font-medium">
                        {r.usuario?.nome || r.usuario?.nomeUsuario || t("common.unknownAuthor", "Usuário")}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        {r.festival?.nome || t("common.naoDisponivel", "N/A")}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                        <span className="px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                          {t("moderator.requisicaoPendente", "Pendente")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => aprovarRequisicao(r.id)}
                            className="px-3 py-1 text-xs text-white bg-green-600 rounded hover:bg-green-700 font-medium transition-colors"
                          >
                            {t("moderator.aprovar", "Aprovar")}
                          </button>
                          <button
                            onClick={() => rejeitarRequisicao(r.id)}
                            className="px-3 py-1 text-xs text-red-600 bg-red-50 rounded hover:bg-red-100 font-medium transition-colors dark:text-red-400 dark:bg-red-900/20"
                          >
                            {t("moderator.rejeitar", "Rejeitar")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Modais */}
        <AdicionarFestivalModal
          isOpen={festivalModalOpen}
          onClose={() => setFestivalModalOpen(false)}
          onSuccess={carregarRelatorios}
        />
        <DenunciasModal
          isOpen={denunciasModalOpen}
          onClose={() => setDenunciasModalOpen(false)}
          onSuccess={carregarRelatorios}
        />
        <BanirContaModal
          isOpen={banirModalOpen}
          onClose={() => setBanirModalOpen(false)}
          onSuccess={carregarRelatorios}
        />
      </div>
    </div>
  );
}
