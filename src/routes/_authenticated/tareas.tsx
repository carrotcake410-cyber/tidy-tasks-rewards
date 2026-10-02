import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAddPoints, useRooms, useSpaces, useTasks } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMinutes } from "@/lib/superlimpi";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { enviarConfirmacionTarea } from "@/lib/avisos.functions";
import { useIsPremium } from "@/hooks/useSuperlimpi";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/tareas")({
  head: () => ({
    meta: [
      { title: "Tareas — Superlimpi.app" },
      {
        name: "description",
        content: "Tu lista de limpieza por ambiente: crea tareas y marca las completadas.",
      },
      { property: "og:title", content: "Tareas — Superlimpi.app" },
      { property: "og:description", content: "Checklist de limpieza con puntos por tarea." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Tareas,
});

function Tareas() {
  const qc = useQueryClient();
  const { data: tasks = [], isLoading } = useTasks();
  const { data: rooms = [] } = useRooms();
  const { data: spaces = [] } = useSpaces();
  const addPoints = useAddPoints();
  const premium = useIsPremium();
  const confirmar = useServerFn(enviarConfirmacionTarea);
  const [titulo, setTitulo] = useState("");
  const [roomId, setRoomId] = useState<string>("");
  const [estimado, setEstimado] = useState("15");
  const [recordatorio, setRecordatorio] = useState("");

  const nombreAmbiente = (id: string | null) => {
    const room = rooms.find((r) => r.id === id);
    if (!room) return "Sin ambiente";
    const space = spaces.find((s) => s.id === room.space_id);
    return space ? `${space.name} · ${room.name}` : room.name;
  };

  const crear = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("tasks").insert({
        user_id: userData.user!.id,
        title: titulo.trim(),
        room_id: roomId || null,
        estimated_minutes: Math.max(1, Number(estimado) || 15),
        reminder_at: recordatorio ? new Date(recordatorio).toISOString() : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setTitulo("");
      setRecordatorio("");
      qc.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: () => toast.error("No pudimos crear la tarea."),
  });

  const alternar = useMutation({
    mutationFn: async (task: { id: string; completed: boolean; points: number }) => {
      const completed = !task.completed;
      const { error } = await supabase
        .from("tasks")
        .update({ completed, completed_at: completed ? new Date().toISOString() : null })
        .eq("id", task.id);
      if (error) throw error;
      await addPoints.mutateAsync(completed ? task.points : -task.points);
      if (completed && premium) confirmar({ data: { taskId: task.id } }).catch(() => {});
      return completed;
    },
    onSuccess: (completed) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      if (completed) toast.success("¡Excelente trabajo! Tu espacio quedó más limpio y ordenado.");
    },
  });

  const borrar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const pendientes = tasks.filter((t) => !t.completed);
  const hechas = tasks.filter((t) => t.completed);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Tareas</h1>
        <p className="text-sm text-muted-foreground">
          Cada tarea completada suma 10 puntos para tus premios.
        </p>
      </div>

      {rooms.length === 0 && (
        <div className="tarjeta p-5 text-sm text-muted-foreground">
          Primero crea un espacio con ambientes para asignar tus tareas.
          <Button asChild className="mt-3 w-full">
            <Link to="/espacios">Ir a Espacios</Link>
          </Button>
        </div>
      )}

      <form
        className="tarjeta space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (titulo.trim()) crear.mutate();
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="titulo">Tarea</Label>
          <Input
            id="titulo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Limpiar azulejos del baño"
            required
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Ambiente</Label>
            <Select value={roomId} onValueChange={setRoomId}>
              <SelectTrigger>
                <SelectValue placeholder="Elige un ambiente" />
              </SelectTrigger>
              <SelectContent>
                {rooms.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {nombreAmbiente(r.id)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="estimado">Minutos estimados</Label>
            <Input
              id="estimado"
              type="number"
              min={1}
              value={estimado}
              onChange={(e) => setEstimado(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="recordatorio">Recordatorio</Label>
            <Input id="recordatorio" type="datetime-local" value={recordatorio} onChange={(e) => setRecordatorio(e.target.value)} />
          </div>
        </div>
        <Button type="submit" className="w-full" disabled={crear.isPending}>
          <Plus className="size-4" /> Agregar a la checklist
        </Button>
      </form>

      {isLoading && <p className="text-sm text-muted-foreground">Cargando…</p>}

      <section className="space-y-2">
        <h2 className="font-display font-bold">Pendientes ({pendientes.length})</h2>
        {pendientes.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground">No tienes tareas pendientes.</p>
        )}
        {pendientes.map((t) => (
          <div key={t.id} className="tarjeta flex items-center gap-3 p-4">
            <Checkbox
              checked={false}
              onCheckedChange={() =>
                alternar.mutate({ id: t.id, completed: t.completed, points: t.points })
              }
              aria-label={`Completar ${t.title}`}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{t.title}</p>
              <p className="text-xs text-muted-foreground">
                {nombreAmbiente(t.room_id)} · estimado {formatMinutes(t.estimated_minutes)}
                {t.reminder_at ? ` · aviso ${new Date(t.reminder_at).toLocaleString("es", { dateStyle: "short", timeStyle: "short" })}` : ""}
              </p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Eliminar tarea"
              className="text-rojo"
              onClick={() => borrar.mutate(t.id)}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </section>

      {hechas.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-display font-bold">Completadas ({hechas.length})</h2>
          {hechas.map((t) => (
            <div key={t.id} className="tarjeta flex items-center gap-3 p-4 opacity-70">
              <Checkbox
                checked
                onCheckedChange={() =>
                  alternar.mutate({ id: t.id, completed: t.completed, points: t.points })
                }
                aria-label={`Desmarcar ${t.title}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold line-through">{t.title}</p>
                <p className="text-xs text-muted-foreground">
                  {nombreAmbiente(t.room_id)} · real {formatMinutes(t.actual_minutes)}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Eliminar tarea"
                className="text-rojo"
                onClick={() => borrar.mutate(t.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
