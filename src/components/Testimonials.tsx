const items = [
  { quote: "Saya mendapat proyek client pertama saya melalui SkillBridge. Portofolio yang saya bangun membantu saya direkrut tepat setelah lulus.", name: "Anisa Putri", role: "Client Ilmu Komputer, ITB" },
  { quote: "Kami telah merekrut 12 magang melalui SkillBridge dalam setahun terakhir. Kualitas talenta dan UX platformnya tak tertandingi.", name: "Rendra Wijaya", role: "Head of Talent, Gojek" },
  { quote: "Sebagai UMKM kecil, mencari bantuan desain yang terjangkau sulit. SkillBridge mempertemukan kami dengan client brilian yang menghasilkan karya bagus.", name: "Sari Dewi", role: "Founder, Batik Modern" },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="container mx-auto px-4 py-20 md:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-sm font-semibold uppercase tracking-wider text-primary">Dicintai kedua pihak</div>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Hasil nyata, orang nyata</h2>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {items.map((t) => (
          <figure key={t.name} className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
            <blockquote className="text-sm leading-relaxed text-foreground">"{t.quote}"</blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-accent" />
              <div>
                <div className="text-sm font-semibold">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
