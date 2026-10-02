import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getSharedProgress = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ token: z.string().trim().min(20).max(80) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: link } = await supabaseAdmin
      .from("share_links")
      .select("user_id, active")
      .eq("token", data.token)
      .maybeSingle();
    if (!link || !link.active) return null;
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("full_name, plan")
      .eq("id", link.user_id)
      .maybeSingle();
    if (!profile || profile.plan !== "premium") return null;
    const [{ data: tasks }, { data: rooms }] = await Promise.all([
      supabaseAdmin
        .from("tasks")
        .select("id, title, room_id, estimated_minutes, actual_minutes, completed, completed_at")
        .eq("user_id", link.user_id)
        .order("created_at", { ascending: false })
        .limit(200),
      supabaseAdmin.from("rooms").select("id, name").eq("user_id", link.user_id),
    ]);
    const roomName = new Map((rooms ?? []).map((r) => [r.id, r.name]));
    return {
      nombre: profile.full_name || "Usuario de Superlimpi.app",
      tareas: (tasks ?? []).map((t) => ({ ...t, ambiente: t.room_id ? roomName.get(t.room_id) ?? "" : "" })),
      actualizado: new Date().toISOString(),
    };
  });
