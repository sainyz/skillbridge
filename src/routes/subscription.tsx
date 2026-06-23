import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/subscription")({
  head: () => ({ meta: [{ title: "Subscription · SkillBridge" }] }),
  component: SubscriptionPage,
});

function SubscriptionPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingPlan, setSavingPlan] = useState<string | null>(null);

  const plans = [
    { key: "free", title: "FREE", price: "Rp0/bulan", description: "Akses dasar untuk costumer, lihat proyek dan kelola profil.", highlight: false },
    { key: "pro", title: "PRO", price: "Rp99.000/bulan", description: "Unggah proyek tanpa batas dan dapatkan insight pelamar.", highlight: true },
    { key: "business", title: "BUSINESS", price: "Rp299.000/bulan", description: "Fitur lengkap, analytics lanjutan, dan prioritas dukungan.", highlight: false },
  ];

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("companies")
        .select("id,name,subscription_plan,subscription_status")
        .eq("owner_id", user.id)
        .maybeSingle();

      setCompany(data);
      setLoading(false);
    };

    void load();
  }, [user]);

  const currentPlan = useMemo(() => company?.subscription_plan ?? "free", [company]);

  const choosePlan = async (planKey: string, planTitle: string) => {
    if (!company) {
      toast.error("Buat profil costumer terlebih dahulu di dashboard.");
      return;
    }

    setSavingPlan(planKey);
    const { error } = await supabase
      .from("companies")
      .update({ subscription_plan: planKey, subscription_status: "active", subscription_started_at: new Date().toISOString() })
      .eq("id", company.id);
    setSavingPlan(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setCompany((current) => current ? { ...current, subscription_plan: planKey, subscription_status: "active" } : current);
    toast.success(`Paket ${planTitle} aktif`);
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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-14">
        <div className="space-y-4 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-primary">Subscription</p>
          <h1 className="text-3xl font-bold">Pilih paket costumer Anda</h1>
          <p className="max-w-2xl mx-auto text-muted-foreground">Kelola paket berlangganan yang paling cocok untuk kebutuhan posting proyek dan pengelolaan pelamar.</p>
          <div className="flex justify-center">
            <Badge variant="outline" className="gap-2">
              Paket aktif: <span className="font-semibold uppercase">{currentPlan}</span>
            </Badge>
          </div>
        </div>

        {!company ? (
          <Card className="mt-10 mx-auto max-w-2xl">
            <CardContent className="p-6 text-center">
              <p className="text-sm text-muted-foreground">Buat profil costumer dulu di dashboard agar paket subscription bisa disimpan.</p>
              <Button asChild className="mt-4"><Link to="/dashboard">Buka Dashboard</Link></Button>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => {
              const isActive = currentPlan === plan.key;
              const isSaving = savingPlan === plan.key;

              return (
                <Card key={plan.title} className={plan.highlight ? "border-2 border-primary bg-primary/5" : undefined}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle>{plan.title}</CardTitle>
                        <CardDescription>{plan.price}</CardDescription>
                      </div>
                      {isActive && <Badge>Aktif</Badge>}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                    <div className={plan.highlight ? "rounded-2xl bg-primary/10 p-4 text-primary" : "rounded-2xl border border-border p-4 text-muted-foreground"}>
                      {plan.highlight ? "Direkomendasikan untuk costumer yang serius mengembangkan proyek." : "Cocok untuk kebutuhan dasar costumer."}
                    </div>
                    <Button
                      className="w-full"
                      variant={isActive ? "outline" : "default"}
                      onClick={() => void choosePlan(plan.key, plan.title)}
                      disabled={isSaving || isActive}
                    >
                      {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {isActive ? "Sedang aktif" : `Pilih ${plan.title}`}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="mt-10 rounded-3xl border border-border bg-card p-6 text-center">
          <h2 className="text-xl font-semibold">Butuh bantuan?</h2>
          <p className="mt-2 text-sm text-muted-foreground">Hubungi tim dukungan SkillBridge jika Anda ingin paket khusus atau bantuan pengaturan.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
