import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="container mx-auto px-4 pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-secondary p-10 text-secondary-foreground md:p-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_oklch(0.66_0.19_262/0.4),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_oklch(0.72_0.13_184/0.3),transparent_60%)]" />
        <div className="relative max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Siap menjembatani kesenjangan?</h2>
          <p className="mt-3 text-secondary-foreground/80">Bergabunglah dengan ribuan client dan costumer yang membangun masa depan kerja — bersama-sama.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="default" className="bg-background text-foreground hover:bg-background/90">
              <Link to="/auth">
                Daftar sebagai client <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
              <Link to="/auth">Posting proyek</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
