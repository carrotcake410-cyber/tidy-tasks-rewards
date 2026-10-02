import { createFileRoute, Outlet, redirect, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/useSuperlimpi";
import { AudioPlayerProvider } from "@/components/AudioPlayer";
import { AvisosEnVivo } from "@/components/AvisosEnVivo";
import {
  Home,
  LayoutGrid,
  ListChecks,
  Timer,
  Receipt,
  GraduationCap,
  Trophy,
  Crown,
  LogOut,
  Star,
  Library,
  Eye,
  Music,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AppLayout,
});

const NAV = [
  { to: "/inicio", label: "Inicio", icon: Home },
  { to: "/espacios", label: "Espacios", icon: LayoutGrid },
  { to: "/tareas", label: "Tareas", icon: ListChecks },
  { to: "/musica", label: "Música", icon: Music, premium: true },
  { to: "/supervision", label: "Supervisión", icon: Eye },
  { to: "/tiempo", label: "Tiempo", icon: Timer },
  { to: "/gastos", label: "Gastos", icon: Receipt },
  { to: "/curso", label: "Curso", icon: GraduationCap },
  { to: "/banco", label: "Técnicas", icon: Library },
  { to: "/recompensas", label: "Premios", icon: Trophy },
  { to: "/planes", label: "Planes", icon: Crown },
] as const;

function AppLayout() {
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function salir() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <AudioPlayerProvider>
    <AvisosEnVivo />
    <div className="min-h-screen bg-background pb-24">
      <header className="onda sticky top-0 z-20 text-primary-foreground sombra-suave">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link to="/inicio" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-background/90">
              <Marca size={26} />
            </span>
            <span className="font-display text-base font-bold">Superlimpi.app</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-background/20 px-3 py-1 text-sm font-semibold">
              <Star className="size-4" />
              {profile?.points ?? 0}
            </span>
            {profile?.plan === "premium" && (
              <span className="flex items-center gap-1 rounded-full bg-rojo px-2.5 py-1 text-xs font-bold text-rojo-foreground">
                <Crown className="size-3.5" /> Premium
              </span>
            )}
            <Button
              size="icon"
              variant="ghost"
              onClick={salir}
              aria-label="Cerrar sesión"
              className="text-primary-foreground hover:bg-background/20"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-5">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-20 border-t bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-2 py-2">
          {NAV.filter((item) => !("premium" in item) || profile?.plan === "premium").map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "bg-primary-soft text-primary" }}
              className="flex min-w-16 flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold text-muted-foreground transition-colors"
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
    </AudioPlayerProvider>
  );
}
