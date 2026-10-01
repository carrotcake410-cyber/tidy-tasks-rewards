import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BriefcaseBusiness, Crown, Plus, ReceiptText, Trash2, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useBudgets, useIncomeEntries, useProfile, usePurchases } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatMoney } from "@/lib/superlimpi";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/negocio")({
  head: () => ({ meta: [
    { title: "Mi negocio — Superlimpi.app" },
    { name: "description", content: "Presupuestos, ingresos y balance para tu emprendimiento de limpieza." },
    { property: "og:title", content: "Mi negocio — Superlimpi.app" },
    { property: "og:description", content: "Herramientas Premium para emprender con Superlimpi.app." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: Negocio,
});

function Negocio() {
  const qc = useQueryClient();
  const { data: profile } = useProfile();
  const premium = profile?.plan === "premium";
  const { data: budgets = [] } = useBudgets();
  const { data: income = [] } = useIncomeEntries();
  const { data: purchases = [] } = usePurchases();
  const [cliente, setCliente] = useState("");
  const [servicio, setServicio] = useState("");
  const [monto, setMonto] = useState("");
  const [concepto, setConcepto] = useState("");
  const [ingreso, setIngreso] = useState("");
  const totalIngresos = income.reduce((sum, item) => sum + Number(item.amount), 0);
  const totalGastos = purchases.reduce((sum, item) => sum + Number(item.amount), 0);

  const crearPresupuesto = useMutation({ mutationFn: async () => {
    const { data } = await supabase.auth.getUser(); const uid = data.user?.id; if (!uid) throw new Error("Sin sesión");
    const { error } = await supabase.from("budgets").insert({ user_id: uid, client_name: cliente.trim(), service_name: servicio.trim(), amount: Number(monto) || 0 }); if (error) throw error;
  }, onSuccess: () => { setCliente(""); setServicio(""); setMonto(""); qc.invalidateQueries({ queryKey: ["budgets"] }); toast.success("Presupuesto guardado."); }, onError: () => toast.error("No pudimos guardar el presupuesto.") });
  const crearIngreso = useMutation({ mutationFn: async () => {
    const { data } = await supabase.auth.getUser(); const uid = data.user?.id; if (!uid) throw new Error("Sin sesión");
    const { error } = await supabase.from("income_entries").insert({ user_id: uid, concept: concepto.trim(), amount: Number(ingreso) || 0 }); if (error) throw error;
  }, onSuccess: () => { setConcepto(""); setIngreso(""); qc.invalidateQueries({ queryKey: ["income_entries"] }); toast.success("Ingreso registrado."); }, onError: () => toast.error("No pudimos registrar el ingreso.") });
  const borrar = useMutation({ mutationFn: async ({ table, id }: { table: "budgets" | "income_entries"; id: string }) => { const { error } = await supabase.from(table).delete().eq("id", id); if (error) throw error; return table; }, onSuccess: (table) => qc.invalidateQueries({ queryKey: [table] }) });

  if (!premium) return <div className="space-y-5"><div><h1 className="font-display text-2xl font-bold">Mi negocio</h1><p className="text-sm text-muted-foreground">Convertí tu organización en un emprendimiento rentable.</p></div><div className="tarjeta p-6 text-center"><Crown className="mx-auto size-10 text-rojo" /><h2 className="mt-3 font-display text-xl font-bold">Herramientas Premium</h2><p className="mt-2 text-sm text-muted-foreground">Gestioná clientes, creá presupuestos, registrá ingresos y mirá tu balance junto con los gastos.</p><Button asChild className="mt-5"><Link to="/planes">Activar Premium</Link></Button></div></div>;

  return <div className="space-y-5">
    <div><h1 className="font-display text-2xl font-bold">Mi negocio</h1><p className="text-sm text-muted-foreground">Presupuestos e ingresos para emprender con claridad.</p></div>
    <div className="grid grid-cols-3 gap-3 text-center"><div className="tarjeta p-3"><p className="font-display text-lg font-bold text-verde">{formatMoney(totalIngresos)}</p><p className="text-xs text-muted-foreground">Ingresos</p></div><div className="tarjeta p-3"><p className="font-display text-lg font-bold text-rojo">{formatMoney(totalGastos)}</p><p className="text-xs text-muted-foreground">Gastos</p></div><div className="tarjeta p-3"><p className="font-display text-lg font-bold text-primary">{formatMoney(totalIngresos - totalGastos)}</p><p className="text-xs text-muted-foreground">Balance</p></div></div>
    <Tabs defaultValue="presupuestos"><TabsList className="grid w-full grid-cols-2"><TabsTrigger value="presupuestos">Presupuestos</TabsTrigger><TabsTrigger value="ingresos">Ingresos</TabsTrigger></TabsList>
      <TabsContent value="presupuestos" className="mt-4 space-y-4"><form className="tarjeta space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); crearPresupuesto.mutate(); }}><h2 className="flex items-center gap-2 font-display font-bold"><ReceiptText className="size-5 text-primary" /> Nuevo presupuesto</h2><div className="space-y-2"><Label htmlFor="cliente">Cliente</Label><Input id="cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} required /></div><div className="space-y-2"><Label htmlFor="servicio">Servicio</Label><Input id="servicio" value={servicio} onChange={(e) => setServicio(e.target.value)} placeholder="Limpieza profunda" required /></div><div className="space-y-2"><Label htmlFor="monto">Monto</Label><Input id="monto" type="number" min="0" value={monto} onChange={(e) => setMonto(e.target.value)} required /></div><Button type="submit" className="w-full"><Plus className="size-4" /> Guardar presupuesto</Button></form>{budgets.map((item) => <div key={item.id} className="tarjeta flex items-center gap-3 p-4"><BriefcaseBusiness className="size-5 text-primary" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{item.client_name} · {item.service_name}</p><p className="text-xs text-muted-foreground">{item.status}</p></div><strong>{formatMoney(Number(item.amount))}</strong><Button size="icon" variant="ghost" aria-label="Eliminar presupuesto" onClick={() => borrar.mutate({ table: "budgets", id: item.id })}><Trash2 className="size-4 text-rojo" /></Button></div>)}</TabsContent>
      <TabsContent value="ingresos" className="mt-4 space-y-4"><form className="tarjeta space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); crearIngreso.mutate(); }}><h2 className="flex items-center gap-2 font-display font-bold"><TrendingUp className="size-5 text-verde" /> Registrar ingreso</h2><div className="space-y-2"><Label htmlFor="concepto">Concepto</Label><Input id="concepto" value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Servicio semanal" required /></div><div className="space-y-2"><Label htmlFor="ingreso">Monto cobrado</Label><Input id="ingreso" type="number" min="0" value={ingreso} onChange={(e) => setIngreso(e.target.value)} required /></div><Button type="submit" className="w-full bg-verde text-verde-foreground hover:bg-verde/90"><Plus className="size-4" /> Registrar ingreso</Button></form>{income.map((item) => <div key={item.id} className="tarjeta flex items-center gap-3 p-4"><TrendingUp className="size-5 text-verde" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{item.concept}</p><p className="text-xs text-muted-foreground">{new Date(`${item.received_at}T12:00:00`).toLocaleDateString("es-AR")}</p></div><strong className="text-verde">{formatMoney(Number(item.amount))}</strong><Button size="icon" variant="ghost" aria-label="Eliminar ingreso" onClick={() => borrar.mutate({ table: "income_entries", id: item.id })}><Trash2 className="size-4 text-rojo" /></Button></div>)}</TabsContent>
    </Tabs>
  </div>;
}