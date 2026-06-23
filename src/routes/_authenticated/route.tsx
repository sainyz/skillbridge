import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    try {
      const res = await supabase.auth.getUser();
      const data = (res && (res as any).data) ?? null;
      const error = (res && (res as any).error) ?? null;
      if (error || !data?.user) {
        throw redirect({ to: "/auth" });
      }
      return { user: data.user };
    } catch (err) {
      // Log and redirect to auth to avoid showing root error page
      console.error("_authenticated beforeLoad error:", err);
      throw redirect({ to: "/auth" });
    }
  },
  component: () => <Outlet />,
});
