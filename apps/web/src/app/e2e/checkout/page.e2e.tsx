import { subscribe } from "@/actions/billing";

/** Só entra no build do Playwright (ver `pageExtensions` no next.config.ts). */
export default function CheckoutTestPage() {
  return (
    <form>
      <button formAction={subscribe.bind(null, "monthly")}>Mensal</button>
      <button formAction={subscribe.bind(null, "quarterly")}>Trimestral</button>
      <button formAction={subscribe.bind(null, "annually")}>Anual</button>
    </form>
  );
}
