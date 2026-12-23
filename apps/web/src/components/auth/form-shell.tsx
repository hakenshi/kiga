import Image from "next/image";
import Link from "next/link";
import { PropsWithChildren } from "react";
import { Button } from "@kiga/ui/components/button";

interface Props extends PropsWithChildren {
  title: string;
  googleButton: boolean;
}
export default function AuthPageFormShell({
  children,
  title,
  googleButton = true,
}: Props) {
  return (
    <div className="light bg-card text-foreground rounded-4xl w-full max-w-lg px-10 py-12 items-center justify-center flex flex-col gap-4">
      <div className="items-center flex-col flex gap-2">
        <h1 className="font-bold text-4xl my-4">{title}</h1>
        {/* <p className="text-zinc-400">Acesse seu painel profissional</p> */}
      </div>
      {googleButton && (
        <>
          <Button
            variant="secondary"
            rounding="full"
            className="max-w-md w-full space-x-1"
          >
            <Image src="google.svg" width={20} height={20} alt="google logo" />
            <p>Continuar com o Google</p>
          </Button>
          <div className="flex items-center gap-3 max-w-sm w-full">
            <div className="border-t flex-1 rounded-full border-zinc-300" />
            <p className="text-zinc-400">ou</p>
            <div className="border-t rounded-full flex-1 border-zinc-300" />
          </div>
        </>
      )}
      {children}
    </div>
  );
}
