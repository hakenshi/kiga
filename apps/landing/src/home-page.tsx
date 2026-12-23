import FaqSection from "@/sections/faq-section";
import HeroFeedShowcase, {
  type DiaryNote,
} from "@/sections/hero-feed-showcase";
import LandingFooter from "@/sections/landing-footer";
import { useLandingTheme } from "@/sections/landing-theme";
import PrivacySection from "@/sections/privacy-section";
import ThemesSection from "@/sections/themes-section";
import { Button } from "@kiga/ui/components/button";
import logo from "@kiga/ui/assets/kiga-logo.svg";
import { Moon, Sun } from "lucide-react";

/** Em ordem cronológica: o feed empilha as notas nesta sequência. */
const DIARY_NOTES: DiaryNote[] = [
  {
    date: "12 de mar 2024",
    time: "19:22",
    mood: 4,
    text: "Acho que eu finalmente consegui me resolver com o meu amigo.",
  },
  {
    date: "08 de jun 2024",
    time: "22:47",
    mood: 2,
    text: "Criei coragem hoje e finalmente disse pra ele o que eu sentia. Infelizmente ele não correspondeu aos meus sentimentos. Fico um pouco chateada com isso, mas é a vida. Fazer o quê? :/",
  },
  {
    date: "21 de out 2024",
    time: "09:15",
    mood: 3,
    text: "Os remédios que eu comecei a tomar recentemente estão começando a fazer efeito. Tenho me sentido melhor, apesar dos efeitos colaterais.",
  },
  {
    date: "17 de nov 2024",
    time: "18:30",
    mood: 5,
    text: "Fazia alguns meses que eu não saía de casa. Hoje criei coragem pra levantar da cama e ir passear um pouco. Minha mãe me emprestou um dinheiro e eu fui tomar um sorvete no centro, depois sentei num banco da praça e fiquei sentindo o vento no rosto. Esses pequenos momentos são tão... preciosos. Me fazem sentir mais viva.",
  },
  {
    date: "06 de fev 2025",
    time: "03:12",
    mood: 1,
    text: "Acordei mais uma vez no meio da noite porque um maldito mosquito bateu na minha cara. Sabe, esse tipo de coisa é uma experiência única na vida: 3 horas da manhã, um raio de um mosquito me acorda e eu fico a madrugada toda acordada.",
  },
  {
    date: "29 de mai 2025",
    time: "20:05",
    mood: 4,
    text: "Parei de me importar tanto com coisas pequenas que me fazem mal. Tenho conseguido focar melhor nos meus objetivos e viver meu dia normalmente.",
  },
  {
    date: "13 de dez 2025",
    time: "23:38",
    mood: 5,
    text: "Meu namorado me pediu em casamento hoje e eu disse sim. Eu não poderia estar mais feliz, nos casamos ano que vem!",
  },
];

export default function HomePage() {
  const theme = useLandingTheme();
  return (
    <>
      <header className="px-5 lg:px-20 py-5 my-5 flex justify-between items-center">
        <div>
          <a href="/">
            <span
              role="img"
              aria-label="kiga logo"
              className="block size-10 bg-primary"
              style={{ mask: `url("${logo}") left center / contain no-repeat` }}
            />
          </a>
        </div>
        <div className="hidden space-x-4 lg:flex">
          <a href="/" className="font-bold">
            O aplicativo
          </a>
          <a href="/" className="font-bold">
            Privacidade
          </a>
          <a href="/" className="font-bold">
            Temas
          </a>
          <a href="/" className="font-bold">
            Dúvidas
          </a>
        </div>
        <div className="space-x-4 items-center justify-center">
          <Button
            variant="outline"
            size="icon"
            aria-label={
              theme.variant === "dark" ? "Usar modo claro" : "Usar modo escuro"
            }
            onClick={theme.toggleVariant}
          >
            {theme.variant === "dark" ? <Moon /> : <Sun />}
          </Button>
          <Button variant="secondary">Baixar o Kiga</Button>
        </div>
      </header>
      <main>
        <HeroFeedShowcase notes={DIARY_NOTES} />
        <PrivacySection />
        <ThemesSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </>
  );
}
