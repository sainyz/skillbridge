import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/companyApplicants")({
  head: () => ({ meta: [{ title: "Applicants · SkillBridge" }] }),
  component: CompanyApplicantsPage,
});

function CompanyApplicantsPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState<any | null>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const reload = async () => {
    const { data: c } = await supabase.from("companies").select("*").eq("owner_id", user?.id).maybeSingle();
    setCompany(c);
    if (c) {
      const { data: projects } = await supabase.from("projects").select("id").eq("company_id", c.id);
      const projectIds = projects?.map((project: any) => project.id) ?? [];
      if (projectIds.length > 0) {
        const { data: apps } = await supabase.from("applications").select("id,status,message,created_at,project_id,student_id,projects(title)").in("project_id", projectIds).order("created_at", { ascending: false });
        const studentIds = Array.from(new Set((apps ?? []).map((x: any) => x.student_id)));
        const { data: profiles } = studentIds.length ? await supabase.from("profiles").select("id,full_name").in("id", studentIds) : { data: [] };
        const profileMap = new Map((profiles ?? []).map((x: any) => [x.id, x.full_name]));
        setApplications((apps ?? []).map((app: any) => ({ ...app, student_name: profileMap.get(app.student_id) ?? "Client" })));
      } else {
        setApplications([]);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) reload();
  }, [user]);

  const updateStatus = async (applicationId: string, status: "pending" | "accepted" | "rejected") => {
    setSavingId(applicationId);
    const { error } = await supabase.from("applications").update({ status }).eq("id", applicationId);
    setSavingId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setApplications((current) => current.map((app) => (app.id === applicationId ? { ...app, status } : app)));
    toast.success(status === "accepted" ? "Lamaran diterima" : status === "rejected" ? "Lamaran ditolak" : "Status kembali pending");
  };

  const isFinalStatus = (status: string) => status === "accepted" || status === "rejected";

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
            <h1 className="text-2xl font-bold">Applicants</h1>
            <p className="text-sm text-muted-foreground">Kelola semua pelamar untuk proyek costumer Anda.</p>
          </div>
        </header>

        <div className="space-y-4">
          {applications.length === 0 ? (
            <Card>
              <CardContent><p className="text-sm text-muted-foreground">Belum ada pelamar saat ini.</p></CardContent>
            </Card>
          ) : applications.map((app) => (
            <Card key={app.id}>
              <CardContent className="space-y-4 p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="font-medium">{app.student_name}</div>
                    <div className="text-xs text-muted-foreground">Melamar untuk: {app.projects?.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">Dikirim: {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(app.created_at))}</div>
                  </div>
                  <Badge variant={app.status === "accepted" ? "default" : app.status === "rejected" ? "secondary" : "outline"}>
                    {app.status === "accepted" ? "Diterima" : app.status === "rejected" ? "Ditolak" : "Pending"}
                  </Badge>
                </div>
                {app.message && <p className="text-sm text-muted-foreground">{app.message}</p>}
                <div className="flex flex-wrap gap-2">
                  {!isFinalStatus(app.status) ? (
                    <>
                      <Button variant="outline" size="sm" onClick={() => updateStatus(app.id, "pending")} disabled={savingId === app.id}>
                        {savingId === app.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Pending
                      </Button>
                      <Button size="sm" onClick={() => updateStatus(app.id, "accepted")} disabled={savingId === app.id}>
                        {savingId === app.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Terima
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => updateStatus(app.id, "rejected")} disabled={savingId === app.id}>
                        {savingId === app.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Tolak
                      </Button>
                    </>
                  ) : (
                    <Button asChild size="sm">
                      <Link to="/companyMessages" search={{ applicationId: app.id }}>
                        Kirim pesan ke client
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
