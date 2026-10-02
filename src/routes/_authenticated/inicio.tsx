import { createFileRoute, Link } from "@tanstack/react-router";
import {
  useProfile,
  useSpaces,
  useTasks,
  useSupplies,
  usePurchases,
  useCourseProgress,
} from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CONSEJOS_PREMIUM,
  ESLOGAN,
  MODULOS_CURSO,
  formatMinutes,
  formatMoney,
} from "@/lib/superlimpi";
import { Crown, Lightbulb, ListChecks, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/inicio")({
  head: () => ({
    meta: [
      { title: "Inicio — Superlimpi.app" },
      { name: "description", content: "Tu resumen del día: tareas, tiempos, gastos y puntos." },
      { property: "og:title", content: "Inicio — Superlimpi.app" },
      { property: "og:description", content: "Tu resumen del día en Superlimpi.app." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Inicio,
});

function Inicio() {
  const { data: profile } = useProfile();
  const { data: spaces = [] } = useSpaces();
  const { data: tasks = [] } = useTasks();
  const { data: supplies = [] } = useSupplies();
  const { data: purchases = [] } = usePurchases();
  const { data: progreso = [] } = useCourseProgress();

  const pendientes = tasks.filter((t) => !t.completed);
  const hechas = tasks.filter((t) => t.completed);
  const pct = tasks.length ? Math.round((hechas.length / tasks.length) * 100) : 0;
  const minutosHoy = hechas.reduce((a, t) => a + (t.actual_minutes ?? 0), 0);
  const mes = new Date().toISOString().slice(0, 7);
  const gastoMes = purchases
    .filter((p) => String(p.purchased_at).startsWith(mes))
    .reduce((a, p) => a + Number(p.amount), 0);
  const bajos = supplies.filter((s) => Number(s.quantity) <= Number(s.low_stock_threshold));
  const esPremium = profile?.plan === "premium";
  const consejo = CONSEJOS_PREMIUM[new Date().getDate() % CONSEJOS_PREMIUM.length];
  const modulosHechos = progreso.filter((p) => p.completed).length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">
          Hola{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""} 👋
        </h1>
        <p className="text-sm text-muted-foreground">{ESLOGAN}</p>
      </div>

      <div className="rounded-lg border border-verde/30 bg-verde-soft p-4">
        <p className="flex items-center gap-2 font-display font-bold"><Lightbulb className="size-4 text-verde" /> Consejo del día</p>
        <p className="mt-1 text-sm text-muted-foreground">{consejo}</p>
      </div>

      <div className="tarjeta p-5">
        <div className="flex items-center justify-between">
          <p className="font-display font-bold">Progreso de tareas</p>
          <span className="text-sm text-muted-foreground">
            {hechas.length}/{tasks.length}
          </span>
        </div>
        <Progress value={pct} className="mt-3" />
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-primary-soft p-3">
            <p className="font-display text-xl font-bold text-primary">{pendientes.length}</p>
            <p className="text-xs text-muted-foreground">Pendientes</p>
          </div>
          <div className="rounded-xl bg-verde-soft p-3">
            <p className="font-display text-xl font-bold text-verde">
              {formatMinutes(minutosHoy)}
            </p>
            <p className="text-xs text-muted-foreground">Tiempo real</p>
          </div>
          <div className="rounded-xl bg-rojo-soft p-3">
            <p className="font-display text-xl font-bold text-rojo">{formatMoney(gastoMes)}</p>
            <p className="text-xs text-muted-foreground">Gasto del mes</p>
          </div>
        </div>
      </div>

      {esPremium ? (
        <div className="tarjeta p-5">
          <p className="flex items-center gap-2 font-display font-bold">
            <ListChecks className="size-4 text-primary" /> Widget: tareas de hoy
          </p>
          {pendientes.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No tienes tareas pendientes. ¡Todo está brillante!
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pendientes.slice(0, 4).map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between rounded-xl bg-muted px-3 py-2 text-sm"
                >
                  <span>{t.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatMinutes(t.estimated_minutes)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="tarjeta overflow-hidden">
          <div className="onda flex items-center gap-2 px-5 py-3 text-primary-foreground">
            <Crown className="size-4" />
            <p className="font-display font-bold">Desbloquea Premium</p>
          </div>
          <div className="p-5 text-sm text-muted-foreground">
            Todos los espacios, música continua, widget, recompensas editables, biblioteca completa, curso y certificación oficial.
            <Button asChild className="mt-4 w-full">
              <Link to="/planes">Pasar a Premium — Desbloquear todo</Link>
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/espacios" className="tarjeta p-5 transition-shadow hover:sombra-flotante">
          <p className="font-display font-bold">Tus espacios</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {spaces.length === 0
              ? "Todavía no has creado ninguno. Empieza por tu hogar."
              : `${spaces.length} espacio${spaces.length > 1 ? "s" : ""} configurado${spaces.length > 1 ? "s" : ""}.`}
          </p>
        </Link>
        <Link to="/gastos" className="tarjeta p-5 transition-shadow hover:sombra-flotante">
          <p className="font-display font-bold">Insumos</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {bajos.length > 0
              ? `${bajos.length} insumo${bajos.length > 1 ? "s" : ""} por reponer.`
              : `${supplies.length} insumos en inventario.`}
          </p>
        </Link>
        <Link to="/curso" className="tarjeta p-5 transition-shadow hover:sombra-flotante">
          <p className="font-display font-bold">Curso</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {esPremium ? `${modulosHechos}/${MODULOS_CURSO.length} módulos completados.` : "Curso completo disponible con Premium."}
          </p>
        </Link>
        <Link to="/recompensas" className="tarjeta p-5 transition-shadow hover:sombra-flotante">
          <p className="flex items-center gap-2 font-display font-bold">
            <Sparkles className="size-4 text-rojo" /> Puntos
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {esPremium ? `Tienes ${profile?.points ?? 0} puntos para canjear.` : "Las recompensas personalizadas son exclusivas de Premium."}
          </p>
        </Link>
      </div>
    </div>
  );
}
