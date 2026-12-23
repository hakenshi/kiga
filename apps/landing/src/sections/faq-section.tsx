import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Minus, Plus } from "lucide-react";
import { useRef } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@kiga/ui/components/accordion";

/** Respostas baseadas em apps/mobile/src/lib/data/settings-faq.json. */
const QUESTIONS = [
  {
    question: "Preciso fazer terapia para usar o Kiga?",
    answer:
      "Não. Você pode usar o Kiga por conta própria para escrever, revisitar pensamentos e acompanhar como se sentiu ao longo do tempo.",
  },
  {
    question: "Quem pode ler o que escrevo no diário?",
    answer:
      "Por padrão, só você. O diário fica gravado no seu celular e o Kiga não envia o que você escreve para nenhum servidor. A conta local protege o acesso se outra pessoa usar o aplicativo.",
  },
  {
    question: "Como volto a um pensamento antigo?",
    answer:
      "Procure por uma palavra ou filtre por data no topo do Feed. Em Revisitar, você traz a nota de volta ou a cita para escrever como enxerga aquilo hoje.",
  },
  {
    question: "Posso criar um tema com minhas próprias cores?",
    answer:
      "Pode. Comece com um tema pronto ou crie o seu, escolhendo as cores de fundo, superfície, textos e botões para o modo claro e o escuro.",
  },
];

export default function FaqSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from("[data-reveal]", {
        y: 24,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 65%",
          once: true,
        },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="duvidas"
      className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-24 sm:px-14 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-40"
    >
      <h2
        data-reveal=""
        className="text-4xl leading-tight sm:text-5xl xl:text-6xl font-semibold"
      >
        Dúvidas
        <br />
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
                className="size-5 shrink-0 group-aria-expanded/accordion-trigger:hidden"
              />
              <Minus
                aria-hidden="true"
                className="hidden size-5 shrink-0 group-aria-expanded/accordion-trigger:block"
              />
            </AccordionTrigger>
            <AccordionContent className="max-w-2xl pb-7 text-base leading-relaxed text-foreground/70">
              {answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
