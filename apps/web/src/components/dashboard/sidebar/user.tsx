"use client"

import { authClient } from "@/lib/better-auth/client";
import { Avatar, AvatarFallback, AvatarImage } from "@kiga/ui/components/avatar";

export default function SidebarUser() {

  const { data } = authClient.useSession()

  return (
    <div className="inline-flex items-center gap-2 p-2">
      <Avatar size="xs">
        <AvatarImage src={data?.user.image ?? ""} />
        <AvatarFallback>
          {data?.user.name.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <span className="m-w-0 truncate text-sm font-semibold text-center">
        {data?.user.name}
      </span>
    </div>
  )
}
