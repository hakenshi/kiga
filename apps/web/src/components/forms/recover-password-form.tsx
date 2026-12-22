"use client"

import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldGroup, FieldLabel } from "@kiga/ui/components/field";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@kiga/ui/components/input-group";
import { LockIcon, MailIcon } from "lucide-react"
import { Button } from "@kiga/ui/components/button";
import Link from "next/link";

const recoverPasswordSchema = z.strictObject({
  email: z.email(),
  password: z.string(),
});

type RecoverPasswordSchema = z.infer<typeof recoverPasswordSchema>;
export default function RecoverPasswordForm() {
  const form = useForm<RecoverPasswordSchema>({
    resolver: zodResolver(recoverPasswordSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  return (
    <form className="max-w-md w-full" onSubmit={() => console.log("boop")} id="recoverPassword-form">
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
                <InputGroupInput className="text-base h-14" placeholder="seuemail@exemplo.com" {...field} />
              </InputGroup>
            </Field>
          )}
        />
        <Field>
          <Button type="submit" className="w-full" rounding="full">
            Enviar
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
