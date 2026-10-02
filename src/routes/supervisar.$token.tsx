import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, Eye } from "lucide-react";
import { Marca } from "@/components/Marca";
import { Progress } from "@/components/ui/progress";
import { getSharedProgress } from "@/lib/supervision.functions";

export const Route = createFileRoute("/supervisar/$token")({
  head: () => ({ meta: [
    { title: "Progreso compartido — Superlimpi.app" },
    { name: "description", content: "Supervisión en vivo del avance de limpieza compartido desde Superlimpi.app." },
    { property: "og:title", content: "Progreso compartido — Superlimpi.app" },
    { property: "og:description", content: "Mira en tiempo real el avance de la checklist de limpieza." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ]}),
  component: Supervisar,
});

function Supervisar() {
  const { token } = Route.useParams();
  const fetchProgress = useServerFn(getSharedProgress);
  const { data, isLoading } = useQuery({
    queryKey: ["shared", token],
    queryFn: () => fetchProgress({ data: { token } }),
    refetchInterval: 5000,
  });
  const tareas = data?.tareas ?? [];
  const hechas = tareas.filter((t) => t.completed).length;
  const pct = tareas.length ? Math.round((hechas / tareas.length) * 100) : 0;

  return <main className="min-h-screen bg-background px-4 py-8">
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-center gap-3"><Marca size={44} eager /><span className="font-display text-xl font-bold">Superlimpi.app</span></div>
      {isLoading && <p className="text-center text-sm text-muted-foreground">Cargando…</p>}
      {!isLoading && !data && <div className="tarjeta p-6 text-center"><p className="font-display font-bold">Enlace no disponible</p><p className="mt-1 text-sm text-muted-foreground">El enlace fue desactivado o no existe.</p><Link to="/" className="mt-3 inline-block text-sm font-semibold text-primary">Conocer Superlimpi.app</Link></div>}
      {data && <>
        <div className="tarjeta p-5">
          <p className="flex items-center gap-2 text-xs font-semibold text-verde"><Eye className="size-4" /> Supervisión en vivo · solo lectura</p>
          <h1 className="mt-1 font-display text-2xl font-bold">Avance de {data.nombre}</h1>
          <div className="mt-3 flex justify-between text-sm"><span>{hechas} de {tareas.length} tareas completadas</span><span className="font-bold">{pct}%</span></div>
          <Progress value={pct} className="mt-2" />
          <p className="mt-2 text-xs text-muted-foreground">Se actualiza automáticamente · {new Date(data.actualizado).toLocaleTimeString("es")}</p>
        </div>
        <section className="space-y-2">{tareas.map((t) => <div key={t.id} className={`tarjeta flex items-center gap-3 p-4 ${t.completed ? "opacity-75" : ""}`}>
          {t.completed ? <CheckCircle2 className="size-5 shrink-0 text-verde" /> : <Clock className="size-5 shrink-0 text-primary" />}
          <div className="min-w-0 flex-1"><p className={`truncate font-semibold ${t.completed ? "line-through" : ""}`}>{t.title}</p><p className="text-xs text-muted-foreground">{t.ambiente || "Sin ambiente"} · estimado {t.estimated_minutes} min{t.completed && t.completed_at ? ` · completada ${new Date(t.completed_at).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}` : " · pendiente"}</p></div>
        </div>)}</section>
        <p className="text-center text-xs text-muted-foreground">Supervisión para uso personal y del hogar. Gestión de equipos y edificios → Versión Profesional · Próximamente</p>
      </>}
    </div>
  </main>;
}
