import { toProxyUrl } from "../utils/imageProxy";
import { withImageKitTransform } from "../utils/imageTransform";
import { useTranslation } from "react-i18next";

/**
 * Card de postagem com estilo Instagram em mobile.
 * - Mobile (< 640px): card estreito, imagem quadrada, layout compacto (estilo Instagram)
 * - Desktop: mantém o design original com banner largo e avatar sobreposto
 *
 * Props:
 * - bannerImage: string (url da imagem de capa / banner do post)
 * - avatarImage: string (url da foto de perfil do autor)
 * - date: string da data de criação
 * - title: string (título da postagem)
 * - author: string (nome do autor)
 * - href: string (caminho para redirecionar ao post)
 */
export default function CardPost({
    bannerImage,
    avatarImage,
    date = "",
    title = "Título da postagem",
    author = "Autor desconhecido",
    href = "#",
}) {
    const { t, i18n } = useTranslation();

    // Formata a data conforme o idioma selecionado
    let formattedDate = date;
    if (date) {
        try {
            const d = new Date(date);
            if (!Number.isNaN(d.getTime())) {
                const locale = i18n.language === "en" ? "en-US" : "pt-BR";
                formattedDate = new Intl.DateTimeFormat(locale, {
                    dateStyle: "short",
                    timeStyle: "short",
                }).format(d).replace(",", " às");
            }
        } catch {
            formattedDate = date;
        }
    }

    return (
        <a
            href={href}
            className="block rounded-xl overflow-hidden transition-transform duration-150 ease-out hover:-translate-y-1 bg-gray-100 border border-gray-200 dark:bg-[var(--color-pallete-card-dark)] dark:border-[var(--color-pallete-gray-dark)]"
        >
            {/* Wrapper do banner: quadrado em mobile, retangular em desktop */}
            <div className="relative h-48 sm:h-64 w-full bg-gray-300 dark:bg-[var(--color-pallete-gray-dark)]">
                {/* Imagem quadrada estilo Instagram em mobile (foto em destaque, sem texto) */}
                {bannerImage ? (
                    <img
                        src={toProxyUrl(withImageKitTransform(bannerImage, { width: 800, quality: 70, format: "webp" }))}
                        alt={title}
                        className="block w-full h-full object-cover"
                        loading="lazy"
                    />
                ) : (
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-amber-500 flex items-center justify-center">
                        <span className="text-white font-bold text-lg sm:text-xl">{t("cardPost.banner", "banner")}</span>
                    </div>
                )}

                {/* Imagem de fundo em desktop (substitui a img acima via CSS) */}
                {bannerImage && (
                    <div
                        className="hidden sm:block absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${toProxyUrl(withImageKitTransform(bannerImage, { width: 1200, quality: 80, format: "webp" }))})` }}
                    />
                )}

                {/* Avatar sobreposto (apenas em tablet e desktop) */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-[-32px] hidden sm:flex items-center">
                    {avatarImage ? (
                        <img
                            src={toProxyUrl(withImageKitTransform(avatarImage, { width: 200, quality: 80, format: "webp" }))}
                            alt={`Foto de perfil de ${author}`}
                            className="w-16 h-16 rounded-full object-cover border-[4px] border-white bg-white shadow-sm"
                            loading="lazy"
                            onError={(e) => {
                                e.target.src = "/temperos.svg";
                            }}
                        />
                    ) : (
                        <div className="w-16 h-16 rounded-full bg-gray-300 dark:bg-[var(--color-pallete-gray-dark)] flex items-center justify-center shadow-sm">
                            <span className="text-gray-400 dark:text-[var(--color-text-muted-dark)]">?</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Corpo do card: visível em todos os tamanhos (layout compacto em mobile). Parte de baixo acinzentada para diferenciar da imagem. */}
            <div className="px-3 sm:px-5 pb-3 sm:pb-6 pt-2 sm:pt-10 text-left sm:text-center bg-gray-100 dark:bg-[var(--color-pallete-card-dark)]">
                <h3
                    className="mb-1 sm:mb-1.5 font-bold text-gray-900 dark:text-[var(--color-text-primary-dark)] line-clamp-2 text-sm sm:text-base leading-tight"
                    style={{ WebkitLineClamp: 2 }}
                >
                    {title}
                </h3>
                <p className="text-gray-500 dark:text-[var(--color-text-muted-dark)] text-xs sm:text-sm">{t("cardPost.by", "por")} {author}</p>
                <p className="text-gray-400 dark:text-[var(--color-text-muted-dark)] text-xs sm:text-sm mt-1">{formattedDate}</p>
            </div>
        </a>
    );
}
