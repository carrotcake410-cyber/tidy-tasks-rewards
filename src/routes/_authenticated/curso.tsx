import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAddPoints, useCertificate, useCourseProgress, useProfile } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MODULOS_CURSO } from "@/lib/superlimpi";
import { TECNICAS } from "./banco";
import { toast } from "sonner";
import { Award, CheckCircle2, Crown, Lock, Save, ShieldCheck } from "lucide-react";
import { Marca } from "@/components/Marca";
import { descargarCertificadoPDF, TIENDA_CURSO_URL } from "@/lib/certificado-pdf";

export const Route = createFileRoute("/_authenticated/curso")({
  head: () => ({ meta: [
    { title: "Curso de limpieza — Superlimpi.app" },
    { name: "description", content: "Curso Premium completo con certificación oficial verificable." },
    { property: "og:title", content: "Curso de limpieza — Superlimpi.app" },
    { property: "og:description", content: "Formación profesional y certificado Premium de Superlimpi.app." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: Curso,
});

function Curso() {
  const qc = useQueryClient();
  const { data: progreso = [] } = useCourseProgress();
  const { data: profile } = useProfile();
  const { data: certificate } = useCertificate();
  const addPoints = useAddPoints();
  const premium = profile?.plan === "premium";
  const hechos = progreso.filter((p) => p.completed).map((p) => p.module_number);
  const disponibles = premium ? 5 : 0;
  const pct = disponibles ? Math.round((hechos.filter((n) => n <= disponibles).length / disponibles) * 100) : 0;
  const completo = premium && MODULOS_CURSO.every((item) => hechos.includes(item.numero));
  const [nombre, setNombre] = useState(certificate?.display_name ?? profile?.full_name ?? "");
  const [especialidad, setEspecialidad] = useState(certificate?.specialty ?? "Limpieza Profesional");
  const tecnicas = TECNICAS.map((item) => `${item.tema}: ${item.titulo}`);

  useEffect(() => {
    setNombre(certificate?.display_name ?? profile?.full_name ?? "");
    setEspecialidad(certificate?.specialty ?? "Limpieza Profesional");
  }, [certificate, profile?.full_name]);

  const completar = useMutation({ mutationFn: async (modulo: number) => {
    const { data } = await supabase.auth.getUser(); const uid = data.user?.id; if (!uid) throw new Error("Sin sesión");
    const { error } = await supabase.from("course_progress").upsert({ user_id: uid, module_number: modulo, completed: true }, { onConflict: "user_id,module_number" });
    if (error) throw error; await addPoints.mutateAsync(20);
  }, onSuccess: () => { qc.invalidateQueries({ queryKey: ["course_progress"] }); toast.success("Módulo completado. +20 puntos"); }, onError: () => toast.error("No pudimos guardar tu avance.") });

  const guardarCertificado = useMutation({ mutationFn: async () => {
    const { data } = await supabase.auth.getUser(); const uid = data.user?.id; if (!uid) throw new Error("Sin sesión");
    const { error } = await supabase.from("certificates").upsert({ user_id: uid, display_name: nombre.trim() || profile?.full_name || "Profesional Superlimpi.app", specialty: especialidad.trim() || "Limpieza Profesional", learned_techniques: tecnicas }, { onConflict: "user_id" });
    if (error) throw error;
  }, onSuccess: () => { qc.invalidateQueries({ queryKey: ["certificate"] }); toast.success("Certificado actualizado."); }, onError: () => toast.error("No pudimos guardar el certificado.") });

  return <div className="space-y-5">
    <div><h1 className="font-display text-2xl font-bold">Curso de limpieza</h1><p className="text-sm text-muted-foreground">{premium ? "Tu formación Premium completa y verificable." : "El curso completo y la certificación oficial son exclusivos de Premium."}</p></div>
    <div className="tarjeta p-5"><div className="flex items-center justify-between"><p className="font-display font-bold">Tu avance</p><span className="text-sm text-muted-foreground">{hechos.filter((n) => n <= disponibles).length}/{disponibles}</span></div><Progress value={pct} className="mt-3" /></div>
    <Accordion type="single" collapsible className="space-y-3">{MODULOS_CURSO.map((m) => { const hecho = hechos.includes(m.numero); const bloqueado = !premium; return <AccordionItem key={m.numero} value={`m${m.numero}`} disabled={bloqueado} className="tarjeta border px-4"><AccordionTrigger className="text-left"><span className="flex items-center gap-3"><span className={`flex size-8 shrink-0 items-center justify-center rounded-full font-display font-bold ${hecho ? "bg-verde text-verde-foreground" : bloqueado ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary"}`}>{hecho ? <CheckCircle2 className="size-4" /> : bloqueado ? <Lock className="size-4" /> : m.numero}</span><span><span className="block font-display font-bold">{m.titulo}</span><span className="block text-xs text-muted-foreground">{bloqueado ? "Módulo Premium" : m.resumen}</span></span></span></AccordionTrigger>{!bloqueado && <AccordionContent><ul className="ml-1 list-disc space-y-1 pl-4 text-sm text-muted-foreground">{m.puntos.map((p) => <li key={p}>{p}</li>)}</ul><Button className="mt-4 w-full" disabled={hecho || completar.isPending} onClick={() => completar.mutate(m.numero)}>{hecho ? "Módulo completado" : "Marcar como completado"}</Button></AccordionContent>}</AccordionItem>; })}</Accordion>
    {!premium && <div className="tarjeta flex items-start gap-3 p-5"><Crown className="mt-0.5 size-5 shrink-0 text-rojo" /><div className="flex-1"><h2 className="font-display font-bold">Formate y certifícate</h2><p className="mt-1 text-sm text-muted-foreground">Premium desbloquea los 5 módulos, la biblioteca completa, materiales y la certificación oficial de Superlimpi.app.</p><Button asChild size="sm" className="mt-3"><Link to="/planes">Pasar a Premium — Desbloquear todo</Link></Button></div></div>}
    {completo && <section className="space-y-4"><form className="tarjeta space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); guardarCertificado.mutate(); }}><h2 className="font-display text-lg font-bold">Personaliza tu certificado</h2><div className="space-y-2"><Label htmlFor="cn">Nombre a mostrar</Label><Input id="cn" value={nombre} onChange={(e) => setNombre(e.target.value)} required /></div><div className="space-y-2"><Label htmlFor="ce">Especialidad</Label><Input id="ce" value={especialidad} onChange={(e) => setEspecialidad(e.target.value)} /></div><Button type="submit" className="w-full"><Save className="size-4" /> Generar o actualizar</Button></form>{certificate && <div className="certificado tarjeta overflow-hidden text-center"><div className="heroico px-6 py-8 text-primary-foreground"><Marca size={64} className="mx-auto" /><p className="mt-3 flex items-center justify-center gap-2 font-display text-lg font-bold"><Award className="size-5" /> Certificado de {certificate.specialty}</p><p className="mt-4 text-sm text-primary-foreground/85">Otorgado a</p><p className="font-display text-2xl font-extrabold">{certificate.display_name}</p><p className="mx-auto mt-3 max-w-md text-xs text-primary-foreground/85">Quien obtiene esta certificación está calificado para aplicar técnicas de limpieza profesional en hogares, oficinas, comercios y establecimientos de todo tipo.</p><p className="mt-2 text-xs text-primary-foreground/80">Emitido el {new Date(certificate.issued_at).toLocaleDateString("es", { dateStyle: "long" })}</p></div><div className="p-5"><p className="flex items-center justify-center gap-2 text-sm font-bold"><ShieldCheck className="size-4 text-verde" /> {certificate.verification_code}</p><p className="mt-2 text-xs text-muted-foreground">Incluye {certificate.learned_techniques.length} técnicas acreditadas. Puedes compartirlo y presentarlo al buscar empleo.</p><div className="mt-4 flex gap-2"><Button variant="secondary" className="flex-1" onClick={() => descargarCertificadoPDF(certificate)}>Descargar PDF</Button><Button asChild variant="outline" className="flex-1"><Link to="/verificar">Verificar</Link></Button></div></div></div>}</section>}
    <div className="tarjeta p-5"><h2 className="font-display font-bold">Curso con certificación en PDF, sin usar la app</h2><p className="mt-1 text-sm text-muted-foreground">También ofrecemos el curso completo con su certificación oficial en PDF / e-book como producto descargable.</p>{TIENDA_CURSO_URL ? <Button asChild variant="outline" size="sm" className="mt-3"><a href={TIENDA_CURSO_URL} target="_blank" rel="noreferrer">Ver en la tienda</a></Button> : <p className="mt-3 text-xs font-semibold text-primary">Disponible pronto en nuestra tienda en línea.</p>}</div>
    {premium && !completo && <p className="text-center text-sm text-muted-foreground">Completa los 5 módulos para emitir tu certificado Premium.</p>}
  </div>;
}
