import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAddPoints, useCourseProgress, useProfile } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MODULOS_CURSO } from "@/lib/superlimpi";
import { toast } from "sonner";
import { Award, CheckCircle2 } from "lucide-react";
import { Marca } from "@/components/Marca";

export const Route = createFileRoute("/_authenticated/curso")({
  head: () => ({
    meta: [
      { title: "Curso de limpieza — Superlimpi.app" },
      {
        name: "description",
        content: "Curso en 5 módulos de limpieza profesional con certificado al finalizar.",
      },
      { property: "og:title", content: "Curso de limpieza — Superlimpi.app" },
      { property: "og:description", content: "5 módulos y certificado de Superlimpi.app." },
    ],
  }),
  component: Curso,
});

function Curso() {
  const qc = useQueryClient();
  const { data: progreso = [] } = useCourseProgress();
  const { data: profile } = useProfile();
  const addPoints = useAddPoints();

  const hechos = progreso.filter((p) => p.completed).map((p) => p.module_number);
  const pct = Math.round((hechos.length / MODULOS_CURSO.length) * 100);
  const completo = hechos.length === MODULOS_CURSO.length;

  const completar = useMutation({
    mutationFn: async (modulo: number) => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase
        .from("course_progress")
        .upsert(
          { user_id: userData.user!.id, module_number: modulo, completed: true },
          { onConflict: "user_id,module_number" },
        );
      if (error) throw error;
      await addPoints.mutateAsync(20);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course_progress"] });
      toast.success("Módulo completado. +20 puntos ⭐");
    },
    onError: () => toast.error("No pudimos guardar tu avance."),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Curso de limpieza</h1>
        <p className="text-sm text-muted-foreground">
          5 módulos cortos. Cada uno suma 20 puntos.
        </p>
      </div>

      <div className="tarjeta p-5">
        <div className="flex items-center justify-between">
          <p className="font-display font-bold">Tu avance</p>
          <span className="text-sm text-muted-foreground">
            {hechos.length}/{MODULOS_CURSO.length}
          </span>
        </div>
        <Progress value={pct} className="mt-3" />
      </div>

      <Accordion type="single" collapsible className="space-y-3">
        {MODULOS_CURSO.map((m) => {
          const hecho = hechos.includes(m.numero);
          return (
            <AccordionItem key={m.numero} value={`m${m.numero}`} className="tarjeta border px-4">
              <AccordionTrigger className="text-left">
                <span className="flex items-center gap-3">
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full font-display font-bold ${
                      hecho
                        ? "bg-verde text-verde-foreground"
                        : "bg-primary-soft text-primary"
                    }`}
                  >
                    {hecho ? <CheckCircle2 className="size-4" /> : m.numero}
                  </span>
                  <span>
                    <span className="block font-display font-bold">{m.titulo}</span>
                    <span className="block text-xs text-muted-foreground">{m.resumen}</span>
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="ml-1 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                  {m.puntos.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <Button
                  className="mt-4 w-full"
                  disabled={hecho || completar.isPending}
                  onClick={() => completar.mutate(m.numero)}
                >
                  {hecho ? "Módulo completado" : "Marcar como completado"}
                </Button>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>

      {completo ? (
        <div className="tarjeta overflow-hidden text-center">
          <div className="heroico px-6 py-8 text-primary-foreground">
            <Marca size={64} className="mx-auto" />
            <p className="mt-3 flex items-center justify-center gap-2 font-display text-lg font-bold">
              <Award className="size-5" /> Certificado de Limpieza Profesional
            </p>
            <p className="mt-4 text-sm text-primary-foreground/85">Otorgado a</p>
            <p className="font-display text-2xl font-extrabold">
              {profile?.full_name || "Superlimpiador/a"}
            </p>
            <p className="mt-3 text-xs text-primary-foreground/80">
              Por completar los 5 módulos del curso Superlimpi.app · Limpieza con Superpoderes
            </p>
          </div>
          <div className="p-4">
            <Button variant="secondary" className="w-full" onClick={() => window.print()}>
              Imprimir o guardar en PDF
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          Completá los 5 módulos para desbloquear tu certificado.
        </p>
      )}
    </div>
  );
}
