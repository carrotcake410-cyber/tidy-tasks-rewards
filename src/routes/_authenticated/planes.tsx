import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { CONSEJOS_PREMIUM, MUSICA_PREMIUM } from "@/lib/superlimpi";
import { toast } from "sonner";
import { Check, Crown, Lightbulb, Music, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/planes")({
  head: () => ({
    meta: [
      { title: "Planes — Superlimpi.app" },
      {
        name: "description",
        content: "Plan Gratuito y Plan Premium con música, consejos, widget y recompensas.",
      },
      { property: "og:title", content: "Planes — Superlimpi.app" },
      { property: "og:description", content: "Elegí tu plan en Superlimpi.app." },
    ],
  }),
  component: Planes,
});

const GRATIS = [
  "Espacios y ambientes ilimitados",
  "Checklist de tareas",
  "Cronómetro y tiempo real vs estimado",
  "Inventario de insumos y compras",
  "Curso de 5 módulos con certificado",
  "Puntos por tarea completada",
];

const PREMIUM = [
  "Música para limpiar por ritmo",
  "Consejos de experto todos los días",
  "Widget con las tareas de hoy",
  "Recompensas editables y personalizadas",
  "Todo lo del plan Gratuito",
];

function Planes() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const esPremium = profile?.plan === "premium";
  const [consejo, setConsejo] = useState(CONSEJOS_PREMIUM[0]);

  const cambiar = useMutation({
    mutationFn: async (plan: "gratuito" | "premium") => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("profiles")
        .update({ plan })
        .eq("id", userData.user!.id);
      if (error) throw error;
      return plan;
    },
    onSuccess: (plan) => {
      qc.invalidateQueries({ queryKey: ["profile"] });
      toast.success(plan === "premium" ? "¡Premium activado!" : "Volviste al plan Gratuito.");
    },
    onError: () => toast.error("No pudimos cambiar el plan."),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Planes</h1>
        <p className="text-sm text-muted-foreground">
          Estás en el plan{" "}
          <span className="font-semibold text-foreground">
            {esPremium ? "Premium" : "Gratuito"}
          </span>
          .
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="tarjeta p-5">
          <p className="font-display text-lg font-bold">Gratuito</p>
          <p className="text-sm text-muted-foreground">Sin costo, para siempre.</p>
          <ul className="mt-4 space-y-2 text-sm">
            {GRATIS.map((f) => (
              <li key={f} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-verde" /> {f}
              </li>
            ))}
          </ul>
          {esPremium && (
            <Button
              variant="secondary"
              className="mt-4 w-full"
              onClick={() => cambiar.mutate("gratuito")}
            >
              Volver a Gratuito
            </Button>
          )}
        </div>

        <div className="tarjeta overflow-hidden">
          <div className="onda px-5 py-4 text-primary-foreground">
            <p className="flex items-center gap-2 font-display text-lg font-bold">
              <Crown className="size-5" /> Premium
            </p>
            <p className="text-sm text-primary-foreground/85">Limpieza con superpoderes extra.</p>
          </div>
          <div className="p-5">
            <ul className="space-y-2 text-sm">
              {PREMIUM.map((f) => (
                <li key={f} className="flex gap-2">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-oro" /> {f}
                </li>
              ))}
            </ul>
            <Button
              className="mt-4 w-full bg-rojo text-rojo-foreground hover:bg-rojo/90"
              disabled={esPremium || cambiar.isPending}
              onClick={() => cambiar.mutate("premium")}
            >
              {esPremium ? "Ya tenés Premium" : "Activar Premium (demo)"}
            </Button>
            {!esPremium && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Por ahora se activa sin pago, para que lo pruebes.
              </p>
            )}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Music className="size-5 text-primary" /> Música para limpiar
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {MUSICA_PREMIUM.map((m) => (
            <div key={m.nombre} className="tarjeta flex items-center gap-3 p-4">
              <span
                className={`flex size-10 items-center justify-center rounded-xl ${m.color} text-primary-foreground`}
              >
                <Music className="size-5" />
              </span>
              <div className="flex-1">
                <p className="font-semibold">{m.nombre}</p>
                <p className="text-xs text-muted-foreground">
                  {m.bpm} BPM · {m.duracion}
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                disabled={!esPremium}
                onClick={() => toast.success(`Reproduciendo ${m.nombre}`)}
              >
                {esPremium ? "Escuchar" : "Premium"}
              </Button>
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
          <Lightbulb className="size-5 text-oro" /> Consejos de experto
        </h2>
        {esPremium ? (
          <>
            <p className="mt-3 rounded-xl bg-verde-soft p-4 text-sm">{consejo}</p>
            <Button
              variant="secondary"
              className="mt-3 w-full"
              onClick={() =>
                setConsejo(
                  CONSEJOS_PREMIUM[Math.floor(Math.random() * CONSEJOS_PREMIUM.length)],
                )
              }
            >
              Otro consejo
            </Button>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Activá Premium para recibir un consejo nuevo cada día.
          </p>
        )}
      </section>
    </div>
  );
}
