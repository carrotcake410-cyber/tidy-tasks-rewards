import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  useAddPoints,
  useProfile,
  useRedemptions,
  useRewards,
  useTasks,
} from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Check, Crown, Gift, Pencil, Star, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/recompensas")({
  head: () => ({
    meta: [
      { title: "Recompensas — Superlimpi.app" },
      {
        name: "description",
        content: "Ganá puntos por cada tarea y canjealos por los premios que vos creás.",
      },
      { property: "og:title", content: "Recompensas — Superlimpi.app" },
      { property: "og:description", content: "Tus puntos, tus premios." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Recompensas,
});

function Recompensas() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const { data: rewards = [] } = useRewards();
  const { data: redemptions = [] } = useRedemptions();
  const { data: tasks = [] } = useTasks();
  const addPoints = useAddPoints();
  const esPremium = profile?.plan === "premium";
  const puntos = profile?.points ?? 0;

  const [titulo, setTitulo] = useState("");
  const [costo, setCosto] = useState("50");
  const [editando, setEditando] = useState<string | null>(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editCosto, setEditCosto] = useState("");

  const crear = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("rewards").insert({
        user_id: userData.user!.id,
        title: titulo.trim(),
        cost_points: Math.max(1, Number(costo) || 50),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setTitulo("");
      qc.invalidateQueries({ queryKey: ["rewards"] });
      toast.success("Premio creado.");
    },
    onError: () => toast.error("No pudimos crear el premio."),
  });

  const editar = useMutation({
    mutationFn: async ({ id, title, cost }: { id: string; title: string; cost: number }) => {
      const { error } = await supabase
        .from("rewards")
        .update({ title, cost_points: cost })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      setEditando(null);
      qc.invalidateQueries({ queryKey: ["rewards"] });
      toast.success("Premio actualizado.");
    },
  });

  const borrar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("rewards").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rewards"] }),
  });

  const canjear = useMutation({
    mutationFn: async (r: { id: string; title: string; cost_points: number }) => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("redemptions").insert({
        user_id: userData.user!.id,
        reward_id: r.id,
        title: r.title,
        cost_points: r.cost_points,
      });
      if (error) throw error;
      await addPoints.mutateAsync(-r.cost_points);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["redemptions"] });
      toast.success("¡Premio canjeado! Disfrutalo 🎉");
    },
    onError: () => toast.error("No pudimos canjear el premio."),
  });

  const ganados = tasks.filter((t) => t.completed).reduce((a, t) => a + t.points, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Recompensas</h1>
        <p className="text-sm text-muted-foreground">
          Sumás puntos limpiando y los canjeás por premios que vos elegís.
        </p>
      </div>

      <div className="tarjeta overflow-hidden">
        <div className="onda flex items-center gap-3 px-5 py-5 text-primary-foreground">
          <Star className="size-8" />
          <div>
            <p className="font-display text-3xl font-extrabold">{puntos}</p>
            <p className="text-sm text-primary-foreground/85">
              puntos disponibles · {ganados} ganados en total
            </p>
          </div>
        </div>
      </div>

      <form
        className="tarjeta space-y-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (titulo.trim()) crear.mutate();
        }}
      >
        <div className="flex items-center justify-between gap-3"><p className="font-display font-bold">Crear un premio</p>{!esPremium && <span className="rounded bg-rojo-soft px-2 py-1 text-xs font-bold text-rojo">PREMIUM</span>}</div>
        <div className="space-y-2">
          <Label htmlFor="t">¿Con qué te querés premiar?</Label>
          <Input
            id="t"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Una tarde de café y serie"
            required
            disabled={!esPremium}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cp">Costo en puntos</Label>
          <Input
            id="cp"
            type="number"
            min={1}
            value={costo}
            onChange={(e) => setCosto(e.target.value)}
            disabled={!esPremium}
          />
        </div>
        <Button type="submit" className="w-full" disabled={!esPremium || crear.isPending}>
          <Gift className="size-4" /> Agregar premio
        </Button>
        {!esPremium && <p className="text-sm text-muted-foreground">Las recompensas personalizadas son exclusivas del Plan Premium.</p>}
      </form>

      <section className="space-y-2">
        <h2 className="font-display font-bold">Tus premios</h2>
        {rewards.length === 0 && (
          <p className="text-sm text-muted-foreground">Todavía no creaste premios.</p>
        )}
        {rewards.map((r) => {
          const alcanza = puntos >= r.cost_points;
          return (
            <div key={r.id} className="tarjeta p-4">
              {editando === r.id ? (
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    editar.mutate({
                      id: r.id,
                      title: editTitulo.trim() || r.title,
                      cost: Math.max(1, Number(editCosto) || r.cost_points),
                    });
                  }}
                >
                  <Input value={editTitulo} onChange={(e) => setEditTitulo(e.target.value)} />
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min={1}
                      value={editCosto}
                      onChange={(e) => setEditCosto(e.target.value)}
                    />
                    <Button type="submit" size="icon" aria-label="Guardar">
                      <Check className="size-4" />
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{r.title}</p>
                    <p className="text-xs text-muted-foreground">{r.cost_points} puntos</p>
                  </div>
                  {esPremium && (
                    <>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Editar premio"
                        onClick={() => {
                          setEditando(r.id);
                          setEditTitulo(r.title);
                          setEditCosto(String(r.cost_points));
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Eliminar premio"
                        className="text-rojo"
                        onClick={() => borrar.mutate(r.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    disabled={!alcanza || canjear.isPending}
                    onClick={() => canjear.mutate(r)}
                    className="bg-verde text-verde-foreground hover:bg-verde/90"
                  >
                    Canjear
                  </Button>
                </div>
              )}
            </div>
          );
        })}
        {!esPremium && rewards.length > 0 && (
          <div className="tarjeta flex items-center gap-3 p-4 text-sm text-muted-foreground">
            <Crown className="size-4 text-rojo" />
            <span className="flex-1">Editá y borrá premios con Premium.</span>
            <Button asChild size="sm" variant="secondary">
              <Link to="/planes">Ver planes</Link>
            </Button>
          </div>
        )}
      </section>

      {redemptions.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display font-bold">Canjes anteriores</h2>
          {redemptions.map((r) => (
            <div
              key={r.id}
              className="tarjeta flex items-center justify-between p-3 text-sm opacity-80"
            >
              <span>{r.title}</span>
              <span className="text-xs text-muted-foreground">
                −{r.cost_points} pts · {new Date(r.redeemed_at).toLocaleDateString("es-AR")}
              </span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
