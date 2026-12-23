"use client";
import { buttonVariants } from "@kiga/ui/components/button";
import { cn } from "@kiga/ui/lib/utils";
import {
  ChartBarIcon,
  HomeIcon,
  LucideIcon,
  SettingsIcon,
  UserGroup,
  Users,
} from "lucide-react";
import Link from "next/link";

type SidebarNavPath = {
  url: string;
  name: string;
  Icon: LucideIcon;
};

export default function SidebarNavigation() {
  const PATHS: SidebarNavPath[] = [
    {
      url: "/dashboard",
      name: "Feed",
      Icon: HomeIcon,
    },
    {
      url: "/dashboard",
      name: "Pacientes",
      Icon: Users,
    },
    {
      url: "/dashboard",
      name: "Estatísticas",
      Icon: ChartBarIcon,
    },
    {
      url: "/dashboard",
      name: "Configurações",
      Icon: SettingsIcon,
    },
  ];
  return (
    <div className="flex flex-col gap-2">
      {PATHS.map((p, i) => (
        <Link
          key={i}
          className={cn(
            buttonVariants({ variant: "ghost", size: "md" }),
            "w-full justify-start px-2",
          )}
          href={p.url}
        >
          <p.Icon />
          <p>{p.name}</p>
        </Link>
      ))}
    </div>
  );
}
