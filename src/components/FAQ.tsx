import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: "Apakah SkillBridge gratis untuk client?", a: "Ya — client dapat membuat profil, melamar proyek, dan membangun portofolio mereka sepenuhnya gratis." },
  { q: "Bagaimana costumer diverifikasi?", a: "Setiap costumer melewati proses verifikasi sebelum dapat memposting proyek untuk memastikan pengalaman yang aman bagi client." },
  { q: "Bisakah saya memposting proyek tanpa bayaran?", a: "Ya. Proyek berbayar dan sukarela keduanya diterima, terutama untuk startup tahap awal dan UMKM." },
  { q: "Proyek seperti apa yang bisa saya temukan?", a: "Desain, pengembangan, pemasaran, data, penulisan konten, riset — tersedia untuk kerja jarak jauh, hybrid, dan di tempat." },
];

export function FAQ() {
  return (
    <section id="faq" className="container mx-auto max-w-3xl px-4 py-20 md:py-28">
      <div className="text-center">
        <div className="text-sm font-semibold uppercase tracking-wider text-primary">FAQ</div>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Pertanyaan yang Sering Diajukan</h2>
      </div>
      <Accordion type="single" collapsible className="mt-10">
        {faqs.map((f, i) => (
          <AccordionItem key={i} value={`item-${i}`} className="border-border">
            <AccordionTrigger className="text-left text-base font-medium hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
