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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [festivalModalOpen, setFestivalModalOpen] = useState(false);
  const [denunciasModalOpen, setDenunciasModalOpen] = useState(false);
  const [banirModalOpen, setBanirModalOpen] = useState(false);

  const API_URL = `${import.meta.env.VITE_PUBLIC_API_URL}`;

  const getUserLogged = useCallback(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.id ? user : null;
    } catch {
      return null;
    }
  }, []);

  const userLogged = getUserLogged();

  const carregarRelatorios = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!userLogged) {
      setError(t("moderator.notLogged", "Usuário não autenticado."));
      setLoading(false);
      return;
    }

    try {
      const postsRes = await fetch(`${API_URL}/moderador/posts-mais-curtidos?limit=10`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!postsRes.ok) throw new Error(t("moderator.erroPostsCurtidos", "Não foi carregar postagens mais curtidas."));
      const postsData = await postsRes.json();
      setPostsCurtidos(postsData.data || postsData || []);

      const usuariosRes = await fetch(`${API_URL}/moderador/usuarios-mais-postagens?limit=10`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!usuariosRes.ok) throw new Error(t("moderator.erroUsuariosPosts", "Não foi carregar usuários com mais postagens."));
      const usuariosData = await usuariosRes.json();
      setUsuariosMaisPosts(usuariosData.data || usuariosData || []);

      const novosRes = await fetch(`${API_URL}/moderador/ultimos-usuarios?limit=10`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!novosRes.ok) throw new Error(t("moderator.erroNovosUsuarios", "Não foi carregar últimos usuários cadastrados."));
      const novosData = await novosRes.json();
      setUsuariosNovos(novosData.data || novosData || []);

      const bansRes = await fetch(`${API_URL}/moderador/historico-banimentos?limit=10`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!bansRes.ok) throw new Error(t("moderator.erroBanimentos", "Não foi carregar histórico de banimentos."));
      const bansData = await bansRes.json();
      setBanimentos(bansData.data || bansData || []);
    } catch (err) {
      setError(err.message || t("moderator.erroGeral", "Erro ao carregar relatórios."));
    } finally {
      setLoading(false);
    }
  }, [userLogged, API_URL, t]);

  useEffect(() => {
    const timer = setTimeout(() => carregarRelatorios(), 0);
    return () => clearTimeout(timer);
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
      carregarRelatorios();
    } catch (err) {
      setError(err.message || t("moderator.erroDesbanir", "Não foi possível desfazer o banimento."));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)]">
        <div className="text-pallete-green dark:text-[var(--color-pallete-green-dark)] font-medium animate-pulse">
          {t("moderator.loading", "Carregando relatórios...")}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-pallete-background dark:bg-[var(--color-pallete-surface-dark)]">
        <div className="text-red-500 dark:text-red-400 font-medium mb-4">{error}</div>
        <button
          onClick={carregarRelatorios}
          className="bg-pallete-green text-white px-6 py-2 rounded-lg hover:opacity-90 transition-colors"
        >
          {t("common.tryAgain", "Tentar novamente")}
        </button>
      </div>
    );
  }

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
                          {post.dataPostagem ? new Date(post.dataPostagem).toLocaleDateString('pt-BR') : '-'}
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
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('pt-BR') : '-'}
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
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('pt-BR') : '-'}
                        </td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                          {u.updatedAt ? new Date(u.updatedAt).toLocaleDateString('pt-BR') : '-'}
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
                          {b.banidoEm || b.createdAt ? new Date(b.banidoEm || b.createdAt).toLocaleDateString('pt-BR') : '-'}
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
