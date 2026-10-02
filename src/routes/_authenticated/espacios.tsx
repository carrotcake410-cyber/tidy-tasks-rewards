import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, useRooms, useSpaces } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TIPOS_ESPACIO, type TipoEspacio, AMBIENTES_SUGERIDOS } from "@/lib/superlimpi";
import { toast } from "sonner";
import { ChevronRight, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/espacios")({
  head: () => ({
    meta: [
      { title: "Espacios — Superlimpi.app" },
      {
        name: "description",
        content: "Crea y edita tus espacios: hogar, oficina, comercio u hotel con sus ambientes.",
      },
      { property: "og:title", content: "Espacios — Superlimpi.app" },
      { property: "og:description", content: "Organiza tu hogar, oficina, comercio u hotel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Espacios,
});

function Espacios() {
  const qc = useQueryClient();
  const { data: spaces = [], isLoading } = useSpaces();
  const { data: rooms = [] } = useRooms();
  const { data: profile } = useProfile();
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<TipoEspacio>("hogar");
  const premium = profile?.plan === "premium";

  const crear = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user!.id;
      const { data, error } = await supabase
        .from("spaces")
        .insert({ user_id: uid, name: nombre.trim(), type: tipo })
        .select("id")
        .single();
      if (error) throw error;
      const sugeridos = AMBIENTES_SUGERIDOS[tipo].map((n) => ({
        user_id: uid,
        space_id: data.id,
        name: n,
      }));
      const { error: e2 } = await supabase.from("rooms").insert(sugeridos);
      if (e2) throw e2;
    },
    onSuccess: () => {
      setNombre("");
      qc.invalidateQueries({ queryKey: ["spaces"] });
      qc.invalidateQueries({ queryKey: ["rooms"] });
      toast.success("Espacio creado con sus ambientes sugeridos.");
    },
    onError: () => toast.error("No pudimos crear el espacio."),
  });

  const borrar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("spaces").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["spaces"] });
      qc.invalidateQueries({ queryKey: ["rooms"] });
      toast.success("Espacio eliminado.");
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Espacios</h1>
        <p className="text-sm text-muted-foreground">
          Cada espacio tiene sus propios ambientes para limpiar.
        </p>
      </div>

      <form
        className="tarjeta space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (nombre.trim()) crear.mutate();
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="nombre">Nombre del espacio</Label>
          <Input
            id="nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Casa de Palermo"
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Tipo</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIPOS_ESPACIO.map((t) => {
              const bloqueado = t.value !== "hogar" && !premium;
              return (
              <button
                key={t.value}
                type="button"
                onClick={() => !bloqueado && setTipo(t.value)}
                disabled={bloqueado}
                className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                  tipo === t.value
                    ? "border-primary bg-primary-soft text-primary"
                    : "bg-card text-muted-foreground disabled:opacity-50"
                }`}
              >
                <span className="mr-1">{t.emoji}</span>
                {t.label}{bloqueado ? " · Premium" : ""}
              </button>
            )})}
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={crear.isPending}>
          <Plus className="size-4" /> Crear espacio
        </Button>
      </form>

      <div className="space-y-3">
        {isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}
        {!isLoading && spaces.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Todavía no tienes espacios. Crea el primero arriba.
          </p>
        )}
        {spaces.map((s) => {
          const tipoInfo = TIPOS_ESPACIO.find((t) => t.value === s.type);
          const cantidad = rooms.filter((r) => r.space_id === s.id).length;
          return (
            <div key={s.id} className="tarjeta flex items-center gap-3 p-4">
              <span className="text-2xl">{tipoInfo?.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display font-bold">{s.name}</p>
                <p className="text-xs text-muted-foreground">
                  {tipoInfo?.label} · {cantidad} ambiente{cantidad === 1 ? "" : "s"}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Eliminar espacio"
                onClick={() => borrar.mutate(s.id)}
                className="text-rojo"
              >
                <Trash2 className="size-4" />
              </Button>
              <Button asChild size="sm" variant="secondary">
                <Link to="/espacio/$spaceId" params={{ spaceId: s.id }}>
                  Editar <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
