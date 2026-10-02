import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Premium: envía al propio usuario la confirmación por correo de una tarea completada. */
export const enviarConfirmacionTarea = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ taskId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId, claims } = context;
    const email = (claims as { email?: string }).email;
    if (!email) return { sent: false };
    const { data: profile } = await supabase.from("profiles").select("full_name, plan").eq("id", userId).maybeSingle();
    if (profile?.plan !== "premium") return { sent: false };
    const { data: task } = await supabase.from("tasks").select("id, title, completed, room_id").eq("id", data.taskId).maybeSingle();
    if (!task?.completed) return { sent: false };
    let ambiente = "";
    if (task.room_id) {
      const { data: room } = await supabase.from("rooms").select("name").eq("id", task.room_id).maybeSingle();
      ambiente = room?.name ?? "";
    }
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    try {
      const r = await sendTemplateEmail("tarea-completada", email, {
        templateData: { nombre: profile.full_name, tarea: task.title, ambiente },
        idempotencyKey: `tarea-completada-${task.id}`,
      });
      return { sent: r.sent };
    } catch (e) {
      console.error("No se pudo enviar el correo", e);
      return { sent: false };
    }
  });
