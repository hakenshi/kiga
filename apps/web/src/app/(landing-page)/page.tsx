import HeroBackground from "@/components/hero-background";
import GlassCords from "@/components/threejs/glass-cords";
import Padlock from "@/components/threejs/padlock";
import Phone from "@/components/threejs/phone";
import { Button, buttonVariants } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { ArrowLeftRight, MoveUpRight, PhoneIcon, SmartphoneIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const PHONE_TEXTS = [
  "Acho que eu finalmente consegui me resolver com meu amigo",
  "Eu criei coragem hoje e finalmente disse pra ela o que eu sentia, infelizmente, ela não correspondeu aos meu sentimentos. Fico um pouco chateado com isso, mas, é a vida. Fazer o que? :/",
  "Parei de me importar tanto com coisas pequenas que me fazem mal, tenho conseguido focar melhor em meus objetivos e viver meu dia normalmente",
  "Meu namorado em casamento hoje e eu disse sim. Eu não poderia estar mais feliz, nos casamos ano que vem!",
  "Fazia alguns meses que eu não saia de casa, hoje, eu criei coragem pra levantar cama e ir passear um pouco. Minha mãe me emprestou um pouco dinheiro e eu fui tomar um sorvete no centro da cidade, depois, eu sentei num banco da praça e fiquei sentindo o vento no rosto. Esses pequenos momentos são tão... preciosos. Me fazem sentir mais vivo.",
  "Os remédios que eu comecei a tomar recentemente, estão começando a fazer efeito. Eu tenho me sentido melhor, apesar dos efeitos colaterais.",
  "Acordei mais uma vez no meio da noite por que um maldito mosquito bateu na minha cara. Sabe, esse tipo de coisa é uma experiência única na vida. 3 horas da manhã e um raio de um mosquito bate na minha cara, me acorda e eu fico a madrugada toda acorodada.",
]
export default function HomePage() {
  return (
    <main className="bg-black text-white h-screen flex flex-col">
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
        <Button variant="secondary">
          Baixar o Kiga
        </Button>
      </header>
      <section className="relative overflow-hidden grid grid-cols-2 bg-cover bg-center bg-no-repeat" style={{
        backgroundImage: "url('/hero-bg.svg')"
      }}>
        <div className="px-14 mt-5 justify-center h-7/12 space-y-10">
          <h2 className="text-8xl font-semibold">
            O diário offline<br />
            que respeita<br />
            sua privacidade<br />
          </h2>
          <ButtonGroup className="flex items-start gap-6">
            <Button variant="secondary">
              <SmartphoneIcon />
              <p>
                Baixar aplicativo
              </p>
            </Button>
            <Link className={buttonVariants({ variant: "outline" })} href="/medicine">
              <p>
                Sou profissional de saúde
              </p>
              <MoveUpRight size="20" />
            </Link>
          </ButtonGroup>
        </div>
        <div>
          <Phone size="3xl" texts={PHONE_TEXTS} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-linear-to-t from-black via-black/60 to-transparent"
        />
      </section>
      <section>
      
      </section>
    </main>
  );
}
