import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAddPoints, useRooms, useTasks } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMinutes } from "@/lib/superlimpi";
import { toast } from "sonner";
import { Pause, Play, RotateCcw, Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/tiempo")({
  head: () => ({
    meta: [
      { title: "Tiempo — Superlimpi.app" },
      {
        name: "description",
        content: "Cronómetro de limpieza y comparación entre tiempo estimado y tiempo real.",
      },
      { property: "og:title", content: "Tiempo — Superlimpi.app" },
      { property: "og:description", content: "Medí cuánto tardás de verdad en cada tarea." },
    ],
  }),
  component: Tiempo,
});

function reloj(seg: number) {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

function Tiempo() {
  const qc = useQueryClient();
  const { data: tasks = [] } = useTasks();
  const { data: rooms = [] } = useRooms();
  const addPoints = useAddPoints();
  const [taskId, setTaskId] = useState("");
  const [segundos, setSegundos] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const intervalo = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (corriendo) {
      intervalo.current = setInterval(() => setSegundos((s) => s + 1), 1000);
    }
    return () => {
      if (intervalo.current) clearInterval(intervalo.current);
    };
  }, [corriendo]);

  const pendientes = tasks.filter((t) => !t.completed);
  const tarea = tasks.find((t) => t.id === taskId);
  const medidas = tasks.filter((t) => t.actual_minutes != null);
  const totalEst = medidas.reduce((a, t) => a + t.estimated_minutes, 0);
  const totalReal = medidas.reduce((a, t) => a + (t.actual_minutes ?? 0), 0);

  const guardar = useMutation({
    mutationFn: async () => {
      if (!tarea) throw new Error("Sin tarea");
      const minutos = Math.max(1, Math.round(segundos / 60));
      const { error } = await supabase
        .from("tasks")
        .update({
          actual_minutes: minutos,
          completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq("id", tarea.id);
      if (error) throw error;
      if (!tarea.completed) await addPoints.mutateAsync(tarea.points);
      return minutos;
    },
    onSuccess: (minutos) => {
      setCorriendo(false);
      setSegundos(0);
      setTaskId("");
      qc.invalidateQueries({ queryKey: ["tasks"] });
      toast.success(`Guardado: ${formatMinutes(minutos)} de trabajo real.`);
    },
    onError: () => toast.error("No pudimos guardar el tiempo."),
  });

  const nombreAmbiente = (id: string | null) => rooms.find((r) => r.id === id)?.name ?? "General";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Tiempo</h1>
        <p className="text-sm text-muted-foreground">
          Cronometrá una tarea y descubrí cuánto tarda en la vida real.
        </p>
      </div>

      <div className="tarjeta space-y-4 p-5">
        <div className="space-y-2">
          <Label>Tarea a cronometrar</Label>
          <Select value={taskId} onValueChange={setTaskId}>
            <SelectTrigger>
              <SelectValue placeholder="Elegí una tarea pendiente" />
            </SelectTrigger>
            <SelectContent>
              {pendientes.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="onda rounded-2xl px-4 py-8 text-center text-primary-foreground">
          <p className="font-display text-5xl font-extrabold tabular-nums">{reloj(segundos)}</p>
          {tarea && (
            <p className="mt-2 text-sm text-primary-foreground/85">
              Estimado: {formatMinutes(tarea.estimated_minutes)}
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button onClick={() => setCorriendo((c) => !c)} disabled={!taskId}>
            {corriendo ? <Pause className="size-4" /> : <Play className="size-4" />}
            {corriendo ? "Pausar" : "Iniciar"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setCorriendo(false);
              setSegundos(0);
            }}
          >
            <RotateCcw className="size-4" /> Reiniciar
          </Button>
          <Button
            className="bg-verde text-verde-foreground hover:bg-verde/90"
            disabled={!taskId || segundos < 1 || guardar.isPending}
            onClick={() => guardar.mutate()}
          >
            <Save className="size-4" /> Guardar
          </Button>
        </div>
      </div>

      <div className="tarjeta p-5">
        <h2 className="font-display font-bold">Estimado vs real</h2>
        {medidas.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Todavía no medimos ninguna tarea. Usá el cronómetro para empezar.
          </p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-primary-soft p-3">
                <p className="font-display text-lg font-bold text-primary">
                  {formatMinutes(totalEst)}
                </p>
                <p className="text-xs text-muted-foreground">Total estimado</p>
              </div>
              <div className="rounded-xl bg-verde-soft p-3">
                <p className="font-display text-lg font-bold text-verde">
                  {formatMinutes(totalReal)}
                </p>
                <p className="text-xs text-muted-foreground">Total real</p>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {medidas.map((t) => {
                const dif = (t.actual_minutes ?? 0) - t.estimated_minutes;
                return (
                  <li key={t.id} className="rounded-xl bg-muted px-3 py-2 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold">{t.title}</span>
                      <span
                        className={dif > 0 ? "text-rojo font-semibold" : "text-verde font-semibold"}
                      >
                        {dif > 0 ? `+${dif}` : dif} min
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {nombreAmbiente(t.room_id)} · {formatMinutes(t.estimated_minutes)} estimado ·{" "}
                      {formatMinutes(t.actual_minutes)} real
                    </p>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
