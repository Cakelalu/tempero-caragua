import { NavLink, useNavigate } from "react-router-dom"
import { useState } from 'react'
import { Button, Checkbox, Label, TextInput } from "flowbite-react";
import { useTranslation } from "react-i18next";

export default function Register() {
  const { t } = useTranslation();

    const [Nome, setNome] = useState("")
    const [Username, setUsername] = useState("")
    const [Email, setEmail] = useState("")
    const [Senha, setSenha] = useState("")
    const [confirmarSenha, setConfirmarSenha] = useState("")
    const [emailError, setEmailError] = useState("")
    const [toast, setToast] = useState(null) // { message: string, type: 'error' | 'success' }
    const navigate = useNavigate()

    const showToast = (message, type = 'error') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 5000)
    }

    const handleRegister = async (e) => {
        e.preventDefault()

        if (Senha !== confirmarSenha) {
            showToast(t("register.passwordsMustMatch", "A nova senha e a confirmação devem ser iguais."))
            return
        }

        const senhaRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/
        if (!senhaRegex.test(Senha)) {
            showToast(t("register.passwordRules", "A senha deve conter: 8 ou mais caracteres, letra maiúscula, letra minúscula, número e caractere especial."))
            return
        }

        const API_URL = import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500"

        try {
            const resposta = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: "include",
                body: JSON.stringify({
                    name: Nome,
                    username: Username,
                    email: Email,
                    password: Senha
                })
            })

            const dados = await resposta.json()

            if (!resposta.ok) {
                throw new Error(
                    typeof dados.error === 'string'
                    ? dados.error
                    : dados.error
                    ? JSON.stringify(dados.error)
                    : dados.message || 'Erro ao criar usuário'
                )
            }

            localStorage.setItem("user", JSON.stringify(dados.user));
            window.dispatchEvent(new Event("auth-change"));

            navigate('/')

        } catch (error) {
            console.error('Erro no registro:', error)
            const mensagem = error.message || 'Erro ao criar usuário'
            if (mensagem.includes('Email já cadastrado') || mensagem.includes('email')) {
                setEmailError(mensagem)
                showToast(t("register.emailTaken", "Este e-mail já está cadastrado."))
            } else {
                showToast(mensagem)
            }
        }
    }

    return (
        
        <div className="w-screen min-h-screen bg-pallete-dark-green-2 flex flex-col items-center justify-center p-6 box-border m-0 dark:bg-[var(--color-pallete-dark-green-dark)]">
            <section className="flex w-full max-w-md gap-5 flex-col items-center justify-center">
                {toast && (
                    <div className={`w-full px-4 py-3 rounded-md text-sm flex items-center gap-3 ${
                        toast.type === 'error'
                            ? 'bg-red-500/90 text-white border border-red-400/50'
                            : 'bg-green-500/90 text-white border border-green-400/50'
                    }`} role="alert">
                        <span className="w-5 h-5 flex-shrink-0">
                            {toast.type === 'error' ? '⚠️' : '✅'}
                        </span>
                        <span>{toast.message}</span>
                        <button
                            onClick={() => setToast(null)}
                            className="ml-auto text-white/80 hover:text-white"
                            aria-label="Fechar notificação"
                        >
                            ✕
                        </button>
                    </div>
                )}
                <img src="/logo.webp" alt={t("common.logo", "Tempero Caraguá")} />
                <h1 className='text-2xl text-white font-bold dark:text-[var(--color-text-primary-dark)]'>{t("register.title", "Crie sua conta!")}</h1>

                <form className="flex w-full flex-col gap-4" onSubmit={handleRegister}>
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="nome" className='text-white dark:text-[var(--color-text-primary-dark)]'>
                                {t("register.fullName", "Seu nome completo")}
                            </Label>
                        </div>
                        <TextInput id="nome" type="text" placeholder="" required value={Nome} onChange={(e) => setNome(e.target.value)} shadow />
                    </div>
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="username" className='text-white dark:text-[var(--color-text-primary-dark)]'>
                                {t("register.username", "Seu nome de usuário")}
                            </Label>
                        </div>
                        <TextInput id="username" type="text" placeholder="" required value={Username} onChange={(e) => setUsername(e.target.value)} shadow />
                    </div>
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="email" className='text-white dark:text-[var(--color-text-primary-dark)]'>
                                {t("register.email", "Seu e-mail")}
                            </Label>
                        </div>
                        <TextInput id="email" type="email" placeholder="" value={Email} onChange={(e) => { setEmail(e.target.value); setEmailError("") }} required shadow />
                        {emailError && <p className="text-red-400 text-xs mt-1">{emailError}</p>}
                    </div>
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="password" className='text-white dark:text-[var(--color-text-primary-dark)]'>
                                {t("register.password", "Sua senha")}
                            </Label>
                        </div>
                        <TextInput id="password" type="password" required value={Senha} onChange={(e) => { setSenha(e.target.value) }} shadow />
                    </div>
                    <div>
                        <div className="mb-2 block">
                            <Label htmlFor="repeat-password" className='text-white dark:text-[var(--color-text-primary-dark)]'>
                                {t("register.confirmPassword", "Repita sua senha")}
                            </Label>
                        </div>
                        <TextInput id="repeat-password" type="password" required value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} shadow />
                    </div>
                    <div className="flex items-center gap-2">
                        <Checkbox id="agree" required />
                        <Label htmlFor="agree" className="flex text-white dark:text-[var(--color-text-primary-dark)]">
                            {t("register.terms", "Eu concordo com os")}&nbsp;
                            <NavLink to="/termos" className="text-white hover:underline dark:text-cyan-500">
                                {t("register.termsLink", "termos e condições")}
                            </NavLink>
                        </Label>
                    </div>
                    <Button type="submit" className='bg-pallete-orange hover:bg-pallete-dark-orange transition-colors duration-150 text-white dark:bg-[var(--color-pallete-orange-dark)] dark:hover:bg-pallete-dark-orange'>{t("register.register", "Registrar nova conta")}</Button>
                </form>

                <p className="text-center text-white dark:text-[var(--color-text-primary-dark)]">
                    {t("register.alreadyHaveAccount", "Já possui uma conta?")}<br />
                    <NavLink to="/login" className='text-pallete-light-orange hover:underline dark:text-[var(--color-pallete-light-orange-dark)]'>{t("register.login", "Faça o login")}</NavLink>
                </p>
            </section>
        </div>
    )
}
