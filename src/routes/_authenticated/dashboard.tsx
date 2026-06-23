import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Building2, GraduationCap, Briefcase, Users } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import ErrorBoundary from "@/components/ErrorBoundary";
import BackButton from "@/components/BackButton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dasboard · SkillBridge" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/auth", replace: true });
    }
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto flex items-center justify-center py-32"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      </div>
    );
  }

  if (!role) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto py-28">
          <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-[var(--shadow-elegant)]">
            <h1 className="text-2xl font-bold">Akses ditolak</h1>
            <p className="mt-4 text-sm text-muted-foreground">
              Akun Anda belum memiliki peran yang valid. Silakan masuk ulang atau hubungi admin.
            </p>
            <Button className="mt-6" onClick={() => navigate({ to: "/auth" })}>Kembali ke masuk</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10">
        <div className="mb-4">
          <BackButton />
        </div>
        <ErrorBoundary>
          {role === "student" && <StudentDashboard userId={user!.id} />}
        </ErrorBoundary>
        <ErrorBoundary>
          {role === "company" && <CompanyDashboard userId={user!.id} />}
        </ErrorBoundary>
        <ErrorBoundary>
          {role === "admin" && <AdminDashboard />}
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

// ============ STUDENT ============
function StudentDashboard({ userId }: { userId: string }) {
  const [profile, setProfile] = useState<{ full_name: string; bio: string | null }>({ full_name: "", bio: "" });
  const [student, setStudent] = useState<{ university: string | null; major: string | null; skills: string[]; portfolio_url: string | null }>({ university: "", major: "", skills: [], portfolio_url: "" });
  const [apps, setApps] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const { data: profileData, error: pErr } = await supabase.from("profiles").select("full_name,bio").eq("id", userId).maybeSingle();
      if (pErr) throw pErr;
      if (profileData) setProfile({ full_name: profileData.full_name, bio: profileData.bio });

      const { data: studentData, error: sErr } = await supabase.from("student_profiles").select("*").eq("user_id", userId).maybeSingle();
      if (sErr) throw sErr;
      if (studentData) setStudent({ university: studentData.university, major: studentData.major, skills: studentData.skills ?? [], portfolio_url: studentData.portfolio_url });

      const { data: appsData, error: aErr } = await supabase.from("applications").select("id,status,created_at,message,projects(id,title,companies(name))").eq("student_id", userId).order("created_at", { ascending: false });
      if (aErr) throw aErr;
      setApps(appsData ?? []);
    } catch (err) {
      console.error("StudentDashboard data load error:", err);
      toast.error("Gagal memuat data dashboard");
    }
  };

  useEffect(() => {
    void loadData();
  }, [userId]);

  useEffect(() => {
    const channel = supabase
      .channel(`student-dashboard-applications-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "applications", filter: `student_id=eq.${userId}` }, () => {
        void loadData();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const skills = String(fd.get("skills") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const { error: e1 } = await supabase.from("profiles").update({ full_name: String(fd.get("full_name") ?? ""), bio: String(fd.get("bio") ?? "") }).eq("id", userId);
    const { error: e2 } = await supabase.from("student_profiles").upsert({
      user_id: userId,
      university: String(fd.get("university") ?? ""),
      major: String(fd.get("major") ?? ""),
      skills,
      portfolio_url: String(fd.get("portfolio_url") ?? ""),
    });
    setSaving(false);
    if (e1 || e2) toast.error("Gagal menyimpan profil"); else toast.success("Profil tersimpan");
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><GraduationCap className="h-5 w-5" /></div>
        <div>
          <h1 className="text-2xl font-bold">Dasboard Client</h1>
          <p className="text-sm text-muted-foreground">Kelola profil & lamaranmu</p>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Profil Saya</CardTitle><CardDescription>Tampil di setiap lamaranmu</CardDescription></CardHeader>
          <CardContent>
            <form onSubmit={save} className="space-y-4">
              <div className="space-y-2"><Label>Nama lengkap</Label><Input name="full_name" defaultValue={profile.full_name} required maxLength={100} /></div>
              <div className="space-y-2"><Label>Bio</Label><Textarea name="bio" defaultValue={profile.bio ?? ""} rows={3} maxLength={500} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>Universitas</Label><Input name="university" defaultValue={student.university ?? ""} maxLength={150} /></div>
                <div className="space-y-2"><Label>Jurusan</Label><Input name="major" defaultValue={student.major ?? ""} maxLength={150} /></div>
              </div>
              <div className="space-y-2"><Label>Keahlian (pisahkan dengan koma)</Label><Input name="skills" defaultValue={student.skills.join(", ")} placeholder="React, UI/UX, Python" /></div>
              <div className="space-y-2"><Label>Portofolio URL</Label><Input name="portfolio_url" type="url" defaultValue={student.portfolio_url ?? ""} /></div>
              <Button type="submit" disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Simpan profil</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div><CardTitle>Lamaran Saya</CardTitle><CardDescription>{apps.length} lamaran</CardDescription></div>
            <Button asChild variant="outline" size="sm"><Link to="/projects">Cari proyek</Link></Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {apps.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">Belum ada lamaran. <Link to="/projects" className="text-primary hover:underline">Jelajahi proyek</Link></p>}
            {apps.map((a) => (
              <div key={a.id} className="rounded-lg border border-border p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium text-sm">{a.projects?.title}</div>
                    <div className="text-xs text-muted-foreground">{a.projects?.companies?.name}</div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============ COMPANY ============
function CompanyDashboard({ userId }: { userId: string }) {
  const [company, setCompany] = useState<any | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    const { data: c } = await supabase.from("companies").select("*").eq("owner_id", userId).maybeSingle();
    setCompany(c);
    if (c) {
      const { data: p } = await supabase.from("projects").select("*").eq("company_id", c.id).order("created_at", { ascending: false });
      setProjects(p ?? []);
      const { data: a } = await supabase.from("applications").select("id,status,created_at,project_id").in("project_id", (p ?? []).map((x) => x.id)).order("created_at", { ascending: false });
      setApps(a ?? []);
    }
    setLoading(false);
  };
  useEffect(() => { reload(); }, [userId]);

  useEffect(() => {
    const channel = supabase
      .channel(`company-dashboard-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "projects" }, () => {
        void reload();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "applications" }, () => {
        void reload();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "companies" }, () => {
        void reload();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  if (!company) return <CompanySetup userId={userId} onDone={reload} />;

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div>
        <div>
          <h1 className="text-2xl font-bold">{company.name}</h1>
          <p className="text-sm text-muted-foreground">{company.industry || "Dashboard costumer"}</p>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Briefcase} label="Total proyek" value={projects.length} />
        <StatCard icon={Users} label="Total lamaran" value={apps.length} />
        <StatCard icon={Briefcase} label="Proyek aktif" value={projects.filter((p) => p.status === "open").length} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Projects</CardTitle><CardDescription>Kelola proyek costumer</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Tambahkan dan kelola semua proyek costumer Anda.</p>
            <Button asChild className="w-full"><Link to="/companyProjects">Buka Projects</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Applicants</CardTitle><CardDescription>Lihat pelamar</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Kelola semua lamaran yang masuk untuk proyek Anda.</p>
            <Button asChild className="w-full"><Link to="/companyApplicants">Buka Applicants</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Messages</CardTitle><CardDescription>Pesan costumer</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Akses inbox pesan dan komunikasi pelamar.</p>
            <Button asChild className="w-full"><Link to="/companyMessages">Buka Messages</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Analytics</CardTitle><CardDescription>Statistik kinerja</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Pantau performa proyek, lamaran, dan aktivitas costumer.</p>
            <Button asChild className="w-full"><Link to="/companyAnalytics">Buka Analytics</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Settings</CardTitle><CardDescription>Pengaturan costumer</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Perbarui informasi costumer dan langganan Anda.</p>
            <Button asChild className="w-full"><Link to="/companySettings">Buka Settings</Link></Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Subscription</CardTitle><CardDescription>Paket berlangganan</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Lihat paket FREE, PRO, dan BUSINESS.</p>
            <Button asChild className="w-full"><Link to="/subscription">Buka Subscription</Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const companySchema = z.object({
  name: z.string().trim().min(2).max(150),
  industry: z.string().trim().max(100).optional(),
  website: z.string().trim().url().max(255).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional(),
});

function CompanySetup({ userId, onDone }: { userId: string; onDone: () => void }) {
  const [loading, setLoading] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = companySchema.safeParse({
      name: fd.get("name"), industry: fd.get("industry"), website: fd.get("website"), description: fd.get("description"),
    });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);
    const { error } = await supabase.from("companies").insert({ ...parsed.data, owner_id: userId, website: parsed.data.website || null });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profil costumer dibuat!");
    onDone();
  };
  return (
    <Card className="max-w-xl mx-auto">
      <CardHeader><CardTitle>Lengkapi profil costumer</CardTitle><CardDescription>Diperlukan untuk memposting proyek</CardDescription></CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2"><Label>Nama costumer</Label><Input name="name" required maxLength={150} /></div>
          <div className="space-y-2"><Label>Industri</Label><Input name="industry" maxLength={100} placeholder="Teknologi, F&B, Pendidikan…" /></div>
          <div className="space-y-2"><Label>Website</Label><Input name="website" type="url" maxLength={255} placeholder="https://…" /></div>
          <div className="space-y-2"><Label>Deskripsi</Label><Textarea name="description" maxLength={1000} rows={4} /></div>
          <Button type="submit" disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Simpan</Button>
        </form>
      </CardContent>
    </Card>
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
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const parsed = projectSchema.safeParse({
      title: fd.get("title"), description: fd.get("description"), tags: fd.get("tags"),
      location: fd.get("location"), duration: fd.get("duration"),
    });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    const tags = (parsed.data.tags ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    setLoading(true);
    const { error } = await supabase.from("projects").insert({
      company_id: companyId, title: parsed.data.title, description: parsed.data.description,
      tags, location: parsed.data.location, duration: parsed.data.duration, paid,
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    form.reset();
    toast.success("Proyek dipublikasikan!");
    onCreated();
  };
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="h-4 w-4" />Posting proyek baru</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-2"><Label>Judul</Label><Input name="title" required maxLength={200} /></div>
          <div className="space-y-2"><Label>Deskripsi</Label><Textarea name="description" required rows={3} maxLength={2000} /></div>
          <div className="space-y-2"><Label>Tag (pisahkan dengan koma)</Label><Input name="tags" placeholder="React, Figma, Branding" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>Lokasi</Label><Input name="location" defaultValue="Remote" maxLength={100} /></div>
            <div className="space-y-2"><Label>Durasi</Label><Input name="duration" defaultValue="2 bulan" maxLength={50} /></div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <Label htmlFor="paid" className="cursor-pointer">Proyek berbayar</Label>
            <Switch id="paid" checked={paid} onCheckedChange={setPaid} />
          </div>
          <Button type="submit" disabled={loading}>{loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Publikasikan</Button>
        </form>
      </CardContent>
    </Card>
  );
}

// ============ ADMIN ============
function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, companies: 0, projects: 0, applications: 0 });
  useEffect(() => {
    (async () => {
      const [u, c, p, a] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("companies").select("id", { count: "exact", head: true }),
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("applications").select("id", { count: "exact", head: true }),
      ]);
      setStats({ users: u.count ?? 0, companies: c.count ?? 0, projects: p.count ?? 0, applications: a.count ?? 0 });
    })();
  }, []);
  return (
    <div className="space-y-8">
      <header><h1 className="text-2xl font-bold">Dasboard Admin</h1><p className="text-sm text-muted-foreground">Statistik platform SkillBridge</p></header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Pengguna" value={stats.users} />
        <StatCard icon={Building2} label="Costumer" value={stats.companies} />
        <StatCard icon={Briefcase} label="Proyek" value={stats.projects} />
        <StatCard icon={GraduationCap} label="Lamaran" value={stats.applications} />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <Card><CardContent className="p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
        <div><div className="text-2xl font-bold">{value}</div><div className="text-xs text-muted-foreground">{label}</div></div>
      </div>
    </CardContent></Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "accepted") return <Badge className="bg-accent/15 text-accent hover:bg-accent/15">Diterima</Badge>;
  if (status === "rejected") return <Badge variant="secondary">Ditolak</Badge>;
  return <Badge variant="outline">Menunggu</Badge>;
}
