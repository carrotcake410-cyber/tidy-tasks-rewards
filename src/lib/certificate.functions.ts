import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const verifyCertificate = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ code: z.string().trim().min(6).max(40) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: certificate, error } = await supabaseAdmin
      .from("certificates")
      .select("display_name, specialty, verification_code, learned_techniques, issued_at")
      .eq("verification_code", data.code.toUpperCase())
      .maybeSingle();
    if (error) throw error;
    return certificate;
  });