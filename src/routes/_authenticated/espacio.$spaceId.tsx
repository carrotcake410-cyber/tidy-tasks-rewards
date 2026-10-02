import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRooms, useSpaces } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TIPOS_ESPACIO } from "@/lib/superlimpi";
import { toast } from "sonner";
import { ArrowLeft, Check, Pencil, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/espacio/$spaceId")({
  head: () => ({
    meta: [
      { title: "Editar ambientes — Superlimpi.app" },
      { name: "description", content: "Agrega, cambia el nombre o elimina los ambientes de tu espacio." },
      { property: "og:title", content: "Editar ambientes — Superlimpi.app" },
      { property: "og:description", content: "Personaliza los ambientes de cada espacio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EditarEspacio,
});

function EditarEspacio() {
  const { spaceId } = Route.useParams();
  const qc = useQueryClient();
  const { data: spaces = [] } = useSpaces();
  const { data: rooms = [] } = useRooms(spaceId);
  const space = spaces.find((s) => s.id === spaceId);
  const [nuevo, setNuevo] = useState("");
  const [editando, setEditando] = useState<string | null>(null);
  const [textoEdit, setTextoEdit] = useState("");
  const [nombreEspacio, setNombreEspacio] = useState<string | null>(null);

  const invalidar = () => {
    qc.invalidateQueries({ queryKey: ["rooms"] });
    qc.invalidateQueries({ queryKey: ["spaces"] });
  };

  const agregar = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("rooms")
        .insert({ user_id: userData.user!.id, space_id: spaceId, name: nuevo.trim() });
      if (error) throw error;
    },
    onSuccess: () => {
      setNuevo("");
      invalidar();
    },
    onError: () => toast.error("No pudimos agregar el ambiente."),
  });

  const renombrar = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from("rooms").update({ name }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      setEditando(null);
      invalidar();
    },
  });

  const quitar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("rooms").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidar,
  });

  const guardarNombre = useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.from("spaces").update({ name }).eq("id", spaceId);
      if (error) throw error;
    },
    onSuccess: () => {
      setNombreEspacio(null);
      invalidar();
      toast.success("Nombre actualizado.");
    },
  });

  const tipoInfo = TIPOS_ESPACIO.find((t) => t.value === space?.type);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/espacios">
          <ArrowLeft className="size-4" /> Espacios
        </Link>
      </Button>

      <div className="tarjeta p-5">
        {nombreEspacio === null ? (
          <div className="flex items-center gap-2">
            <span className="text-2xl">{tipoInfo?.emoji}</span>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-xl font-bold">
                {space?.name ?? "Espacio"}
              </h1>
              <p className="text-xs text-muted-foreground">{tipoInfo?.label}</p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Renombrar espacio"
              onClick={() => setNombreEspacio(space?.name ?? "")}
            >
              <Pencil className="size-4" />
            </Button>
          </div>
        ) : (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (nombreEspacio.trim()) guardarNombre.mutate(nombreEspacio.trim());
            }}
          >
            <Input value={nombreEspacio} onChange={(e) => setNombreEspacio(e.target.value)} />
            <Button type="submit" size="icon" aria-label="Guardar">
              <Check className="size-4" />
            </Button>
          </form>
        )}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (nuevo.trim()) agregar.mutate();
        }}
      >
        <Input
          value={nuevo}
          onChange={(e) => setNuevo(e.target.value)}
          placeholder="Nuevo ambiente (ej. Balcón)"
        />
        <Button type="submit" aria-label="Agregar ambiente">
          <Plus className="size-4" />
        </Button>
      </form>

      <div className="space-y-2">
        <h2 className="font-display font-bold">Ambientes ({rooms.length})</h2>
        {rooms.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Este espacio todavía no tiene ambientes.
          </p>
        )}
        {rooms.map((r) => (
          <div key={r.id} className="tarjeta flex items-center gap-2 p-3">
            {editando === r.id ? (
              <form
                className="flex flex-1 gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (textoEdit.trim()) renombrar.mutate({ id: r.id, name: textoEdit.trim() });
                }}
              >
                <Input value={textoEdit} onChange={(e) => setTextoEdit(e.target.value)} />
                <Button type="submit" size="icon" aria-label="Guardar">
                  <Check className="size-4" />
                </Button>
              </form>
            ) : (
              <>
                <span className="flex-1 text-sm font-semibold">{r.name}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Renombrar"
                  onClick={() => {
                    setEditando(r.id);
                    setTextoEdit(r.name);
                  }}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Eliminar"
                  className="text-rojo"
                  onClick={() => quitar.mutate(r.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
