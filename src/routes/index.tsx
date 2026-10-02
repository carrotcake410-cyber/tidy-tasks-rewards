import { createFileRoute, Link } from "@tanstack/react-router";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";
import { ESLOGAN, MODULOS_CURSO } from "@/lib/superlimpi";
import {
  Home,
  ListChecks,
  Timer,
  Receipt,
  GraduationCap,
  Trophy,
  Music,
  Star,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Superlimpi.app — Limpieza con Superpoderes" },
      {
        name: "description",
        content:
          "Organizá la limpieza de tu hogar y desbloqueá toda la experiencia con Superlimpi.app Premium.",
      },
      { property: "og:title", content: "Superlimpi.app — Limpieza con Superpoderes" },
      {
        property: "og:description",
        content:
          "Una herramienta útil para tu hogar, con una experiencia Premium extraordinaria.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FUNCIONES = [
  {
    icon: Home,
    titulo: "Tus espacios",
    texto: "Organizá tu hogar gratis y desbloqueá oficina, comercio y hotel con Premium.",
  },
  {
    icon: ListChecks,
    titulo: "Checklist de tareas",
    texto: "Armá la lista por ambiente y marcá lo que ya está hecho.",
  },
  {
    icon: Timer,
    titulo: "Tiempo real vs estimado",
    texto: "Cronómetro integrado para saber cuánto tarda cada tarea de verdad.",
  },
  {
    icon: Receipt,
    titulo: "Gastos e insumos",
    texto: "Inventario básico de artículos de limpieza y control de compras.",
  },
  {
    icon: GraduationCap,
    titulo: "Curso y certificación",
    texto: "Formación completa y Certificación oficial exclusivas de Premium.",
  },
  {
    icon: Trophy,
    titulo: "Puntos y premios",
    texto: "Premium permite crear, editar y canjear recompensas personalizadas.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <Marca size={40} eager />
          <span className="font-display text-lg font-bold text-foreground">
            Superlimpi<span className="text-primary">.app</span>
          </span>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/auth">Entrar</Link>
        </Button>
      </header>

      <section className="relative overflow-hidden">
        <div className="heroico absolute inset-0 -z-10 opacity-95" />
        <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-10 text-center">
          <Marca size={132} eager className="mx-auto drop-shadow-xl" />
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-background/15 px-4 py-1 text-sm font-semibold text-primary-foreground backdrop-blur">
            <Star className="size-4" /> {ESLOGAN}
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight text-primary-foreground sm:text-5xl">
            La limpieza de tu casa o tu negocio,
            <br />
            por fin bajo control
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/85">
             Organizá tu hogar gratis. Desbloqueá todo con Premium.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-rojo text-rojo-foreground hover:bg-rojo/90">
              <Link to="/auth">Crear cuenta gratis</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-background/15"
            >
              <Link to="/auth">Ya tengo cuenta</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16">
        <h2 className="font-display text-2xl font-bold">Todo lo que incluye</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FUNCIONES.map((f) => (
            <div key={f.titulo} className="tarjeta p-5">
              <div className="onda flex size-11 items-center justify-center rounded-xl text-primary-foreground">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold">{f.titulo}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-16">
        <div className="tarjeta overflow-hidden">
          <div className="onda px-6 py-5 text-primary-foreground">
            <p className="flex items-center gap-2 font-display text-lg font-bold">
              <Music className="size-5" /> Superlimpi.app Premium
            </p>
            <p className="text-sm text-primary-foreground/85">
               Cuatro tipos de espacio, widget, música continua, recompensas, biblioteca, curso y Certificación oficial.
            </p>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <div>
               <h3 className="font-display font-bold">Premium: todo desbloqueado</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {MODULOS_CURSO.slice(0, 5).map((m) => (
                  <li key={m.numero}>
                    {m.numero}. {m.titulo}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-verde-soft p-4">
              <h3 className="font-display font-bold text-foreground">Plan Gratuito</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                  Checklist del hogar, cronómetro, recordatorios, gastos, un consejo diario y felicitaciones al completar tareas.
              </p>
              <Button asChild className="mt-4 w-full">
                <Link to="/auth">Empezar ahora</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <p className="mx-auto mb-16 max-w-5xl px-5 text-center font-display font-bold text-primary">Versión Profesional · Próximamente</p>

      <footer className="border-t px-5 py-8 text-center text-sm text-muted-foreground">
        Superlimpi.app — {ESLOGAN}
      </footer>
    </div>
  );
}
