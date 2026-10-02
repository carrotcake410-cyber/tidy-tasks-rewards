import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { ESLOGAN } from "@/lib/superlimpi";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — Superlimpi.app" },
      {
        name: "description",
        content: "Crea tu cuenta o inicia sesión en Superlimpi.app para organizar tu limpieza.",
      },
      { property: "og:title", content: "Entrar — Superlimpi.app" },
      {
        property: "og:description",
        content: "Crea tu cuenta gratis y empieza a organizar la limpieza con superpoderes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nombre, setNombre] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/inicio", replace: true });
    });
  }, [navigate]);

  async function iniciarSesion(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error("No pudimos iniciar sesión: revisa el correo y la contraseña.");
      return;
    }
    navigate({ to: "/inicio", replace: true });
  }

  async function registrarse(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: nombre },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(
        error.message.includes("already")
          ? "Ese correo ya tiene una cuenta. Intenta iniciar sesión."
          : "No pudimos crear la cuenta. Inténtalo de nuevo.",
      );
      return;
    }
    if (data.session) {
      navigate({ to: "/inicio", replace: true });
    } else {
      toast.success("Revisa tu correo para confirmar la cuenta.");
    }
  }

  async function conGoogle() {
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setLoading(false);
      toast.error("No pudimos entrar con Google.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/inicio", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-10">
      <Link to="/" className="flex flex-col items-center gap-2">
        <Marca size={72} eager />
        <span className="font-display text-xl font-bold">
          Superlimpi<span className="text-primary">.app</span>
        </span>
        <span className="text-sm text-muted-foreground">{ESLOGAN}</span>
      </Link>

      <div className="tarjeta mt-8 w-full max-w-md p-6">
        <Tabs defaultValue="entrar">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="entrar">Iniciar sesión</TabsTrigger>
            <TabsTrigger value="crear">Crear cuenta</TabsTrigger>
          </TabsList>

          <TabsContent value="entrar">
            <form onSubmit={iniciarSesion} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Correo</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pass">Contraseña</Label>
                <Input
                  id="pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                Entrar
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="crear">
            <form onSubmit={registrarse} className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Tu nombre</Label>
                <Input
                  id="nombre"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ana"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email2">Correo</Label>
                <Input
                  id="email2"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pass2">Contraseña</Label>
                <Input
                  id="pass2"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-rojo text-rojo-foreground hover:bg-rojo/90"
                disabled={loading}
              >
                Crear mi cuenta
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" />o<span className="h-px flex-1 bg-border" />
        </div>

        <Button variant="outline" className="w-full" onClick={conGoogle} disabled={loading}>
          Continuar con Google
        </Button>
      </div>
    </div>
  );
}
