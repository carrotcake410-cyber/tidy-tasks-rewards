import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useProfile, usePurchases, useSupplies } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatMoney } from "@/lib/superlimpi";
import { toast } from "sonner";
import { AlertTriangle, BriefcaseBusiness, Minus, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/gastos")({
  head: () => ({
    meta: [
      { title: "Gastos e insumos — Superlimpi.app" },
      {
        name: "description",
        content: "Inventario de insumos de limpieza y registro de compras con total del mes.",
      },
      { property: "og:title", content: "Gastos e insumos — Superlimpi.app" },
      { property: "og:description", content: "Controla qué tienes y cuánto gastas en limpieza." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Gastos,
});

function Gastos() {
  const qc = useQueryClient();
  const { data: supplies = [] } = useSupplies();
  const { data: purchases = [] } = usePurchases();
  const { data: profile } = useProfile();
  const premium = profile?.plan === "premium";

  const [nombre, setNombre] = useState("");
  const [cantidad, setCantidad] = useState("1");
  const [unidad, setUnidad] = useState("un");
  const [minimo, setMinimo] = useState("1");

  const [producto, setProducto] = useState("");
  const [monto, setMonto] = useState("");
  const [cant, setCant] = useState("1");

  const mes = new Date().toISOString().slice(0, 7);
  const totalMes = purchases
    .filter((p) => String(p.purchased_at).startsWith(mes))
    .reduce((a, p) => a + Number(p.amount), 0);
  const totalGeneral = purchases.reduce((a, p) => a + Number(p.amount), 0);

  const crearInsumo = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("supplies").insert({
        user_id: userData.user!.id,
        name: nombre.trim(),
        quantity: Number(cantidad) || 0,
        unit: unidad.trim() || "un",
        low_stock_threshold: Number(minimo) || 1,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setNombre("");
      setCantidad("1");
      qc.invalidateQueries({ queryKey: ["supplies"] });
      toast.success("Insumo agregado al inventario.");
    },
    onError: () => toast.error("No pudimos agregar el insumo."),
  });

  const ajustar = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const { error } = await supabase
        .from("supplies")
        .update({ quantity: Math.max(0, quantity) })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["supplies"] }),
  });

  const borrarInsumo = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("supplies").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["supplies"] }),
  });

  const registrarCompra = useMutation({
    mutationFn: async () => {
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from("purchases").insert({
        user_id: userData.user!.id,
        item_name: producto.trim(),
        quantity: Number(cant) || 1,
        amount: Number(monto) || 0,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setProducto("");
      setMonto("");
      qc.invalidateQueries({ queryKey: ["purchases"] });
      toast.success("Compra registrada.");
    },
    onError: () => toast.error("No pudimos registrar la compra."),
  });

  const borrarCompra = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("purchases").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["purchases"] }),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Gastos</h1>
        <p className="text-sm text-muted-foreground">
          Inventario de insumos y todas tus compras de limpieza.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-center">
        <div className="tarjeta p-4">
          <p className="font-display text-xl font-bold text-primary">{formatMoney(totalMes)}</p>
          <p className="text-xs text-muted-foreground">Este mes</p>
        </div>
        <div className="tarjeta p-4">
          <p className="font-display text-xl font-bold text-verde">{premium ? formatMoney(totalGeneral) : "Premium"}</p>
          <p className="text-xs text-muted-foreground">Historial detallado</p>
        </div>
      </div>

      <Button asChild variant="secondary" className="w-full"><Link to="/planes"><BriefcaseBusiness className="size-4" /> Pasar a Premium — Desbloquear todo</Link></Button>

      <Tabs defaultValue="inventario">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="inventario">Inventario</TabsTrigger>
          <TabsTrigger value="compras">Compras</TabsTrigger>
        </TabsList>

        <TabsContent value="inventario" className="mt-4 space-y-4">
          <form
            className="tarjeta space-y-3 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (nombre.trim()) crearInsumo.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="ins">Insumo</Label>
              <Input
                id="ins"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Detergente"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-2">
                <Label htmlFor="c">Cantidad</Label>
                <Input
                  id="c"
                  type="number"
                  min={0}
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="u">Unidad</Label>
                <Input id="u" value={unidad} onChange={(e) => setUnidad(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m">Aviso si baja de</Label>
                <Input
                  id="m"
                  type="number"
                  min={0}
                  value={minimo}
                  onChange={(e) => setMinimo(e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" className="w-full">
              <Plus className="size-4" /> Agregar insumo
            </Button>
          </form>

          {supplies.length === 0 && (
            <p className="text-sm text-muted-foreground">Tu inventario está vacío.</p>
          )}
          {supplies.map((s) => {
            const bajo = Number(s.quantity) <= Number(s.low_stock_threshold);
            return (
              <div key={s.id} className="tarjeta flex items-center gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {Number(s.quantity)} {s.unit}
                    {bajo && (
                      <span className="ml-2 inline-flex items-center gap-1 text-rojo">
                        <AlertTriangle className="size-3" /> Reponer
                      </span>
                    )}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Restar"
                  onClick={() => ajustar.mutate({ id: s.id, quantity: Number(s.quantity) - 1 })}
                >
                  <Minus className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  aria-label="Sumar"
                  onClick={() => ajustar.mutate({ id: s.id, quantity: Number(s.quantity) + 1 })}
                >
                  <Plus className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Eliminar insumo"
                  className="text-rojo"
                  onClick={() => borrarInsumo.mutate(s.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="compras" className="mt-4 space-y-4">
          <form
            className="tarjeta space-y-3 p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (producto.trim()) registrarCompra.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="p">Producto comprado</Label>
              <Input
                id="p"
                value={producto}
                onChange={(e) => setProducto(e.target.value)}
                placeholder="Blanqueador 2 L"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="q">Cantidad</Label>
                <Input
                  id="q"
                  type="number"
                  min={1}
                  value={cant}
                  onChange={(e) => setCant(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mo">Monto total</Label>
                <Input
                  id="mo"
                  type="number"
                  min={0}
                  step="0.01"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  placeholder="3500"
                  required
                />
              </div>
            </div>
            <Button type="submit" className="w-full bg-verde text-verde-foreground hover:bg-verde/90">
              Registrar compra
            </Button>
          </form>

          {purchases.length === 0 && (
            <p className="text-sm text-muted-foreground">Todavía no registraste compras.</p>
          )}
           {(premium ? purchases : purchases.filter((p) => String(p.purchased_at).startsWith(mes))).map((p) => (
            <div key={p.id} className="tarjeta flex items-center gap-2 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{p.item_name}</p>
                <p className="text-xs text-muted-foreground">
                  {Number(p.quantity)} un · {String(p.purchased_at)}
                </p>
              </div>
              <span className="font-display font-bold text-primary">
                {formatMoney(Number(p.amount))}
              </span>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Eliminar compra"
                className="text-rojo"
                onClick={() => borrarCompra.mutate(p.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
