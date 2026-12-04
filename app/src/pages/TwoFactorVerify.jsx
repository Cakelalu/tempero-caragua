import { useState, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useToast } from "../context/ToastContext";

export default function TwoFactorVerify() {
  const { t } = useTranslation();
  const { show } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(() =>
    sessionStorage.getItem("tempero_2fa_email") || ""
  );
  const [tempToken, setTempToken] = useState("");

  // Determina se é setup obrigatório (moderador primeiro login) ou verificação de login
  const isSetup = searchParams.get("setup") === "true";

  const endpoint = isSetup
    ? "/auth/two-factor/verify-setup"
    : "/auth/two-factor/verify";

  // Lê o tempToken do sessionStorage no mount e limpa estado residual ao sair
  useEffect(() => {
    const savedToken = sessionStorage.getItem("tempero_2fa_temp_token");
    setTempToken(savedToken || "");

    return () => {
      // Se sair da página sem completar o 2FA, limpa o tempToken residual
      // para evitar que seja reutilizado em um próximo login
      if (!savedToken) return;
      // Não remove aqui: só remove após sucesso ou erro explícito
    };
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!tempToken) {
      show(
        t("twoFactor.sessionExpired", "Sessão expirada. Faça login novamente."),
        "error"
      );
      navigate("/login");
      return;
    }

    const API_URL =
      import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500";

    console.log("[2FA Verify] tempToken presente:", !!tempToken);
    console.log("[2FA Verify] API_URL:", API_URL);
    console.log("[2FA Verify] endpoint:", endpoint);

    try {
      const resposta = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          tempToken,
          code: code.trim(),
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.message ||
            dados.error ||
            t("twoFactor.invalidCode", "Código inválido ou expirado.")
        );
      }

      // Sucesso: salva usuário e token
      if (dados.user) {
        localStorage.setItem("user", JSON.stringify(dados.user));
      }
      // O cookie httpOnly já é definido pelo servidor, mas salvamos o token no localStorage
      // como fallback caso o cookie não seja aceito pelo navegador
      if (dados.token) {
        localStorage.setItem("tempero_auth_token", dados.token);
      }
      if (dados.user || dados.token) {
        window.dispatchEvent(new Event("auth-change"));
      }

      sessionStorage.removeItem("tempero_2fa_temp_token");
      sessionStorage.removeItem("tempero_2fa_email");

      show(
        isSetup
          ? t("twoFactor.setupSuccess", "Autenticação de dois fatores configurada com sucesso!")
          : t("twoFactor.loginSuccess", "Login realizado com sucesso!"),
        "success"
      );

      navigate("/");
    } catch (erro) {
      console.error("Erro na verificação 2FA:", erro);
      show(erro.message || t("twoFactor.error", "Erro ao verificar o código."), "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!tempToken) return;

    const API_URL =
      import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500";

    try {
      const resposta = await fetch(`${API_URL}/auth/two-factor/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          tempToken,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.message ||
            dados.error ||
            t("twoFactor.resendError", "Não foi possível reenviar o código.")
        );
      }

      show(
        t("twoFactor.codeResent", "Código reenviado para seu e-mail."),
        "success"
      );
    } catch (erro) {
      show(erro.message || t("twoFactor.resendError", "Não foi possível reenviar o código."), "error");
    }
  };

  const title = isSetup
    ? t("twoFactor.setupTitle", "Configure a autenticação de dois fatores")
    : t("twoFactor.verifyTitle", "Verificação em duas etapas");

  const description = isSetup
    ? t("twoFactor.setupDescription", "Como moderador, você deve configurar a autenticação de dois fatores para acessar o sistema.")
    : t("twoFactor.verifyDescription", "Um código de 6 dígitos foi enviado para seu e-mail.");

  return (
    <main className="min-h-screen bg-pallete-dark-green-2 flex items-center justify-center p-6 dark:bg-[var(--color-pallete-dark-green-dark)]">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-[var(--color-pallete-card-dark)] rounded-2xl p-8 shadow-xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h1>
            <p className="text-gray-600 dark:text-gray-300">{email ? `${description} (${email})` : description}</p>
          </div>

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t("twoFactor.codeLabel", "Código de verificação")}
              </label>
              <input
                type="text"
                maxLength="6"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full py-3 px-4 rounded-xl bg-pallete-orange text-white font-semibold hover:bg-pallete-dark-orange dark:bg-[var(--color-pallete-orange-dark)] dark:hover:bg-pallete-dark-orange disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? t("common.verifying", "Verificando...") : t("twoFactor.verifyButton", "Verificar código")}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handleResend}
              disabled={loading}
              className="text-sm text-pallete-orange dark:text-pallete-light-orange hover:underline flex items-center justify-center gap-2"
            >
              {loading ? "..." : t("twoFactor.resendButton", "Não recebeu o código? Reenviar")}
            </button>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                sessionStorage.removeItem("tempero_2fa_temp_token");
                sessionStorage.removeItem("tempero_2fa_email");
                navigate("/login");
              }}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            >
              {t("twoFactor.backToLogin", "Voltar ao login")}
            </button>
          </div>
        </div>

        {!isSetup && (
          <p className="text-center text-gray-600 dark:text-gray-400 text-sm mt-6">
            {t("twoFactor.note", "Este código expira em 10 minutos.")}
          </p>
        )}
      </div>
    </main>
  );
}
