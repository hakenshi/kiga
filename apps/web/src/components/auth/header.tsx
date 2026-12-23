import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@kiga/ui/components/button";
import { ArrowLeftIcon } from "lucide-react";
export default function AuthPageHeader() {
  return (
    <header className="absolute top-10 left-10">
      <Link
        className={buttonVariants({
          variant: "link",
          className: "items-center text-white",
        })}
        href="/"
      >
        <ArrowLeftIcon />
        <p>Voltar</p>
      </Link>
    </header>
  );
}
