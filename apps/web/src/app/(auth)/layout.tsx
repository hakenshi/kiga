import AuthPageShell from "@/components/auth";
export default function AuthLayout({ children }: React.PropsWithChildren) {
  return (
    <AuthPageShell>
      {children}
    </AuthPageShell>
  )
}
