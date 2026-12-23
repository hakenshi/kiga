import { Minus, Plus } from "lucide-react";
import RevealSection from "@/components/landing/reveal-section";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@kiga/ui/components/accordion";

const QUESTIONS = [
  {
    question: "Como conecto um paciente?",
    answer:
      "Mostre o QR code na consulta ou mande o link do convite. Vocês só ficam conectados depois que o paciente aceita.",
  },
  {
    question: "Quem pode ler minhas anotações?",
    answer: "Só você. O paciente não vê o que você anota sobre ele.",
  },
  {
    question: "O painel confirma se o paciente tomou a medicação?",
    answer:
      "Não. O painel mostra o que o paciente informou, inclusive os dias em que ele disse que esqueceu.",
  },
];

export default function FaqSection() {
  return (
    <RevealSection
      id="duvidas"
      className="mx-auto grid w-full max-w-7xl gap-x-16 gap-y-10 px-5 py-20 sm:px-14 lg:grid-cols-[2fr_3fr] lg:py-40"
    >
      <h2
        data-reveal=""
        className="text-4xl leading-tight font-semibold sm:text-5xl lg:text-6xl"
      >
        Dúvidas <br className="hidden lg:block" />
        frequentes
      </h2>
      <Accordion defaultValue={[QUESTIONS[0].question]}>
        {QUESTIONS.map(({ question, answer }) => (
          <AccordionItem
            key={question}
            value={question}
            data-reveal=""
            className="border-b border-border"
          >
            <AccordionTrigger className="cursor-pointer items-center gap-6 py-6 text-lg font-semibold hover:no-underline **:data-[slot=accordion-trigger-icon]:hidden!">
              {question}
              <Plus
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground group-aria-expanded/accordion-trigger:hidden"
              />
              <Minus
                aria-hidden="true"
                className="hidden size-5 shrink-0 text-muted-foreground group-aria-expanded/accordion-trigger:block"
              />
            </AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-7 text-base leading-relaxed text-foreground/70">
              {answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </RevealSection>
  );
}
