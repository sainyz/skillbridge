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
import { Loader2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

export const Route = createFileRoute("/_authenticated/companySettings")({
  head: () => ({ meta: [{ title: "Settings · SkillBridge" }] }),
  component: CompanySettingsPage,
});

const companySchema = z.object({
  name: z.string().trim().min(2).max(150),
  industry: z.string().trim().max(100).optional(),
  website: z.string().trim().url().max(255).optional().or(z.literal("")),
  description: z.string().trim().max(1000).optional(),
});

function CompanySettingsPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: c } = await supabase.from("companies").select("*").eq("owner_id", user?.id).maybeSingle();
      setCompany(c);
      setLoading(false);
    };
    if (user) load();
  }, [user]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!company) return;
    const fd = new FormData(e.currentTarget);
    const parsed = companySchema.safeParse({
      name: fd.get("name"),
      industry: fd.get("industry"),
      website: fd.get("website"),
      description: fd.get("description"),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("companies").update({ ...parsed.data, website: parsed.data.website || null }).eq("id", company.id);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Profil costumer diperbarui");
  };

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
            <CardHeader><CardTitle>Profil costumer belum ditemukan</CardTitle></CardHeader>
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
      <main className="container mx-auto px-4 py-10">
        <header className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div>
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-sm text-muted-foreground">Perbarui informasi costumer dan kelola langganan.</p>
          </div>
        </header>

        <Card>
          <CardHeader><CardTitle>Informasi costumer</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2"><Label>Nama costumer</Label><Input name="name" defaultValue={company.name} required maxLength={150} /></div>
              <div className="space-y-2"><Label>Industri</Label><Input name="industry" defaultValue={company.industry ?? ""} maxLength={100} /></div>
              <div className="space-y-2"><Label>Website</Label><Input name="website" defaultValue={company.website ?? ""} maxLength={255} /></div>
              <div className="space-y-2"><Label>Deskripsi</Label><Textarea name="description" defaultValue={company.description ?? ""} rows={4} maxLength={1000} /></div>
              <Button type="submit" disabled={saving}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Simpan perubahan</Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Subscription</h2>
          <p className="text-sm text-muted-foreground mt-2">Lihat paket langganan costumer di halaman Subscription.</p>
          <Button asChild variant="outline" className="mt-4"><Link to="/subscription">Buka Subscription</Link></Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
