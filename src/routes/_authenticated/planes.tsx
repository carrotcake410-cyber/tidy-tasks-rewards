import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { CONSEJOS_PREMIUM } from "@/lib/superlimpi";
import { PISTAS, useAudioPlayer } from "@/components/AudioPlayer";
import { toast } from "sonner";
import { Check, Crown, Lightbulb, Music, Pause, Play, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authenticated/planes")({
  head: () => ({ meta: [
    { title: "Planes — Superlimpi.app" },
    { name: "description", content: "Gratuito para organizarse. Premium para certificarse y emprender." },
    { property: "og:title", content: "Planes — Superlimpi.app" },
    { property: "og:description", content: "Gratuito para organizarse. Premium para certificarse y emprender." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: Planes,
});

const GRATIS = [
  "Espacios y checklist de tareas editable",
  "Cronómetro y control de tiempo",
  "Inventario básico de artículos de limpieza",
  "Primeros 2 módulos del curso",
  "Sin certificación verificable",
  "Sin música, widget ni recompensas personalizadas",
];
const PREMIUM = [
  "Certificado verificable con código único",
  "Plantillas para hogar, oficina, hotel y comercio",
  "Gestión de clientes, presupuestos e ingresos",
  "Recompensas totalmente editables",
  "Música continua con audio real",
  "Widget de inicio sin anuncios",
  "Soporte prioritario",
  "Materiales descargables en PDF",
];

function Planes() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const esPremium = profile?.plan === "premium";
  const [consejo, setConsejo] = useState(CONSEJOS_PREMIUM[0]);
  const player = useAudioPlayer();
  const cambiar = useMutation({
    mutationFn: async (plan: "gratuito" | "premium") => {
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id;
      if (!uid) throw new Error("Sin sesión");
      const { error } = await supabase.from("profiles").update({ plan }).eq("id", uid);
      if (error) throw error;
      return plan;
    },
    onSuccess: (plan) => { qc.invalidateQueries({ queryKey: ["profile"] }); toast.success(plan === "premium" ? "¡Premium activado!" : "Volviste al plan Gratuito."); },
    onError: () => toast.error("No pudimos cambiar el plan."),
  });
  return <div className="space-y-6">
    <div><h1 className="font-display text-2xl font-bold">Planes</h1><p className="text-sm text-muted-foreground">Gratuito para organizarse. <strong className="text-foreground">Premium para certificarse y emprender.</strong></p></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <section className="tarjeta p-5"><p className="font-display text-xl font-bold">Plan Gratuito</p><p className="text-sm font-semibold text-verde">Todo lo esencial para organizarte</p><ul className="mt-4 space-y-2 text-sm">{GRATIS.map((item) => <li key={item} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-verde" />{item}</li>)}</ul>{esPremium && <Button variant="secondary" className="mt-5 w-full" onClick={() => cambiar.mutate("gratuito")}>Volver al Plan Gratuito</Button>}</section>
      <section className="tarjeta overflow-hidden"><div className="onda px-5 py-4 text-primary-foreground"><p className="flex items-center gap-2 font-display text-xl font-bold"><Crown className="size-5" /> Plan Premium</p><p className="text-sm text-primary-foreground/85">Certificación y herramientas para emprender</p></div><div className="p-5"><ul className="space-y-2 text-sm">{PREMIUM.map((item) => <li key={item} className="flex gap-2"><Sparkles className="mt-0.5 size-4 shrink-0 text-rojo" />{item}</li>)}</ul><Button className="mt-5 w-full bg-rojo text-rojo-foreground hover:bg-rojo/90" disabled={esPremium || cambiar.isPending} onClick={() => cambiar.mutate("premium")}>{esPremium ? "Ya tenés Premium" : "Activar Premium (demo)"}</Button>{!esPremium && <p className="mt-2 text-center text-xs text-muted-foreground">Se activa sin pago para que pruebes todo.</p>}</div></section>
    </div>
    <section className="space-y-3"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><Music className="size-5 text-primary" /> Música continua</h2><span className="text-xs text-muted-foreground">Sigue al cambiar de pantalla</span></div><div className="grid gap-3 sm:grid-cols-2">{PISTAS.map((track, index) => <div key={track.nombre} className="tarjeta flex items-center gap-3 p-4"><span className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary"><Music className="size-5" /></span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{track.nombre}</p><p className="text-xs text-muted-foreground">{track.bpm} BPM · {track.duracion}</p></div><Button size="sm" variant="secondary" disabled={!esPremium} onClick={() => player.current === index ? player.toggle() : player.play(index)}>{!esPremium ? "Premium" : player.current === index && player.playing ? <><Pause className="size-4" /> Pausar</> : <><Play className="size-4" /> Escuchar</>}</Button></div>)}</div></section>
    <section className="tarjeta p-5"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><Lightbulb className="size-5 text-rojo" /> Consejo experto</h2>{esPremium ? <><p className="mt-3 rounded-lg bg-verde-soft p-4 text-sm">{consejo}</p><Button variant="secondary" className="mt-3 w-full" onClick={() => setConsejo(CONSEJOS_PREMIUM[Math.floor(Math.random() * CONSEJOS_PREMIUM.length)])}>Otro consejo</Button></> : <p className="mt-3 text-sm text-muted-foreground">Activá Premium para acceder a consejos y al <Link to="/banco" className="font-semibold text-primary">Banco de técnicas</Link>.</p>}</section>
  </div>;
}
