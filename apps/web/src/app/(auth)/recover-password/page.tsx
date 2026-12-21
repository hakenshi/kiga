import AuthPageFormShell from "@/components/auth/form-shell";
import AuthPageHeader from "@/components/auth/header";
import RecoverPasswordForm from "@/components/forms/recover-password-form";

export default function RecoverPasswordPage() {
  return (
    <AuthPageFormShell
      title="Recuperar Senha"
      googleButton={false}
    >
      <AuthPageHeader />
     <RecoverPasswordForm /> 
    </AuthPageFormShell>
  )
}
