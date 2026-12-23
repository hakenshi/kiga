import { beforeAll, beforeEach, expect, test } from "bun:test";
import { headers } from "next/headers";
import { auth } from "@/lib/better-auth";
import { getCurrentUser } from "@/lib/better-auth/current-user";
import { getAuthErrorMessage } from "@/lib/better-auth/error-messages";
import { usersCollection } from "@/lib/mongo/collections/index";
import { registerTherapist, type Therapist } from "./helpers/factories";
import { useSession } from "./helpers/session";

let owner: Therapist;
let other: Therapist;

beforeAll(async () => {
  owner = await registerTherapist("Ana");
  other = await registerTherapist("Bia");
});

beforeEach(() => useSession(owner.cookie));

test("o cadastro inicia uma sessão, e a consulta não expõe o token", async () => {
  const { email } = await registerTherapist("Carla");
  const user = await getCurrentUser();
  expect(user).toMatchObject({ name: "Carla", email });
  expect(user).not.toHaveProperty("token");
});

test("email repetido e senha curta são recusados com a mensagem certa", async () => {
  const signUp = (email: string, password: string) =>
    auth.api.signUpEmail({ body: { name: "Ana", email, password } }).then(
      () => "",
      (error) => getAuthErrorMessage(error.body.code),
    );
  expect(await signUp(owner.email, "senha12345")).toBe(
    "Esse email já está cadastrado",
  );
  expect(await signUp("nova@example.org", "1234567")).toBe(
    "A senha deve ter no mínimo 8 caracteres",
  );
});

test("a edição afeta apenas a conta da sessão", async () => {
  await auth.api.updateUser({
    headers: await headers(),
    body: { name: "Meu perfil" },
  });
  expect((await getCurrentUser()).name).toBe("Meu perfil");
  useSession(other.cookie);
  expect((await getCurrentUser()).name).toBe("Bia");
});

test("a edição não altera outra conta nem campos de controle", async () => {
  const body = {
    name: "Outro perfil",
    userId: other.id.toHexString(),
    emailVerified: true,
  };
  await auth.api.updateUser({ headers: await headers(), body });
  expect(await usersCollection.findOne({ _id: owner.id })).toMatchObject({
    name: "Outro perfil",
    emailVerified: false,
  });
  expect((await usersCollection.findOne({ _id: other.id }))?.name).toBe("Bia");
});

test("sem sessão, bloqueia a edição e a consulta da conta", async () => {
  useSession("");
  await expect(
    auth.api.updateUser({
      headers: await headers(),
      body: { name: "Sem sessão" },
    }),
  ).rejects.toThrow();
  await expect(getCurrentUser()).rejects.toThrow("Sessão necessária");
});
