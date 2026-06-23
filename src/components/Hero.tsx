import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import heroImg from "@/assets/hero.jpg";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_oklch(0.546_0.215_262/0.12),transparent_60%)]" />
      <div className="container mx-auto grid gap-12 px-4 py-20 md:py-28 lg:grid-cols-2 lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Dipercaya oleh 200+ costumer & 5.000+ client
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Tempat client bertemu{" "}
            <span className="bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
              proyek nyata
            </span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
            SkillBridge menghubungkan client ambisius dengan costumer, startup, dan UMKM.
            Bangun portofoliomu dengan proyek nyata. Temukan talenta muda berkualitas. Berkembang bersama.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="group shadow-[var(--shadow-elegant)]">
              <Link to="/auth">
                Saya Client
                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth">Untuk Costumer</Link>
            </Button>
          </div>
          <div className="flex items-center gap-6 pt-2 text-sm text-muted-foreground">
            <div><span className="font-semibold text-foreground">Gratis</span> untuk client</div>
            <div className="h-4 w-px bg-border" />
            <div>Tidak perlu kartu kredit</div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-primary/20 via-transparent to-accent/20 blur-2xl" />
          <img src={heroImg} alt="SkillBridge connects students and companies" className="rounded-2xl border border-border shadow-[var(--shadow-elegant)]" />
        </div>
      </div>
    </section>
  );
}
