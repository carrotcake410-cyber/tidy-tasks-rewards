import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Check, Crown, Download, Search } from "lucide-react";
import { useProfile } from "@/hooks/useSuperlimpi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authenticated/banco")({
  head: () => ({ meta: [
    { title: "Banco de técnicas — Superlimpi.app" },
    { name: "description", content: "Técnicas, trucos, materiales y plantillas profesionales de limpieza." },
    { property: "og:title", content: "Banco de técnicas — Superlimpi.app" },
    { property: "og:description", content: "Biblioteca profesional Premium de Superlimpi.app." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}), component: Banco,
});

export const TECNICAS = [
  { tema: "Cocina", titulo: "Desengrase por capas", texto: "Retirá residuos secos, aplicá producto de abajo hacia arriba y enjuagá en sentido inverso." },
  { tema: "Cocina", titulo: "Acero sin marcas", texto: "Terminá con microfibra seca siguiendo siempre la veta del acero." },
  { tema: "Baños", titulo: "Desincrustado seguro", texto: "Dale tiempo de contacto al producto y nunca mezcles ácidos con lavandina." },
  { tema: "Baños", titulo: "Código de colores", texto: "Reservá paños rojos para sanitarios y otros colores para el resto del ambiente." },
  { tema: "Pisos", titulo: "Método de doble balde", texto: "Separá la solución limpia del agua de enjuague para evitar redistribuir suciedad." },
  { tema: "Pisos", titulo: "Movimiento en S", texto: "Avanzá hacia la salida con pasadas superpuestas y sin pisar la zona húmeda." },
  { tema: "Productividad", titulo: "Ruta de trabajo", texto: "Prepará una secuencia fija por ambiente para reducir traslados y olvidos." },
  { tema: "Productividad", titulo: "Cierre profesional", texto: "Controlá puntos de contacto, registrá consumos y dejá el equipo listo." },
] as const;

const RECURSOS = [
  { nombre: "Manual de limpieza profesional", href: "/materiales/manual-limpieza-profesional.pdf" },
  { nombre: "Checklist de servicio", href: "/materiales/checklist-servicio.pdf" },
  { nombre: "Plantilla de presupuesto", href: "/materiales/plantilla-presupuesto.pdf" },
];

const PLANTILLAS = ["Hogar", "Oficina", "Hotel", "Comercio"];

function Banco() {
  const { data: profile } = useProfile();
  const premium = profile?.plan === "premium";
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => TECNICAS.filter((item) => `${item.tema} ${item.titulo} ${item.texto}`.toLowerCase().includes(query.toLowerCase())), [query]);
  if (!premium) return <div className="space-y-5"><div><h1 className="font-display text-2xl font-bold">Banco de técnicas y trucos</h1><p className="text-sm text-muted-foreground">Formación aplicada para trabajar con método profesional.</p></div><div className="tarjeta p-6 text-center"><Crown className="mx-auto size-10 text-rojo" /><h2 className="mt-3 font-display text-xl font-bold">Contenido exclusivo Premium</h2><p className="mt-2 text-sm text-muted-foreground">Activá Premium para acceder a técnicas organizadas por tema, PDFs y plantillas profesionales.</p><Button asChild className="mt-5"><Link to="/planes">Ver Premium</Link></Button></div></div>;
  return <div className="space-y-5">
    <div><h1 className="font-display text-2xl font-bold">Banco de técnicas y trucos</h1><p className="text-sm text-muted-foreground">Aprendé por tema y enriquecé tu certificado.</p></div>
    <div className="relative"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar técnica o tema" className="pl-9" /></div>
    <div className="grid gap-3 sm:grid-cols-2">{filtered.map((item) => <article key={item.titulo} className="tarjeta p-4"><span className="text-xs font-bold text-primary">{item.tema.toUpperCase()}</span><h2 className="mt-1 font-display font-bold">{item.titulo}</h2><p className="mt-1 text-sm text-muted-foreground">{item.texto}</p><p className="mt-3 flex items-center gap-1 text-xs font-semibold text-verde"><Check className="size-3.5" /> Incluida en tu formación</p></article>)}</div>
    <section><h2 className="font-display text-lg font-bold">Plantillas por tipo de espacio</h2><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{PLANTILLAS.map((item) => <div key={item} className="rounded-lg border bg-primary-soft p-3 text-center text-sm font-bold text-primary">{item}</div>)}</div></section>
    <section><h2 className="flex items-center gap-2 font-display text-lg font-bold"><BookOpen className="size-5 text-primary" /> Materiales y plantillas</h2><div className="mt-3 grid gap-3">{RECURSOS.map((item) => <a key={item.href} href={item.href} download className="tarjeta flex items-center gap-3 p-4"><Download className="size-5 text-verde" /><span className="flex-1 font-semibold">{item.nombre}</span><span className="text-xs text-muted-foreground">PDF</span></a>)}</div></section>
  </div>;
}