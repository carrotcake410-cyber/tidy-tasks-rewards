import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useIsPremium, useTasks, useUserId } from "@/hooks/useSuperlimpi";

function avisar(titulo: string, cuerpo: string) {
  toast(titulo, { description: cuerpo });
  if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.visibilityState !== "visible") {
    try { new Notification(titulo, { body: cuerpo, icon: "/favicon.png" }); } catch { /* ignorar */ }
  }
}

/** Premium: checklist sincronizada al instante entre dispositivos + avisos de recordatorios y tareas completadas. */
export function AvisosEnVivo() {
  const premium = useIsPremium();
  const userId = useUserId();
  const qc = useQueryClient();
  const { data: tasks = [] } = useTasks();
  const avisados = useRef(new Set<string>());

  useEffect(() => {
    if (!premium || !userId) return;
    const canal = supabase
      .channel(`tareas-${userId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks", filter: `user_id=eq.${userId}` }, (payload) => {
        qc.invalidateQueries({ queryKey: ["tasks"] });
        const nueva = payload.new as { completed?: boolean; title?: string } | null;
        const vieja = payload.old as { completed?: boolean } | null;
        if (payload.eventType === "UPDATE" && nueva?.completed && !vieja?.completed) {
          avisar("Tarea completada ✅", nueva.title ?? "");
        }
      })
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, [premium, userId, qc]);

  useEffect(() => {
    if (!premium) return;
    const revisar = () => {
      const ahora = Date.now();
      for (const t of tasks) {
        if (t.completed || !t.reminder_at || avisados.current.has(t.id)) continue;
        const cuando = new Date(t.reminder_at).getTime();
        if (cuando <= ahora && ahora - cuando < 6 * 60 * 60 * 1000) {
          avisados.current.add(t.id);
          avisar("Recordatorio de tarea ⏰", `${t.title} está pendiente.`);
        }
      }
    };
    revisar();
    const id = window.setInterval(revisar, 30000);
    return () => window.clearInterval(id);
  }, [premium, tasks]);

  return null;
}
