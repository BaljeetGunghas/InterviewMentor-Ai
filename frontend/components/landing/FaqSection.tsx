import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQS = [
  { q: "Is it really free to start?", a: "Yes. The Free Plan includes 3 interview sessions per month with basic AI feedback, essential interview roles, and progress tracking at ₹0." },
  { q: "How does the AI interview work?", a: "Choose your role, difficulty, and question count. The AI avatar asks questions aloud, transcribes your spoken answers in real time, and evaluates each response." },
  { q: "Can I practice specific job roles?", a: "Yes. You can practice dedicated tracks for Frontend Developer, Backend Developer, Full Stack Developer, System Design, and HR & Behavioral interviews." },
  { q: "How is my answer evaluated?", a: "Each spoken response is scored on technical accuracy and communication clarity, paired with a summary of your strengths and specific improvement suggestions." },
  { q: "Can I review my previous interviews?", a: "Yes. Your Progress Dashboard stores past session scores and feedback, and Premium Plan users can also export full PDF interview reports." },
];

export function FaqSection() {
  return (
    <section id="faq" className="max-w-3xl mx-auto px-6 py-20">
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-50 text-center mb-12">
        Frequently Asked Questions
      </h2>
      <Accordion defaultValue={["item-0"]} className="flex flex-col gap-3">
        {FAQS.map(({ q, a }, idx) => (
          <AccordionItem key={q} value={`item-${idx}`} className="rounded-2xl bg-[#1E293B]/75 backdrop-blur-md border border-slate-800 px-6">
            <AccordionTrigger className="text-left text-base font-semibold text-slate-50 hover:no-underline">{q}</AccordionTrigger>
            <AccordionContent className="text-sm text-slate-300 leading-relaxed">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
