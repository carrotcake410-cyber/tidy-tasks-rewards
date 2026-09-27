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
          "Organizá la limpieza de tu hogar, oficina, comercio u hotel: ambientes, checklist, cronómetro, gastos de insumos, curso con certificado y recompensas.",
      },
      { property: "og:title", content: "Superlimpi.app — Limpieza con Superpoderes" },
      {
        property: "og:description",
        content:
          "Tareas, tiempos, gastos, curso y premios en una sola app. Creá tu cuenta gratis.",
      },
    ],
  }),
  component: Landing,
});

const FUNCIONES = [
  {
    icon: Home,
    titulo: "Tus espacios",
    texto: "Hogar, oficina, comercio u hotel. Editá los ambientes de cada uno.",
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
    texto: "Inventario de productos y registro de compras con totales del mes.",
  },
  {
    icon: GraduationCap,
    titulo: "Curso en 5 módulos",
    texto: "Técnicas profesionales y certificado al terminar.",
  },
  {
    icon: Trophy,
    titulo: "Puntos y premios",
    texto: "Ganás puntos por tarea y vos elegís los premios que querés canjear.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <Marca size={40} eager />
          <span className="font-display text-lg font-800 font-bold text-foreground">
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
            Ambientes, tareas, tiempos, gastos y recompensas en una sola app pensada para el día
            a día.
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
              <Music className="size-5" /> Superlimpi Premium
            </p>
            <p className="text-sm text-primary-foreground/85">
              Música para limpiar, consejos de experto, widget de tareas del día y recompensas
              editables.
            </p>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <div>
              <h3 className="font-display font-bold">Curso incluido</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                {MODULOS_CURSO.map((m) => (
                  <li key={m.numero}>
                    {m.numero}. {m.titulo}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-verde-soft p-4">
              <h3 className="font-display font-bold text-foreground">Plan Gratuito</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Espacios, tareas, cronómetro, gastos y curso. Sin costo y para siempre.
              </p>
              <Button asChild className="mt-4 w-full">
                <Link to="/auth">Empezar ahora</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t px-5 py-8 text-center text-sm text-muted-foreground">
        Superlimpi.app — {ESLOGAN}
      </footer>
    </div>
  );
}
