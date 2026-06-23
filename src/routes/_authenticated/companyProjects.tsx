import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Building2, Briefcase } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/_authenticated/companyProjects")({
  head: () => ({ meta: [{ title: "Projects · SkillBridge" }] }),
  component: CompanyProjectsPage,
});

function CompanyProjectsPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState<any | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    const { data: c } = await supabase.from("companies").select("*").eq("owner_id", user?.id).maybeSingle();
    setCompany(c);
    if (c) {
      const { data: p } = await supabase.from("projects").select("*").eq("company_id", c.id).order("created_at", { ascending: false });
      setProjects(p ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) reload();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto flex items-center justify-center py-32"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        <Footer />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto py-28">
          <Card className="p-6 text-center">
            <CardHeader>
              <CardTitle>Profil costumer belum lengkap</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Silakan lengkapi profil costumer di dashboard terlebih dahulu.</p>
              <Button asChild className="mt-6"><Link to="/dashboard">Kembali ke Dashboard</Link></Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10 space-y-8">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div>
          <div>
            <h1 className="text-2xl font-bold">Projects</h1>
            <p className="text-sm text-muted-foreground">Kelola semua proyek costumer Anda.</p>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <ProjectForm companyId={company.id} onCreated={reload} />
          <Card>
            <CardHeader><CardTitle>Daftar Proyek</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {projects.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada proyek. Mulai dengan membuat proyek baru di sebelah kiri.</p>
              ) : (
                projects.map((project) => (
                  <div key={project.id} className="rounded-2xl border border-border p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="font-medium">{project.title}</div>
                        <div className="text-xs text-muted-foreground">{project.location} · {project.duration}</div>
                      </div>
                      <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs uppercase tracking-[0.15em] text-secondary">{project.status === "open" ? "Aktif" : "Ditutup"}</span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

const projectSchema = z.object({
  title: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(2000),
  tags: z.string().max(200).optional(),
  location: z.string().trim().max(100),
  duration: z.string().trim().max(50),
});

function ProjectForm({ companyId, onCreated }: { companyId: string; onCreated: () => void }) {
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(true);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const parsed = projectSchema.safeParse({
      title: fd.get("title"),
      description: fd.get("description"),
      tags: fd.get("tags"),
      location: fd.get("location"),
      duration: fd.get("duration"),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    const tags = (parsed.data.tags ?? "").toString().split(",").map((tag) => tag.trim()).filter(Boolean);
    setLoading(true);
    const { error } = await supabase.from("projects").insert({
      company_id: companyId,
      title: parsed.data.title,
      description: parsed.data.description,
      tags,
      location: parsed.data.location,
      duration: parsed.data.duration,
      paid,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    form.reset();
    toast.success("Proyek berhasil dibuat");
    onCreated();
  };

  return (
    <Card>
      <CardHeader><CardTitle>Tambah Proyek Baru</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label>Judul</Label><Input name="title" required maxLength={200} /></div>
          <div className="space-y-2"><Label>Deskripsi</Label><Textarea name="description" required rows={4} maxLength={2000} /></div>
          <div className="space-y-2"><Label>Tags (pisahkan dengan koma)</Label><Input name="tags" placeholder="React, Figma, Marketing" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label>Lokasi</Label><Input name="location" defaultValue="Remote" required maxLength={100} /></div>
            <div className="space-y-2"><Label>Durasi</Label><Input name="duration" defaultValue="2 bulan" required maxLength={50} /></div>
          </div>
          <div className="flex items-center justify-between rounded-2xl border border-border p-3 text-sm text-muted-foreground">
            <span>Proyek berbayar</span>
            <input type="checkbox" checked={paid} onChange={(event) => setPaid(event.target.checked)} />
          </div>
          <Button type="submit" disabled={loading}>{loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Buat Proyek</Button>
        </form>
      </CardContent>
    </Card>
  );
}
