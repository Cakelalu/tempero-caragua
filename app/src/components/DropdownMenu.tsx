import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { CgProfile } from "react-icons/cg";
import { FiUser, FiEdit, FiShield, FiLogOut } from "react-icons/fi";
import { useTranslation } from "react-i18next";

const API_BASE_URL = (
    import.meta.env.VITE_PUBLIC_API_URL || "http://localhost:4500"
).replace(/\/$/, "");

interface MenuProps {
  user: { id?: string; nome?: string; email?: string; tipo?: string };
}

export default function Menu({ user }: MenuProps) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [confirmLogout, setConfirmLogout] = useState<boolean>(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const location = useLocation();

    const isModerator = user.tipo === 'MODERATOR';

    useEffect(() => {
        setIsOpen(false);
    }, [location]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setConfirmLogout(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        setConfirmLogout(false);

        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            });
        } catch (error) {
            console.error("Erro ao invalidar token no servidor:", error);
        } finally {
            localStorage.removeItem("user");
            sessionStorage.removeItem("tempero_2fa_temp_token");
            sessionStorage.removeItem("tempero_2fa_email");

            window.dispatchEvent(new Event("auth-change"));
            navigate("/login");
        }
    };

    return (
        <div ref={menuRef} className="relative">
            <button type="button" onClick={() => setIsOpen(!isOpen)}>
                <CgProfile size={40} />
            </button>

            {isOpen && (
                <div className="absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 w-56 rounded-2xl bg-white dark:bg-[var(--color-pallete-card-dark)] shadow-2xl border border-gray-100 dark:border-[var(--color-pallete-gray-dark)] overflow-hidden">
                    
                    {/* Cabeçalho com dados do usuário */}
                    <div className="p-4 bg-pallete-green/50 dark:bg-[var(--color-pallete-green-dark)]/30 border-b border-gray-100 dark:border-[var(--color-pallete-gray-dark)]">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-pallete-green flex items-center justify-center text-white text-lg font-bold shadow-sm">
                                {(user.nome?.charAt(0) || user.email?.charAt(0) || 'U').toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user.nome || user.email || 'Usuário'}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email || ''}</p>
                            </div>
                        </div>
                    </div>

                    <div className="py-1">
                        <NavLink
                            className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-pallete-light-green dark:hover:bg-[var(--color-pallete-green-dark)]/20 hover:text-pallete-dark-green dark:hover:text-pallete-green transition-colors cursor-pointer"
                            to='/perfil'
                            onClick={() => setIsOpen(false)}
                        >
                            <FiUser className="w-4 h-4 text-pallete-green dark:text-pallete-green" />
                            {t("dropdownMenu.myAccount", "Minha conta")}
                        </NavLink>

                        <NavLink
                            className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-pallete-light-green dark:hover:bg-[var(--color-pallete-green-dark)]/20 hover:text-pallete-dark-green dark:hover:text-pallete-green transition-colors cursor-pointer"
                            to='/editar-perfil'
                            onClick={() => setIsOpen(false)}
                        >
                            <FiEdit className="w-4 h-4 text-pallete-green dark:text-pallete-green" />
                            {t("dropdownMenu.editProfile", "Editar perfil")}
                        </NavLink>

                        {isModerator && (
                            <NavLink
                                className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors cursor-pointer"
                                to='/moderador'
                                onClick={() => setIsOpen(false)}
                            >
                                <FiShield className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                {t("dropdownMenu.moderatorArea", "Área do Moderador")}
                            </NavLink>
                        )}

                        <div className="border-t border-gray-100 dark:border-[var(--color-pallete-gray-dark)] my-1"></div>

                        {confirmLogout ? (
                            <div className="px-4 py-3">
                                <p className="text-sm text-center text-gray-700 dark:text-gray-300 mb-4 font-medium">
                                    {t("dropdownMenu.confirmLogout", "Tem certeza que deseja sair?")}
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setConfirmLogout(false)}
                                        className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        {t("common.cancel", "Cancelar")}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-pallete-orange hover:bg-pallete-dark-orange transition-colors shadow-sm"
                                    >
                                        <FiLogOut className="w-4 h-4 mr-1.5" />
                                        {t("dropdownMenu.yesLogout", "Sim, sair")}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setConfirmLogout(true)}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors cursor-pointer border border-red-100 dark:border-red-900/20"
                            >
                                <FiLogOut className="w-4 h-4" />
                                {t("dropdownMenu.logout", "Sair")}
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
