import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MapPin, Clock, DollarSign, Search, Loader2 } from "lucide-react";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Proyek · SkillBridge" },
      { name: "description", content: "Jelajahi proyek nyata dari costumer, startup, dan UMKM di seluruh Indonesia." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase.from("projects").select("*,companies(name)").eq("status", "open").order("created_at", { ascending: false })
      .then(({ data }) => { setProjects(data ?? []); setLoading(false); });
  }, []);

  const filtered = projects.filter((p) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return p.title.toLowerCase().includes(s) || p.companies?.name?.toLowerCase().includes(s) || (p.tags ?? []).some((t: string) => t.toLowerCase().includes(s));
  });

  if (pathname !== "/projects") return <Outlet />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        <section className="bg-muted/40 border-b border-border">
          <div className="container mx-auto px-4 py-12">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Jelajahi Proyek</h1>
            <p className="mt-2 text-muted-foreground">Temukan peluang nyata yang sesuai dengan keahlianmu</p>
            <div className="relative mt-6 max-w-xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Cari berdasarkan judul, costumer, atau keahlian…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9 h-11" />
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10">
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : filtered.length === 0 ? (
            <p className="py-20 text-center text-muted-foreground">Belum ada proyek tersedia.</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <Link key={p.id} to="/projects/$projectId" params={{ projectId: p.id }} className="group rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)]">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-accent" />
                    {p.paid ? <Badge className="bg-accent/15 text-accent hover:bg-accent/15"><DollarSign className="mr-1 h-3 w-3" />Berbayar</Badge> : <Badge variant="secondary">Sukarela</Badge>}
                  </div>
                  <h3 className="mt-4 text-base font-semibold leading-tight group-hover:text-primary">{p.title}</h3>
                  <p className="text-sm text-muted-foreground">{p.companies?.name}</p>
                  {p.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.tags.slice(0, 3).map((t: string) => <Badge key={t} variant="outline" className="font-normal">{t}</Badge>)}
                    </div>
                  )}
                  <div className="mt-4 flex items-center gap-4 border-t border-border pt-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{p.location}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{p.duration}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
