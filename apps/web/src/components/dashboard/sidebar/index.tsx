import Link from "next/link";
import Logo from "../landing/logo";
import { HomeIcon } from "lucide-react";
import { buttonVariants } from "@kiga/ui/components/button";
import { PropsWithChildren } from "react";

export default function SidebarShell({ children }: PropsWithChildren) {
  return (
    <aside className="flex flex-col w-full items-end">
      {children}
    </aside>
  )
}
