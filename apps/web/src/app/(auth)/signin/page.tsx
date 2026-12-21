import AuthPageShell from "@/components/auth";
import AuthPageFormShell from "@/components/auth/form-shell";
import AuthPageHeader from "@/components/auth/header";
import LoginForm from "@/components/forms/login-form";
export default function LoginPage() {
  return (
      <AuthPageFormShell
        title="Acessar painel no Kiga"
        googleButton
      >
        <AuthPageHeader />
        <LoginForm />
      </AuthPageFormShell>
  );
}
