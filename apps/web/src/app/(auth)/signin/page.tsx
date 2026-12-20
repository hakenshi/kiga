import LoginForm from "@/components/forms/login-form";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center p-5">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <Image
          src="/login-bg-poster.png"
          alt=""
          unoptimized
          fill
          className="object-cover"
        />
      </div>
      <header className="absolute top-10 left-10">
        <Link href="/">
          <Image width={45} height={20} src="/kiga-logo.jpg" alt="logo do kiga" />
        </Link>
      </header>
      <div className="bg-white rounded-4xl w-full max-w-lg px-10 py-12 items-center justify-center flex flex-col gap-4">
        <div className="items-center flex-col flex gap-2">
          <h1 className="font-bold text-4xl my-4">Entrar no Kiga</h1>
          {/* <p className="text-zinc-400">Acesse seu painel profissional</p> */}
        </div>
        <Button variant="secondary" rounding="full" className="max-w-md w-full space-x-1">
          <Image src="google.svg" width={20} height={20} alt="google logo" />
          <p>Continuar com o Google</p>
        </Button>
        <div className="flex items-center gap-3 max-w-sm w-full">
          <div className="border-t flex-1 rounded-full border-zinc-300" />
          <p className="text-zinc-400">ou</p>
          <div className="border-t rounded-full flex-1 border-zinc-300" />
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
