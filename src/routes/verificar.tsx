import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Award, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { Marca } from "@/components/Marca";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyCertificate } from "@/lib/certificate.functions";

export const Route = createFileRoute("/verificar")({
  head: () => ({ meta: [
    { title: "Verificar certificado — Superlimpi.app" },
    { name: "description", content: "Comprobá la autenticidad de un certificado emitido por Superlimpi.app." },
    { property: "og:title", content: "Verificar certificado — Superlimpi.app" },
    { property: "og:description", content: "Consulta pública de certificados de Superlimpi.app." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ]}),
  component: Verificar,
});

function Verificar() {
  const verify = useServerFn(verifyCertificate);
  const [code, setCode] = useState("");
  const [result, setResult] = useState<Awaited<ReturnType<typeof verifyCertificate>> | null | undefined>();
  const [loading, setLoading] = useState(false);
  return <main className="min-h-screen bg-background px-4 py-10">
    <div className="mx-auto max-w-xl">
      <div className="mb-8 flex items-center justify-center gap-3"><Marca size={52} eager /><span className="font-display text-2xl font-bold">Superlimpi.app</span></div>
      <div className="tarjeta p-6">
        <ShieldCheck className="size-10 text-primary" />
        <h1 className="mt-3 font-display text-2xl font-bold">Verificar certificado</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ingresá el código impreso en el certificado.</p>
        <form className="mt-5 space-y-3" onSubmit={async (event) => { event.preventDefault(); setLoading(true); try { setResult(await verify({ data: { code } })); } finally { setLoading(false); } }}>
          <Label htmlFor="code">Código de verificación</Label>
          <div className="flex gap-2"><Input id="code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="SL-XXXXXXXXXXXX" required /><Button type="submit" disabled={loading}><Search className="size-4" /> Verificar</Button></div>
        </form>
      </div>
      {result && <div className="mt-5 tarjeta overflow-hidden">
        <div className="heroico p-6 text-primary-foreground"><CheckCircle2 className="size-8" /><p className="mt-2 text-sm font-bold">CERTIFICADO AUTÉNTICO</p><h2 className="mt-1 font-display text-2xl font-bold">{result.display_name}</h2><p>{result.specialty}</p></div>
        <div className="p-6 text-sm"><p className="font-semibold">Código: {result.verification_code}</p><p className="text-muted-foreground">Emitido el {new Date(result.issued_at).toLocaleDateString("es-AR")}</p>{result.learned_techniques.length > 0 && <><p className="mt-4 flex items-center gap-2 font-bold"><Award className="size-4 text-rojo" /> Técnicas acreditadas</p><ul className="mt-2 list-disc pl-5 text-muted-foreground">{result.learned_techniques.map((item) => <li key={item}>{item}</li>)}</ul></>}</div>
      </div>}
      {result === null && <p className="mt-5 rounded-lg bg-rojo-soft p-4 text-sm text-rojo">No encontramos un certificado válido con ese código.</p>}
    </div>
  </main>;
}