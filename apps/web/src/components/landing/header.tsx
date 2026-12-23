import Link from "next/link";
import Logo from "@/components/landing/logo";
import { buttonVariants } from "@kiga/ui/components/button";

export default function LandingHeader() {
  return (
    <header className="my-5 flex items-center justify-between px-5 py-5 sm:px-14 xl:px-20">
      <Link href="/">
        <Logo className="h-10" />
      </Link>
      <nav aria-label="Seções" className="hidden gap-4 font-bold lg:flex">
        <a href="#acompanhamento">Acompanhamento</a>
        <a href="#ferramentas">Ferramentas</a>
        <a href="#conectar">Conectar paciente</a>
        <a href="#precos">Preços</a>
        <a href="#duvidas">Dúvidas</a>
      </nav>
      <div className="flex items-center gap-2">
        <Link
          href="/signin"
          className={buttonVariants({ variant: "ghost", size: "md" })}
        >
          Entrar
        </Link>
        <Link
          href="/signup"
          className={buttonVariants({ variant: "secondary" })}
        >
          Criar conta
        </Link>
      </div>
    </header>
  );
}
