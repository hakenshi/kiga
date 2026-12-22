import AuthPageShell from "@/components/auth";
import AuthPageFormShell from "@/components/auth/form-shell";
import AuthPageHeader from "@/components/auth/header";
import SignUpForm from "@/components/forms/signup-form";
import { Button } from "@kiga/ui/components/button";
import Image from "next/image";
import Link from "next/link";
export default function SignUpPage() {
  return (
      <AuthPageFormShell
        title="Criar conta no Kiga"
        googleButton
      >
        <AuthPageHeader />
        <SignUpForm />
      </AuthPageFormShell>
  )
}
