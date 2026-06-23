import { Badge } from "@/components/ui/badge";
import { Link } from "@tanstack/react-router";
import { MapPin, Clock, DollarSign } from "lucide-react";

const projects = [
  { title: "Mobile App Redesign", company: "Tokopedia Labs", tags: ["UI/UX", "Figma"], location: "Remote", duration: "3 months", paid: true },
  { title: "Marketing Analytics Dashboard", company: "Gojek", tags: ["React", "Data Viz"], location: "Jakarta", duration: "2 months", paid: true },
  { title: "Brand Identity for UMKM", company: "Kopi Kenangan", tags: ["Branding", "Illustration"], location: "Remote", duration: "6 weeks", paid: false },
  { title: "ML Recommendation Engine", company: "Bukalapak", tags: ["Python", "ML"], location: "Hybrid", duration: "4 months", paid: true },
];

export function FeaturedProjects() {
  return (
    <section id="projects" className="bg-muted/40 py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-sm font-semibold uppercase tracking-wider text-primary">Proyek Pilihan</div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Peluang segar, setiap minggu</h2>
          </div>
          <Link className="text-sm font-medium text-primary hover:underline" to="/projects">Lihat semua proyek →</Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((p) => (
            <article key={p.title} className="group rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent" />
                {p.paid ? (
                  <Badge className="bg-accent/15 text-accent hover:bg-accent/15"><DollarSign className="mr-1 h-3 w-3" />Berbayar</Badge>
                ) : (
                  <Badge variant="secondary">Sukarela</Badge>
                )}
              </div>
              <h3 className="mt-4 text-base font-semibold leading-tight">{p.title}</h3>
              <p className="text-sm text-muted-foreground">{p.company}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.map((t) => <Badge key={t} variant="outline" className="font-normal">{t}</Badge>)}
              </div>
              <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{p.duration}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
