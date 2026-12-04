import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Estilo para remover o degradê global dos títulos e usar cor sólida
const semDegrade = {
  backgroundImage: 'none',
  WebkitBackgroundClip: 'initial',
  WebkitTextFillColor: 'initial',
};

export default function SobreNos() {
  const { t } = useTranslation();
  const location = useLocation();

  // Scroll automático para a seção correspondente ao hash da URL
  useEffect(() => {
    const hash = location.hash;
    if (hash) {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [location.hash]);

  return (
    <div className="bg-pallete-dark-green-2 dark:bg-[var(--color-pallete-dark-green-dark)] text-white dark:text-white">
      {/* Hero / Sobre nós */}
      <section id="sobre-nos" className="py-16 px-4 md:px-8 max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 style={semDegrade} className="text-4xl md:text-5xl font-bold mb-4 text-pallete-orange dark:text-pallete-light-orange">
            {t("sobreNos.title", "Sobre nós")}
          </h1>
          <p className="text-lg md:text-xl text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] max-w-2xl mx-auto">
            {t("sobreNos.description", "O Tempero Caraguá nasceu da vontade de preservar e compartilhar os saberes da gastronomia caiçara de Caraguatatuba. Aqui você encontra receitas, histórias e pessoas que fazem a comida da nossa costa ser tão especial.")}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md">
            <h2 style={semDegrade} className="text-xl font-bold mb-3 text-pallete-light-orange dark:text-pallete-dark-orange">
              {t("sobreNos.missao", "Nossa missão")}
            </h2>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)]">
              {t("sobreNos.missaoText", "Valorizar a culinária local, conectar cozinheiros amadores e profissionais, e manter viva a tradição alimentar da região.")}
            </p>
          </div>
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md">
            <h2 style={semDegrade} className="text-xl font-bold mb-3 text-pallete-light-orange dark:text-pallete-dark-orange">
              {t("sobreNos.visao", "Nossa visão")}
            </h2>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)]">
              {t("sobreNos.visaoText", "Ser a principal referência de receitas caiçaras do litoral norte de São Paulo, unindo gerações através do sabor.")}
            </p>
          </div>
        </div>
      </section>

      {/* Desenvolvedores */}
      <section id="desenvolvedores" className="py-16 px-4 md:px-8 max-w-5xl mx-auto border-t border-pallete-green-300 dark:border-[var(--color-pallete-green-dark)] mt-8">
        <div className="text-center mb-10">
          <h2 style={semDegrade} className="text-3xl font-bold mb-4 text-pallete-orange dark:text-pallete-light-orange">{t("sobreNos.desenvolvedores", "Desenvolvedores")}</h2>
          <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)]">{t("sobreNos.desenvolvedoresText", "Equipe responsável por criar e manter o Tempero Caraguá.")}</p>
        </div>
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-pallete-orange dark:bg-pallete-light-orange mb-4 flex items-center justify-center text-white font-bold text-xl">LG</div>
            <h3 style={semDegrade} className="text-lg font-bold text-pallete-light-orange dark:text-pallete-dark-orange">Lucas Gabriel</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] text-sm mt-2">{t("sobreNos.devRole", "Desenvolvedor Full Stack")}</p>
          </div>
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-pallete-orange dark:bg-pallete-light-orange mb-4 flex items-center justify-center text-white font-bold text-xl">C</div>
            <h3 style={semDegrade} className="text-lg font-bold text-pallete-light-orange dark:text-pallete-dark-orange">Camilla</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] text-sm mt-2">DBA</p>
          </div>
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-pallete-orange dark:bg-pallete-light-orange mb-4 flex items-center justify-center text-white font-bold text-xl">L</div>
            <h3 style={semDegrade} className="text-lg font-bold text-pallete-light-orange dark:text-pallete-dark-orange">Lavinia</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] text-sm mt-2">UX/UI Designer</p>
          </div>
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-pallete-orange dark:bg-pallete-light-orange mb-4 flex items-center justify-center text-white font-bold text-xl">K</div>
            <h3 style={semDegrade} className="text-lg font-bold text-pallete-light-orange dark:text-pallete-dark-orange">Keven</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] text-sm mt-2">Desenvolvedor Full Stack</p>
          </div>
        </div>
      </section>

      {/* Objetivo */}
      <section id="objetivos" className="py-16 px-4 md:px-8 max-w-5xl mx-auto border-t border-pallete-green-300 dark:border-[var(--color-pallete-green-dark)] mt-8">
        <div className="text-center mb-10">
          <h2 style={semDegrade} className="text-3xl font-bold mb-4 text-pallete-orange dark:text-pallete-light-orange">{t("sobreNos.objetivo", "Objetivo")}</h2>
        </div>
        <div className="space-y-6">
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-pallete-orange dark:bg-pallete-light-orange flex items-center justify-center text-white font-bold shrink-0">1</div>
            <div>
              <h3 style={semDegrade} className="text-xl font-bold text-pallete-light-orange dark:text-pallete-dark-orange">{t("sobreNos.objetivo1", "Preservar receitas tradicionais")}</h3>
              <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] mt-1">{t("sobreNos.objetivo1Text", "Documentar e compartilhar receitas caiçaras passadas de geração em geração.")}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-pallete-orange dark:bg-pallete-light-orange flex items-center justify-center text-white font-bold shrink-0">2</div>
            <div>
              <h3 style={semDegrade} className="text-xl font-bold text-pallete-light-orange dark:text-pallete-dark-orange">{t("sobreNos.objetivo2", "Conectar pessoas através da comida")}</h3>
              <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] mt-1">{t("sobreNos.objetivo2Text", "Criar uma comunidade onde todos possam trocar receitas, dicas e histórias.")}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-pallete-orange dark:bg-pallete-light-orange flex items-center justify-center text-white font-bold shrink-0">3</div>
            <div>
              <h3 style={semDegrade} className="text-xl font-bold text-pallete-light-orange dark:text-pallete-dark-orange">{t("sobreNos.objetivo3", "Valorizar produtores locais")}</h3>
              <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] mt-1">{t("sobreNos.objetivo3Text", "Dar destaque a ingredientes e produtores da região de Caraguatatuba.")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Colaboradores */}
      <section id="colaboradores" className="py-16 px-4 md:px-8 max-w-5xl mx-auto border-t border-pallete-green-300 dark:border-[var(--color-pallete-green-dark)] mt-8">
        <div className="text-center mb-10">
          <h2 style={semDegrade} className="text-3xl font-bold mb-4 text-pallete-orange dark:text-pallete-light-orange">{t("sobreNos.colaboradores", "Colaboradores")}</h2>
          <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)]">{t("sobreNos.colaboradoresText", "Agradecemos a todos que contribuem com receitas, fotos e sugestões para o site.")}</p>
        </div>
        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-pallete-orange dark:bg-pallete-light-orange mx-auto mb-4 flex items-center justify-center text-white font-bold">C</div>
            <h3 style={semDegrade} className="text-lg font-bold text-pallete-light-orange dark:text-pallete-dark-orange">Comunidade</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] text-sm mt-2">{t("sobreNos.colaboradoresCommunity", "Usuários que enviam receitas e fotos")}</p>
          </div>
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-pallete-orange dark:bg-pallete-light-orange mx-auto mb-4 flex items-center justify-center text-white font-bold">I</div>
            <h3 style={semDegrade} className="text-lg font-bold text-pallete-light-orange dark:text-pallete-dark-orange">IFSP</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] text-sm mt-2">Campus Caraguatatuba</p>
          </div>
        </div>
      </section>

      {/* Contato */}
      <section id="contato" className="py-16 px-4 md:px-8 max-w-5xl mx-auto border-t border-pallete-green-300 dark:border-[var(--color-pallete-green-dark)] mt-8">
        <div className="text-center mb-10">
          <h2 style={semDegrade} className="text-3xl font-bold mb-4 text-pallete-orange dark:text-pallete-light-orange">{t("sobreNos.contato", "Contato")}</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h3 style={semDegrade} className="text-xl font-bold text-pallete-light-orange dark:text-pallete-dark-orange mb-4">{t("sobreNos.faleConosco", "Fale conosco")}</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] mb-2">{t("sobreNos.contatoText", "Tem uma receita para compartilhar ou quer tirar uma dúvida? Entre em contato por e-mail:")}</p>
            <a href="mailto:teamcakelalu@gmail.com" className="text-pallete-orange dark:text-pallete-light-orange hover:underline font-medium">teamcakelalu@gmail.com</a>
          </div>
          <div className="bg-[var(--color-pallete-green)] dark:bg-[var(--color-pallete-green-dark)] p-6 rounded-xl shadow-md">
            <h3 style={semDegrade} className="text-xl font-bold text-pallete-light-orange dark:text-pallete-dark-orange mb-4">{t("sobreNos.sigaNos", "Siga-nos")}</h3>
            <p className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] mb-4">{t("sobreNos.sigaNosText", "Acompanhe nossas novidades nas redes sociais:")}</p>
            <div className="flex gap-4">
              <a href="#" className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] hover:text-pallete-orange dark:hover:text-pallete-light-orange transition-colors">{t("sobreNos.instagram", "Instagram")}</a>
              <a href="#" className="text-pallete-light-green dark:text-[var(--color-text-secondary-dark)] hover:text-pallete-orange dark:hover:text-pallete-light-orange transition-colors">{t("sobreNos.facebook", "Facebook")}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
