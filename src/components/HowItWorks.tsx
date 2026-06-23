import { UserPlus, Search, Rocket } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Buat profilmu", desc: "Pamerkan keahlian, pendidikan, dan portofoliomu dalam hitungan menit." },
  { icon: Search, title: "Temukan proyek", desc: "Jelajahi proyek pilihan dari costumer, startup, dan UMKM." },
  { icon: Rocket, title: "Lamar & bangun", desc: "Dapatkan proyek, kerjakan tugas nyata, dan kembangkan portofolio profesionalmu." },
];

export function HowItWorks() {
  return (
    <section id="how" className="container mx-auto px-4 py-20 md:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-sm font-semibold uppercase tracking-wider text-primary">Cara Kerja</div>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Tiga langkah menuju peluang berikutnya</h2>
        <p className="mt-4 text-muted-foreground">Simpel, cepat, dan dirancang untuk alur kerja client-costumer modern.</p>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="group relative rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)]">
            <div className="absolute -top-3 left-6 rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">Langkah {i + 1}</div>
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <s.icon className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
