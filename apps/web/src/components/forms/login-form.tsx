"use client";

import { Controller, useForm } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@kiga/ui/components/field";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@kiga/ui/components/input-group";
import { LockIcon, MailIcon } from "lucide-react";
import { Button } from "@kiga/ui/components/button";
import Link from "next/link";
import { loginSchema } from "@kiga/validation/web/schemas/auth.schema";
import type { LoginSchema } from "@kiga/validation/web/types/auth.types";
import { authClient } from "@/lib/better-auth/client";
import { getAuthErrorMessage } from "@/lib/better-auth/error-messages";
export default function LoginForm() {
  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function submit(values: LoginSchema) {
    const { email, password } = loginSchema.parse(values);
    const response = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/dashboard",
    });
    if (response.error) {
      form.setError("root", {
        message: getAuthErrorMessage(response.error.code),
      });
    }
  }

  return (
    <form
      className="max-w-md w-full"
      onSubmit={form.handleSubmit(submit)}
      id="login-form"
    >
      <FieldGroup>
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel className="font-bold text-base">Email</FieldLabel>
              <InputGroup className="mih-h-12 gap-3 px-4">
                <InputGroupAddon>
                  <MailIcon className="size-5" />
                </InputGroupAddon>
                <InputGroupInput
                  className="text-base h-14"
                  placeholder="seuemail@exemplo.com"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
              </InputGroup>
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field className="space-y-2">
              <FieldLabel className="font-bold text-base">Senha</FieldLabel>
              <InputGroup className="mih-h-12 gap-3 px-4">
                <InputGroupAddon>
                  <LockIcon className="size-5" />
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="••••••••••••"
                  type="password"
                  className="text-base h-14"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
              </InputGroup>
              <div className="flex justify-between mt-4">
                <div>
                  {fieldState.error && (
                    <FieldError>{fieldState.error.message}</FieldError>
                  )}
                </div>
                <Link
                  href="/recover-password"
                  className="text-sm font-semibold"
                >
                  Esqueci minha senha
                </Link>
              </div>
            </Field>
          )}
        />
        <Field>
          {form.formState.errors.root && (
            <FieldError>{form.formState.errors.root.message}</FieldError>
          )}
          <Button type="submit" className="w-full" rounding="full">
            Entrar
          </Button>
          <div className="flex justify-center mt-4">
            <span className="inline-flex gap-2 text-sm">
              <p>Ainda não tem conta?</p>
              <Link href="/signup" className="font-bold hover:cursor-pointer">
                Clique aqui
              </Link>
            </span>
          </div>
        </Field>
      </FieldGroup>
    </form>
  );
}
