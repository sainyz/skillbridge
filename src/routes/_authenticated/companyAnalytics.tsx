import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Building2, Briefcase, Users, GraduationCap } from "lucide-react";

export const Route = createFileRoute("/_authenticated/companyAnalytics")({
  head: () => ({ meta: [{ title: "Analytics · SkillBridge" }] }),
  component: CompanyAnalyticsPage,
});

function CompanyAnalyticsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ projects: 0, applications: 0, active: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: company } = await supabase.from("companies").select("id").eq("owner_id", user?.id).maybeSingle();
      if (!company) {
        setLoading(false);
        return;
      }
      const { data: projects } = await supabase.from("projects").select("id,status").eq("company_id", company.id);
      const active = (projects ?? []).filter((project) => project.status === "open").length;
      const projectIds = (projects ?? []).map((project) => project.id);
      const { count: applications } = projectIds.length ? await supabase.from("applications").select("id", { count: "exact", head: true }).in("project_id", projectIds) : { count: 0 };
      setStats({ projects: (projects ?? []).length, applications: applications ?? 0, active });
      setLoading(false);
    };
    if (user) load();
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10 space-y-8">
        <header className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div>
          <div>
            <h1 className="text-2xl font-bold">Analytics</h1>
            <p className="text-sm text-muted-foreground">Lihat performa costumer dan aktivitas proyek.</p>
          </div>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3"><Briefcase className="h-5 w-5 text-primary" /><div><div className="text-lg font-bold">{stats.projects}</div><p className="text-xs text-muted-foreground">Proyek</p></div></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3"><Users className="h-5 w-5 text-primary" /><div><div className="text-lg font-bold">{stats.applications}</div><p className="text-xs text-muted-foreground">Lamaran</p></div></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3"><GraduationCap className="h-5 w-5 text-primary" /><div><div className="text-lg font-bold">{stats.active}</div><p className="text-xs text-muted-foreground">Proyek aktif</p></div></div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
