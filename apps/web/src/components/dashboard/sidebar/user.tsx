"use client"

import { authClient } from "@/lib/better-auth/client";
import { Avatar, AvatarFallback, AvatarImage } from "@kiga/ui/components/avatar";

export default function SidebarUser() {

  const { data } = authClient.useSession()

  return (
    <div className="flex items-center gap-2 py-2 px-4">
      <Avatar size="xs">
        <AvatarImage src={data?.user.image ?? ""} />
        <AvatarFallback>
          {data?.user.name.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <p className="font-semibold text-lg">
        {data?.user.name}
      </p>
    </div>
  )
}
