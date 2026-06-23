import { GraduationCap } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/40">
      <div className="container mx-auto grid gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold">SkillBridge</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">Menghubungkan client dengan proyek nyata dari costumer, startup, dan UMKM di seluruh Indonesia.</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/auth" className="hover:text-foreground">Untuk Client</Link></li>
            <li><Link to="/auth" className="hover:text-foreground">Untuk Costumer</Link></li>
            <li><Link to="/subscription" className="hover:text-foreground">Harga</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Costumer</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="/#how" className="hover:text-foreground">Tentang</a></li>
            <li><a href="/projects" className="hover:text-foreground">Blog</a></li>
            <li><a href="/#faq" className="hover:text-foreground">Kontak</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="container mx-auto px-4 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} SkillBridge. Hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}
