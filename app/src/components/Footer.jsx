import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Footer() {
    const { t } = useTranslation();
    const navigate = useNavigate()
    const location = useLocation()
    function isAnchorActive(hash) {
        return location.hash === hash
    }
    return(
        <footer className="flex flex-col items-center w-full bg-pallete-dark-green-2 dark:bg-[var(--color-pallete-dark-green-dark)] overflow-hidden">
            {/* Seção superior - Navegação (apenas desktop) */}
            <div className="hidden lg:flex w-full bg-pallete-green dark:bg-[var(--color-pallete-green-dark)] py-4 px-6 lg:px-8 border-b border-pallete-light-orange/30 dark:border-pallete-light-orange/20">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                        <img src="/logo.webp" alt={t("common.logo", "Logo")} className="h-10 w-auto object-contain" />
                        <span className="text-base font-bold text-pallete-light-orange dark:text-pallete-light-orange">Tempero Caraguá</span>
                    </div>

                    <nav className="flex items-center gap-4">
                        <NavLink to="/sobre-nos" 
                            className={({ isActive }) => isActive 
                                ? "text-pallete-dark-green dark:text-white font-medium px-3 py-2 rounded-lg bg-pallete-light-orange/10 dark:bg-pallete-light-orange/20" 
                                : "text-pallete-light-yellow dark:text-pallete-light-orange hover:text-white dark:hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition-colors"
                            }
                        >
                            {t("footer.about", "Sobre nós")}
                        </NavLink>
                        <NavLink to="/sobre-nos#desenvolvedores" 
                            className={({ isActive }) => isAnchorActive('#desenvolvedores') 
                                ? "text-pallete-dark-green dark:text-white font-medium px-3 py-2 rounded-lg bg-pallete-light-orange/10 dark:bg-pallete-light-orange/20" 
                                : "text-pallete-light-yellow dark:text-pallete-light-orange hover:text-white dark:hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition-colors"
                            }
                        >
                            {t("footer.developers", "Desenvolvedores")}
                        </NavLink>
                        <NavLink to="/sobre-nos#contato" 
                            className={({ isActive }) => isAnchorActive('#contato') 
                                ? "text-pallete-dark-green dark:text-white font-medium px-3 py-2 rounded-lg bg-pallete-light-orange/10 dark:bg-pallete-light-orange/20" 
                                : "text-pallete-light-yellow dark:text-pallete-light-orange hover:text-white dark:hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition-colors"
                            }
                        >
                            {t("footer.contact", "Contato")}
                        </NavLink>
                        <NavLink to="/sobre-nos#objetivos" 
                            className={({ isActive }) => isAnchorActive('#objetivos') 
                                ? "text-pallete-dark-green dark:text-white font-medium px-3 py-2 rounded-lg bg-pallete-light-orange/10 dark:bg-pallete-light-orange/20" 
                                : "text-pallete-light-yellow dark:text-pallete-light-orange hover:text-white dark:hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition-colors"
                            }
                        >
                            {t("footer.objective", "Objetivo")}
                        </NavLink>
                        <NavLink to="/sobre-nos#colaboradores" 
                            className={({ isActive }) => isAnchorActive('#colaboradores') 
                                ? "text-pallete-dark-green dark:text-white font-medium px-3 py-2 rounded-lg bg-pallete-light-orange/10 dark:bg-pallete-light-orange/20" 
                                : "text-pallete-light-yellow dark:text-pallete-light-orange hover:text-white dark:hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition-colors"
                            }
                        >
                            {t("footer.collaborators", "Colaboradores")}
                        </NavLink>
                    </nav>
                </div>
            </div>

            {/* Seção inferior - Copyright */}
            <div className="w-full bg-pallete-dark-green-2 dark:bg-[var(--color-pallete-dark-green-dark)] py-3 px-4 sm:px-6 lg:px-8 border-t border-pallete-light-orange/20 dark:border-pallete-light-orange/10">
                <div className="max-w-7xl mx-auto text-center">
                    <p className="text-xs sm:text-sm text-pallete-light-green dark:text-[var(--color-pallete-light-green-dark)]">
                        {t("footer.copyright", "Tempero Caraguá – direitos reservados – &copy; Copyright 2026")}
                    </p>
                </div>
            </div>
        </footer> 
    )
}
