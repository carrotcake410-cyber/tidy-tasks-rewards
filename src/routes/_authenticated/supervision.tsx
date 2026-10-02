import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, Copy, Crown, Eye, Link2, RefreshCw, ShieldOff, Smartphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useIsPremium } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/supervision")({
  head: () => ({ meta: [
    { title: "Supervisión en tiempo real — Superlimpi.app" },
    { name: "description", content: "Comparte tu progreso de limpieza en vivo y recibe avisos de tareas." },
    { property: "og:title", content: "Supervisión en tiempo real — Superlimpi.app" },
    { property: "og:description", content: "Checklist sincronizada, enlace de supervisión y avisos remotos." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: Supervision,
});

function nuevoToken() {
  return crypto.randomUUID().replaceAll("-", "") + crypto.randomUUID().replaceAll("-", "");
}

function Supervision() {
  const premium = useIsPremium();
  const qc = useQueryClient();
  const [permiso, setPermiso] = useState<string>("default");
  useEffect(() => { if (typeof Notification !== "undefined") setPermiso(Notification.permission); }, []);

  const { data: link } = useQuery({
    queryKey: ["share_link"],
    enabled: premium,
    queryFn: async () => {
      const { data, error } = await supabase.from("share_links").select("id, token, active").maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const guardar = useMutation({
    mutationFn: async (cambios: { token?: string; active: boolean }) => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u.user!.id;
      const { error } = await supabase.from("share_links").upsert({ user_id: uid, token: cambios.token ?? link?.token ?? nuevoToken(), active: cambios.active }, { onConflict: "user_id" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["share_link"] }),
    onError: () => toast.error("No pudimos actualizar el enlace."),
  });

  const url = link?.active && typeof window !== "undefined" ? `${window.location.origin}/supervisar/${link.token}` : "";

  async function activarAvisos() {
    if (typeof Notification === "undefined") { toast.error("Tu navegador no admite notificaciones."); return; }
    const r = await Notification.requestPermission();
    setPermiso(r);
    if (r === "granted") toast.success("Avisos activados en este dispositivo.");
  }

  const aclaracion = <p className="rounded-lg border border-primary/30 bg-primary-soft p-3 text-center text-xs font-semibold text-primary">Supervisión para uso personal y del hogar. Gestión de equipos y edificios → Versión Profesional · Próximamente</p>;

  if (!premium) return <div className="space-y-5">
    <div><h1 className="font-display text-2xl font-bold">Supervisión en tiempo real</h1><p className="text-sm text-muted-foreground">Comparte tu avance y recibe avisos desde cualquier dispositivo.</p></div>
    <div className="tarjeta flex items-start gap-3 p-5"><Crown className="mt-0.5 size-5 shrink-0 text-rojo" /><div><h2 className="font-display font-bold">Función Premium</h2><p className="mt-1 text-sm text-muted-foreground">Checklist sincronizada al instante, enlace de supervisión y avisos de tareas pendientes y completadas.</p><Button asChild size="sm" className="mt-3"><Link to="/planes">Pasar a Premium — Desbloquear todo</Link></Button></div></div>
    {aclaracion}
  </div>;

  return <div className="space-y-5">
    <div><h1 className="font-display text-2xl font-bold">Supervisión en tiempo real</h1><p className="text-sm text-muted-foreground">Tu checklist se actualiza al instante en todos tus dispositivos conectados.</p></div>

    <section className="tarjeta space-y-3 p-5">
      <h2 className="flex items-center gap-2 font-display font-bold"><Link2 className="size-5 text-primary" /> Compartir progreso</h2>
      <p className="text-sm text-muted-foreground">Quien tenga el enlace ve tu avance en vivo, solo lectura, sin necesidad de cuenta.</p>
      {url ? <>
        <div className="flex gap-2"><Input readOnly value={url} onFocus={(e) => e.target.select()} /><Button size="icon" aria-label="Copiar enlace" onClick={() => { navigator.clipboard.writeText(url); toast.success("Enlace copiado."); }}><Copy className="size-4" /></Button></div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Button variant="secondary" asChild><a href={url} target="_blank" rel="noreferrer"><Eye className="size-4" /> Ver como supervisor</a></Button>
          <Button variant="outline" onClick={() => guardar.mutate({ token: nuevoToken(), active: true })}><RefreshCw className="size-4" /> Nuevo enlace</Button>
          <Button variant="outline" className="text-rojo" onClick={() => guardar.mutate({ active: false })}><ShieldOff className="size-4" /> Desactivar</Button>
        </div>
      </> : <Button className="w-full" disabled={guardar.isPending} onClick={() => guardar.mutate({ active: true })}><Link2 className="size-4" /> Crear enlace de supervisión</Button>}
    </section>

    <section className="tarjeta space-y-3 p-5">
      <h2 className="flex items-center gap-2 font-display font-bold"><Bell className="size-5 text-verde" /> Recordatorios y confirmaciones</h2>
      <p className="text-sm text-muted-foreground">Recibe avisos de tareas pendientes (según el recordatorio de cada tarea) y confirmaciones cuando se completa una tarea en cualquier dispositivo.</p>
      {permiso === "granted" ? <p className="text-sm font-semibold text-verde">Avisos activados en este dispositivo.</p> : <Button variant="secondary" className="w-full" onClick={activarAvisos}><Bell className="size-4" /> Activar avisos en este dispositivo</Button>}
    </section>

    <section className="tarjeta flex items-start gap-3 p-5"><Smartphone className="mt-0.5 size-5 shrink-0 text-primary" /><p className="text-sm text-muted-foreground">Inicia sesión con tu misma cuenta en otro teléfono, tableta o computadora para verificar el avance sin estar presente: los cambios aparecen al instante.</p></section>

    {aclaracion}
  </div>;
}
