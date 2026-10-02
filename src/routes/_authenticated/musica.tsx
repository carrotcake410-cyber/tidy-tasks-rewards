import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Music } from "lucide-react";
import { MusicaPremium } from "@/components/MusicaPremium";
import { useProfile } from "@/hooks/useSuperlimpi";

export const Route = createFileRoute("/_authenticated/musica")({
  head: () => ({
    meta: [
      { title: "Música — Superlimpi.app" },
      { name: "description", content: "Reproduce tus listas y archivos de audio mientras limpias con Superlimpi.app Premium." },
      { property: "og:title", content: "Música — Superlimpi.app" },
      { property: "og:description", content: "Música continua para acompañar tu limpieza con ritmo y energía." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Musica,
});

function Musica() {
  const navigate = useNavigate();
  const { data: profile, isLoading } = useProfile();
  const esPremium = profile?.plan === "premium";

  useEffect(() => {
    if (!isLoading && !esPremium) navigate({ to: "/planes", replace: true });
  }, [esPremium, isLoading, navigate]);

  if (isLoading || !esPremium) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold">
          <Music className="size-6 text-primary" /> Música
        </h1>
        <p className="text-sm text-muted-foreground">Tus listas para limpiar con ritmo y energía.</p>
      </div>
      <MusicaPremium premium />
    </div>
  );
}