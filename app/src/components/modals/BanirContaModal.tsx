import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

interface BanirContaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BanirContaModal({
  isOpen,
  onClose,
  onSuccess,
}: BanirContaModalProps) {
  const { t } = useTranslation();
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [banidos, setBanidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pesquisa, setPesquisa] = useState("");
  const [banindo, setBanindo] = useState<string | null>(null); // id sendo banido
  const [desbanindo, setDesbanindo] = useState<string | null>(null); // id sendo desbanido

  // Tempo de banimento selecionado (dias)
  const [tempoBanimento, setTempoBanimento] = useState(""); // "" = permanente

  useEffect(() => {
    if (isOpen) {
      carregarDados();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const carregarDados = async () => {
    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");

      // Carrega usuários (não moderadores)
      const usuariosRes = await fetch(`${API_URL}/moderador/ultimos-usuarios?limit=100`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!usuariosRes.ok) throw new Error(t("moderator.erroBanidos", "Erro ao carregar contas."));
      const usuariosData = await usuariosRes.json();
      const listaUsuarios = (usuariosData.data || usuariosData || []).filter(
        (u: any) => u.tipo !== "MODERATOR"
      );

      // Carrega banidos (inclui dados do usuário)
      const banidosRes = await fetch(`${API_URL}/moderador/historico-banimentos?limit=100`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!banidosRes.ok) throw new Error(t("moderator.erroBanimentos", "Erro ao carregar banimentos."));
      const banidosData = await banidosRes.json();
      const listaBanimentos = banidosData.data || banidosData || [];
      const listaBanidos = listaBanimentos.map((b: any) => b.usuarioId);

      // Adiciona usuários banidos que não estão na lista de usuarios
      const usuariosIds = new Set(listaUsuarios.map((u: any) => u.id));
      const usuariosBanidosExtras = listaBanimentos
        .filter((b: any) => b.usuario && !usuariosIds.has(b.usuario.id))
        .map((b: any) => ({
          id: b.usuario.id,
          nome: b.usuario.nomeUsuario || b.usuario.nome,
          nomeUsuario: b.usuario.nomeUsuario,
          email: b.usuario.email,
          tipo: b.usuario.tipo,
          createdAt: b.usuario.createdAt,
        }));

      setUsuarios([...listaUsuarios, ...usuariosBanidosExtras]);
      setBanidos(listaBanidos);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroGeral", "Erro ao carregar dados."));
    } finally {
      setLoading(false);
    }
  };

  const usuarioEstaBanido = (usuarioId: string) => banidos.includes(usuarioId);

  const usuariosFiltrados = usuarios.filter((u: any) => {
    const nome = (u.nomeUsuario || u.nome || "").toLowerCase();
    const email = (u.email || "").toLowerCase();
    const termo = pesquisa.toLowerCase();
    return nome.includes(termo) || email.includes(termo);
  });

  const banirUsuario = async (id: string) => {
    const motivo = window.prompt(t("moderator.motivoBanimento", "Informe o motivo do banimento:"));
    if (!motivo) return;

    // Calcula dataFim se houver tempo especificado
    let dataFim: string | undefined;
    if (tempoBanimento) {
      const dias = parseInt(tempoBanimento, 10);
      if (!isNaN(dias) && dias > 0) {
        const fim = new Date();
        fim.setDate(fim.getDate() + dias);
        dataFim = fim.toISOString();
      }
    }

    setBanindo(id);
    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      const res = await fetch(`${API_URL}/moderador/banir/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo, dataFim }),
        credentials: "include",
      });
      if (!res.ok) throw new Error(t("moderator.erroBanir", "Erro ao banir usuário."));
      onSuccess();
      setTempoBanimento("");
      await carregarDados();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroBanir", "Erro ao banir usuário."));
    } finally {
      setBanindo(null);
    }
  };

  const desbanirUsuario = async (id: string) => {
    if (!window.confirm(t("moderator.confirmDesbanir", "Tem certeza que deseja desfazer o banimento deste usuário?")))
      return;

    setDesbanindo(id);
    try {
      const API_URL = (import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500").replace(/\/$/, "");
      const res = await fetch(`${API_URL}/moderador/desbanir/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error(t("moderator.erroDesbanir", "Não foi possível desfazer o banimento."));
      await carregarDados();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("moderator.erroDesbanir", "Não foi possível desfazer o banimento."));
    } finally {
      setDesbanindo(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-pallete-background dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-6 max-w-2xl w-full mx-4 shadow-xl border border-[var(--color-pallete-gray-dark)] max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-pallete-dark-green dark:text-[var(--color-text-primary-dark)]">
            {t("moderator.banirConta", "Banir Conta")}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-secondary dark:text-[var(--color-text-muted-dark)] hover:text-pallete-dark-green dark:hover:text-[var(--color-text-primary-dark)]"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Campo de pesquisa */}
        <div className="mb-4">
          <input
            type="text"
            placeholder={t("moderator.pesquisarConta", "Pesquisar conta por nome ou email")}
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] text-secondary dark:text-[var(--color-text-primary-dark)] focus:outline-none focus:ring-2 focus:ring-pallete-green"
          />
        </div>

        {/* Tempo de banimento */}
        <div className="mb-4 flex items-center gap-3">
          <label className="text-sm font-medium text-secondary dark:text-[var(--color-text-primary-dark)]">
            {t("moderator.tempoBanimento", "Tempo de banimento (dias)")}
          </label>
          <input
            type="number"
            min="1"
            value={tempoBanimento}
            onChange={(e) => setTempoBanimento(e.target.value)}
            placeholder={t("moderator.permanente", "Permanente")}
            className="w-24 px-3 py-2 rounded-lg border border-gray-300 dark:border-[var(--color-pallete-gray-dark)] bg-white dark:bg-[var(--color-pallete-surface-dark)] text-secondary dark:text-[var(--color-text-primary-dark)] focus:outline-none focus:ring-2 focus:ring-pallete-green"
          />
          <span className="text-xs text-secondary dark:text-[var(--color-text-muted-dark)] ml-2">
            {t("moderator.deixarVazio", "Deixe vazio para permanente")}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {loading ? (
            <div className="text-center py-8 text-secondary dark:text-[var(--color-text-muted-dark)]">
              {t("moderator.loading", "Carregando contas...")}
            </div>
          ) : usuariosFiltrados.length === 0 ? (
            <div className="text-center py-8 text-secondary dark:text-[var(--color-text-muted-dark)]">
              {pesquisa ? t("moderator.semResultado", "Nenhuma conta encontrada.") : t("moderator.semContas", "Nenhuma conta encontrada.")}
            </div>
          ) : (
            usuariosFiltrados.map((usuario: any) => {
              const estaBanido = usuarioEstaBanido(usuario.id);
              return (
                <div
                  key={usuario.id}
                  className="border border-gray-200 dark:border-[var(--color-pallete-gray-dark)] rounded-xl p-4 bg-white dark:bg-[var(--color-pallete-surface-dark)]"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold text-secondary dark:text-[var(--color-text-primary-dark)]">
                        {usuario.nomeUsuario || usuario.nome || t("common.unknownUser", "Usuário")}
                      </h3>
                      <p className="text-sm text-secondary dark:text-[var(--color-text-muted-dark)]">
                        {usuario.email}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        estaBanido
                          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      }`}
                    >
                      {estaBanido ? t("moderator.banido", "BANIDO") : t("moderator.ativo", "ATIVO")}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
                    <div className="text-xs text-secondary dark:text-[var(--color-text-muted-dark)]">
                      {t("moderator.cadastradoEm", "Cadastrado em")}: {usuario.createdAt ? new Date(usuario.createdAt).toLocaleString('pt-BR') : t("common.naoDisponivel", "N/A")}
                    </div>
                    {estaBanido ? (
                      <button
                        onClick={() => desbanirUsuario(usuario.id)}
                        disabled={desbanindo === usuario.id}
                        className="px-3 py-1 rounded text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 disabled:opacity-50"
                      >
                        {desbanindo === usuario.id ? t("moderator.processando", "Processando...") : t("moderator.desbanir", "Desbanir")}
                      </button>
                    ) : (
                      <button
                        onClick={() => banirUsuario(usuario.id)}
                        disabled={banindo === usuario.id}
                        className="px-3 py-1 rounded text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 disabled:opacity-50"
                      >
                        {banindo === usuario.id ? t("moderator.processando", "Processando...") : t("moderator.banir", "Banir")}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full px-4 py-2 rounded-lg text-secondary dark:text-[var(--color-text-muted-dark)] hover:bg-gray-100 dark:hover:bg-[var(--color-pallete-surface-dark)]"
          >
            {t("common.fechar", "Fechar")}
          </button>
        </div>
      </div>
    </div>
  );
}
