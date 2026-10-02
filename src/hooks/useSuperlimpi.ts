import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export function useUserId() {
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);
  return userId;
}

export type Profile = {
  id: string;
  full_name: string;
  plan: "gratuito" | "premium";
  points: number;
};

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async (): Promise<Profile | null> => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, plan, points")
        .eq("id", uid)
        .maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
  });
}

export function useIsPremium() {
  const { data } = useProfile();
  return data?.plan === "premium";
}

export function useAddPoints() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (delta: number) => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id;
      if (!uid) throw new Error("Sin sesión");
      const { data: prof, error: e1 } = await supabase
        .from("profiles")
        .select("points")
        .eq("id", uid)
        .single();
      if (e1) throw e1;
      const next = Math.max(0, (prof?.points ?? 0) + delta);
      const { error } = await supabase.from("profiles").update({ points: next }).eq("id", uid);
      if (error) throw error;
      return next;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useSpaces() {
  return useQuery({
    queryKey: ["spaces"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("spaces")
        .select("id, name, type, created_at")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useRooms(spaceId?: string) {
  return useQuery({
    queryKey: ["rooms", spaceId ?? "all"],
    queryFn: async () => {
      let q = supabase
        .from("rooms")
        .select("id, name, space_id")
        .order("created_at", { ascending: true });
      if (spaceId) q = q.eq("space_id", spaceId);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useTasks() {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select(
          "id, title, room_id, estimated_minutes, actual_minutes, points, completed, completed_at, reminder_at, created_at",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSupplies() {
  return useQuery({
    queryKey: ["supplies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("supplies")
        .select("id, name, quantity, unit, low_stock_threshold")
        .order("name", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function usePurchases() {
  return useQuery({
    queryKey: ["purchases"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("purchases")
        .select("id, item_name, quantity, amount, purchased_at, supply_id")
        .order("purchased_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCourseProgress() {
  return useQuery({
    queryKey: ["course_progress"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_progress")
        .select("id, module_number, completed");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useRewards() {
  return useQuery({
    queryKey: ["rewards"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rewards")
        .select("id, title, cost_points")
        .order("cost_points", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useRedemptions() {
  return useQuery({
    queryKey: ["redemptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("redemptions")
        .select("id, title, cost_points, redeemed_at")
        .order("redeemed_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useBudgets() {
  return useQuery({
    queryKey: ["budgets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("budgets")
        .select("id, client_name, service_name, amount, status, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useIncomeEntries() {
  return useQuery({
    queryKey: ["income_entries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("income_entries")
        .select("id, concept, amount, received_at")
        .order("received_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCertificate() {
  return useQuery({
    queryKey: ["certificate"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("certificates")
        .select("id, display_name, specialty, verification_code, learned_techniques, issued_at")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}
