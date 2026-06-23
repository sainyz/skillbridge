import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Building2, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/companyMessages")({
  validateSearch: (search: Record<string, unknown>) => ({
    applicationId: typeof search.applicationId === "string" ? search.applicationId : undefined,
  }),
  head: () => ({ meta: [{ title: "Messages · SkillBridge" }] }),
  component: CompanyMessagesPage,
});

function CompanyMessagesPage() {
  const { user } = useAuth();
  const { applicationId } = useSearch({ from: "/_authenticated/companyMessages" });
  const [company, setCompany] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [sentMessages, setSentMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");

  const statusLabels: Record<string, string> = {
    pending: "Menunggu",
    accepted: "Diterima",
    rejected: "Ditolak",
  };

  const reload = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: companyData } = await supabase
      .from("companies")
      .select("id,name")
      .eq("owner_id", user.id)
      .maybeSingle();

    setCompany(companyData);

    if (!companyData) {
      setMessages([]);
      setLoading(false);
      return;
    }

    const { data: projects } = await supabase.from("projects").select("id").eq("company_id", companyData.id);
    const projectIds = (projects ?? []).map((project: any) => project.id);

    if (projectIds.length === 0) {
      setMessages([]);
      setLoading(false);
      return;
    }

    const { data: applications, error } = await supabase
      .from("applications")
      .select("id,status,message,created_at,updated_at,project_id,student_id,projects(title)")
      .in("project_id", projectIds)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    const studentIds = Array.from(new Set((applications ?? []).map((application: any) => application.student_id)));
    const { data: profiles } = studentIds.length
      ? await supabase.from("profiles").select("id,full_name").in("id", studentIds)
      : { data: [] };
    const profileMap = new Map((profiles ?? []).map((profile: any) => [profile.id, profile.full_name]));

    setMessages((applications ?? []).map((application: any) => ({
      ...application,
      student_name: profileMap.get(application.student_id) ?? "Client",
    })));

    const { data: sent } = await supabase
      .from("direct_messages")
      .select("id,message,created_at,read_at,application_id,student_id")
      .eq("company_id", companyData.id)
      .order("created_at", { ascending: false });

    const sentStudentIds = Array.from(new Set((sent ?? []).map((item: any) => item.student_id)));
    const { data: sentProfiles } = sentStudentIds.length
      ? await supabase.from("profiles").select("id,full_name").in("id", sentStudentIds)
      : { data: [] };
    const sentProfileMap = new Map((sentProfiles ?? []).map((profile: any) => [profile.id, profile.full_name]));
    const applicationTitleMap = new Map(messages.map((message) => [message.id, message.projects?.title ?? null]));

    setSentMessages((sent ?? []).map((item: any) => ({
      ...item,
      student_name: sentProfileMap.get(item.student_id) ?? "Client",
      project_title: item.application_id ? applicationTitleMap.get(item.application_id) ?? null : null,
    })));
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      void reload();
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`company-messages-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "applications" }, () => {
        void reload();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "direct_messages" }, () => {
        void reload();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user]);

  const selectedApplication = useMemo(() => messages.find((application) => application.id === applicationId) ?? null, [messages, applicationId]);

  const filteredMessages = useMemo(() => {
    if (!query.trim()) return messages;
    const term = query.trim().toLowerCase();
    return messages.filter((message) => {
      return [message.student_name, message.projects?.title, message.message]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [messages, query]);

  const updateStatus = async (applicationId: string, status: "pending" | "accepted" | "rejected") => {
    setSavingId(applicationId);
    const { error } = await supabase.from("applications").update({ status }).eq("id", applicationId);
    setSavingId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setMessages((current) => current.map((message) => (message.id === applicationId ? { ...message, status } : message)));
    toast.success(`Status diubah ke ${statusLabels[status].toLowerCase()}`);
  };

  const sendMessage = async () => {
    if (!company || !selectedApplication) return;
    if (!draft.trim()) {
      toast.error("Pesan tidak boleh kosong");
      return;
    }

    setSending(true);
    const { error } = await supabase.from("direct_messages").insert({
      company_id: company.id,
      student_id: selectedApplication.student_id,
      application_id: selectedApplication.id,
      message: draft.trim(),
    });
    setSending(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setDraft("");
    toast.success("Pesan terkirim ke client");
    void reload();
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
        <main className="container mx-auto px-4 py-16">
          <Card className="mx-auto max-w-2xl p-6 text-center">
            <CardHeader>
              <CardTitle>Profil costumer belum tersedia</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Buat profil costumer dulu di dashboard supaya inbox pesan bisa aktif.</p>
              <Button asChild className="mt-6"><Link to="/dashboard">Buka Dashboard</Link></Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-10 space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary"><Building2 className="h-5 w-5" /></div>
            <div>
              <h1 className="text-2xl font-bold">Messages</h1>
              <p className="text-sm text-muted-foreground">Kotak masuk costumer untuk pesan pelamar.</p>
            </div>
          </div>
          <Badge variant="outline" className="w-fit">{company.subscription_plan?.toUpperCase?.() ?? "FREE"}</Badge>
        </header>

        {selectedApplication && (
          <Card>
            <CardHeader>
              <CardTitle>Kirim pesan ke client</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">
                Untuk: <span className="font-medium text-foreground">{selectedApplication.student_name}</span> pada proyek <span className="font-medium text-foreground">{selectedApplication.projects?.title}</span>
              </div>
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                rows={5}
                maxLength={1000}
                placeholder="Tulis pesan balasan untuk client ini..."
              />
              <div className="flex flex-wrap gap-2">
                <Button onClick={sendMessage} disabled={sending}>
                  {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Kirim pesan
                </Button>
                <Button asChild variant="outline">
                  <Link to="/companyApplicants">Kembali ke Applicants</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Cari nama client, proyek, atau isi pesan…" />
        </div>

        {filteredMessages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Belum ada pesan yang cocok dengan filter ini.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredMessages.map((message) => (
              <Card key={message.id}>
                <CardContent className="space-y-4 p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="text-base font-semibold">{message.student_name}</div>
                      <p className="text-sm text-muted-foreground">{message.projects?.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.created_at))}
                      </p>
                    </div>
                    <Badge variant={message.status === "accepted" ? "default" : message.status === "rejected" ? "secondary" : "outline"}>
                      {statusLabels[message.status] ?? message.status}
                    </Badge>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {message.message?.trim() || "Tidak ada isi pesan."}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateStatus(message.id, "pending")}
                      disabled={savingId === message.id}
                    >
                      {savingId === message.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Pending
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => updateStatus(message.id, "accepted")}
                      disabled={savingId === message.id}
                    >
                      {savingId === message.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Diterima
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateStatus(message.id, "rejected")}
                      disabled={savingId === message.id}
                    >
                      {savingId === message.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Ditolak
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Pesan terkirim</h2>
          {sentMessages.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-muted-foreground">Belum ada pesan yang dikirim.</CardContent>
            </Card>
          ) : (
            sentMessages.map((item) => (
              <Card key={item.id}>
                <CardContent className="space-y-3 p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="text-base font-semibold">Ke {item.student_name}</div>
                      <p className="text-sm text-muted-foreground">{item.project_title ?? "Pesan langsung"}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.created_at))}
                      </p>
                    </div>
                    <Badge variant={item.read_at ? "default" : "outline"}>{item.read_at ? "Dibaca" : "Terkirim"}</Badge>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{item.message}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
