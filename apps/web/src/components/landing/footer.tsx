import Logo from "@/components/landing/logo";

export default function LandingFooter() {
  return (
    <footer className="border-t px-5 py-7 sm:px-14">
      <div className="grid items-center justify-items-center gap-6 text-sm lg:grid-cols-[1fr_auto_1fr]">
        <div className="lg:justify-self-start">
          <Logo className="h-8" />
        </div>
        <nav
          aria-label="Rodapé"
          className="flex flex-wrap justify-center gap-x-8 gap-y-3 font-medium"
        >
          <a href="#acompanhamento">Acompanhamento</a>
          <a href="#ferramentas">Ferramentas</a>
          <a href="#conectar">Conectar paciente</a>
          <a href="#precos">Preços</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        <span className="text-foreground/60 lg:justify-self-end">
          © 2026 Kiga
        </span>
      </div>
    </footer>
  );
}
