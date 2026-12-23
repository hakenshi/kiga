import SidebarShell from "@/components/dashboard/sidebar";
import SidebarNavigation from "@/components/dashboard/sidebar/navigation";
import SidebarUser from "@/components/dashboard/sidebar/user";
import Logo from "@/components/landing/logo";
import { PropsWithChildren } from "react";
export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <div className="flex items-center justify-center">
      <div className="grid grid-cols-[400px_minmax(0,1fr)_400px] w-full divide-x-2 divide-border h-screen">
        <SidebarShell>
          <div className="p-4 flex items-center justify-between h-full flex-col w-1/2">
            <div className="w-full">
              <Logo />
            </div>
            <SidebarNavigation />
            <div className="w-full">
              <SidebarUser />
            </div>
          </div>
        </SidebarShell>
        <main className="p-4">
          {children}
        </main>
        <SidebarShell>
        </SidebarShell>
      </div>
    </div>
  );
}
