/** Os cabeçalhos que o `next/headers` falso entrega ao código testado. */
export const requestHeaders = new Headers({ origin: "http://localhost:3000" });

export function useSession(cookie: string) {
  if (cookie) requestHeaders.set("cookie", cookie);
  else requestHeaders.delete("cookie");
}

export function sessionCookie() {
  return requestHeaders.get("cookie") ?? "";
}
