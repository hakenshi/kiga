import HeroFeedShowcase from "@/components/landing/hero-feed-showcase";
import PrivacySection from "@/components/landing/privacy-section";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

const PHONE_TEXTS = [
  "Acho que eu finalmente consegui me resolver com o meu amigo.",
  "Criei coragem hoje e finalmente disse pra ele o que eu sentia. Infelizmente ele não correspondeu aos meus sentimentos. Fico um pouco chateada com isso, mas é a vida. Fazer o quê? :/",
  "Parei de me importar tanto com coisas pequenas que me fazem mal. Tenho conseguido focar melhor nos meus objetivos e viver meu dia normalmente.",
  "Meu namorado me pediu em casamento hoje e eu disse sim. Eu não poderia estar mais feliz, nos casamos ano que vem!",
  "Fazia alguns meses que eu não saía de casa. Hoje criei coragem pra levantar da cama e ir passear um pouco. Minha mãe me emprestou um dinheiro e eu fui tomar um sorvete no centro, depois sentei num banco da praça e fiquei sentindo o vento no rosto. Esses pequenos momentos são tão... preciosos. Me fazem sentir mais viva.",
  "Os remédios que eu comecei a tomar recentemente estão começando a fazer efeito. Tenho me sentido melhor, apesar dos efeitos colaterais.",
  "Acordei mais uma vez no meio da noite porque um maldito mosquito bateu na minha cara. Sabe, esse tipo de coisa é uma experiência única na vida: 3 horas da manhã, um raio de um mosquito me acorda e eu fico a madrugada toda acordada.",
];

export default function HomePage() {
  return (
    <main className="bg-black text-white min-h-screen flex flex-col">
      <header className="px-20 py-5 my-5 flex justify-between items-center">
        <div>
          <Link href="/">
            <Image src="/kiga-logo.jpg" alt="kiga logo" width={60} height={60} />
          </Link>
        </div>
        <div className="space-x-4 flex item">
          <Link href="/" className="font-bold">
            O aplicativo
          </Link>
          <Link href="/" className="font-bold">
            Privacidade
          </Link>
          <Link href="/" className="font-bold">
            Temas
          </Link>
          <Link href="/" className="font-bold">
            Dúvidas
          </Link>
        </div>
        <Button variant="secondary">Baixar o Kiga</Button>
      </header>
      <HeroFeedShowcase texts={PHONE_TEXTS} />
      <PrivacySection />
    </main>
  );
}
