import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Clock, DollarSign, Loader2, ArrowLeft, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/projects/$projectId")({
  head: () => ({ meta: [{ title: "Detail Proyek · SkillBridge" }] }),
  component: ProjectDetail,
});

function ProjectDetail() {
  const { projectId } = Route.useParams();
  const { user, role, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.from("projects").select("*,companies(id,name,industry,description,website)").eq("id", projectId).maybeSingle()
      .then(({ data }) => { setProject(data); setLoading(false); });
  }, [projectId]);

  useEffect(() => {
    if (user) {
      supabase.from("applications").select("id").eq("project_id", projectId).eq("student_id", user.id).maybeSingle()
        .then(({ data }) => setApplied(!!data));
    }
  }, [user, projectId]);

  const apply = async () => {
    if (!user) { navigate({ to: "/auth" }); return; }
    if (role !== "student") { toast.error("Hanya client yang dapat melamar"); return; }
    if (message.length > 1000) { toast.error("Pesan terlalu panjang"); return; }
    setSubmitting(true);
    const { error } = await supabase.from("applications").insert({ project_id: projectId, student_id: user.id, message: message.trim() });
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }
    setApplied(true);
    toast.success("Lamaran terkirim!");
  };

  if (loading) return <div className="min-h-screen bg-background"><Navbar /><div className="flex justify-center py-32"><Loader2 className="h-6 w-6 animate-spin" /></div></div>;
  if (!project) return <div className="min-h-screen bg-background"><Navbar /><div className="container mx-auto px-4 py-20 text-center"><p className="text-muted-foreground">Proyek tidak ditemukan.</p><Button asChild className="mt-4"><Link to="/projects">Kembali</Link></Button></div></div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-10">
        <Link to="/projects" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Semua proyek</Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                {project.paid ? <Badge className="bg-accent/15 text-accent hover:bg-accent/15"><DollarSign className="mr-1 h-3 w-3" />Berbayar</Badge> : <Badge variant="secondary">Sukarela</Badge>}
                {project.tags?.map((t: string) => <Badge key={t} variant="outline" className="font-normal">{t}</Badge>)}
              </div>
              <h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
              <p className="mt-2 text-muted-foreground">{project.companies?.name}</p>
              <div className="mt-4 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{project.location}</span>
                <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />{project.duration}</span>
              </div>
            </div>

            <Card>
              <CardHeader><CardTitle>Deskripsi proyek</CardTitle></CardHeader>
              <CardContent><p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{project.description}</p></CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-5 w-5 text-primary" />Tentang costumer</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <div className="font-medium">{project.companies?.name}</div>
                {project.companies?.industry && <div className="text-sm text-muted-foreground">{project.companies.industry}</div>}
                {project.companies?.description && <p className="text-sm text-muted-foreground">{project.companies.description}</p>}
                {project.companies?.website && <a href={project.companies.website} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">{project.companies.website}</a>}
              </CardContent>
            </Card>
          </div>

          <aside className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardHeader><CardTitle>Lamar proyek ini</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {applied ? (
                  <div className="rounded-lg bg-accent/10 p-4 text-center text-sm text-accent-foreground"><Badge className="bg-accent/15 text-accent hover:bg-accent/15">Sudah melamar</Badge><p className="mt-2 text-muted-foreground">Lihat status di dasboard.</p></div>
                ) : !user ? (
                  <>
                    <p className="text-sm text-muted-foreground">Masuk sebagai client untuk melamar.</p>
                    <Button asChild className="w-full"><Link to="/auth">Masuk / Daftar</Link></Button>
                  </>
                ) : authLoading || role === null ? (
                  <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
                ) : role !== "student" ? (
                  <p className="text-sm text-muted-foreground">Hanya akun client yang dapat melamar.</p>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Pesan untuk costumer (opsional)</Label>
                      <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} maxLength={1000} placeholder="Ceritakan mengapa kamu cocok untuk proyek ini…" />
                    </div>
                    <Button onClick={apply} disabled={submitting} className="w-full">{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Kirim lamaran</Button>
                  </>
                )}
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
