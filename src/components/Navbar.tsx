import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GraduationCap, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const onSignOut = async () => {
    await signOut();
    navigate({ to: "/", replace: true });
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">SkillBridge</span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <Link to="/projects" className="text-sm font-medium text-muted-foreground hover:text-foreground">Proyek</Link>
          <a href="/#how" className="text-sm font-medium text-muted-foreground hover:text-foreground">Cara Kerja</a>
          <a href="/#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/dashboard"><LayoutDashboard className="mr-1.5 h-4 w-4" />Dasboard</Link>
              </Button>
              <Button onClick={onSignOut} variant="outline" size="sm"><LogOut className="mr-1.5 h-4 w-4" />Keluar</Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link to="/auth">Masuk</Link></Button>
              <Button asChild size="sm" className="shadow-sm"><Link to="/auth">Mulai</Link></Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
