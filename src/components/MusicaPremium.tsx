import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Music, Pause, Play, SkipForward, Trash2, Upload, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useAudioPlayer } from "@/components/AudioPlayer";

export function embedDe(url: string): { service: "spotify" | "youtube"; src: string } | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.endsWith("spotify.com")) {
      const m = u.pathname.match(/(playlist|album|track|artist|episode|show)\/([A-Za-z0-9]+)/);
      return m ? { service: "spotify", src: `https://open.spotify.com/embed/${m[1]}/${m[2]}` } : null;
    }
    if (/(youtube\.com|youtu\.be)$/.test(u.hostname)) {
      const list = u.searchParams.get("list");
      if (list) return { service: "youtube", src: `https://www.youtube.com/embed/videoseries?list=${list}` };
      const v = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v");
      return v ? { service: "youtube", src: `https://www.youtube.com/embed/${v}` } : null;
    }
  } catch { /* enlace inválido */ }
  return null;
}

export function MusicaPremium({ premium }: { premium: boolean }) {
  const player = useAudioPlayer();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [enlace, setEnlace] = useState("");
  const [subiendo, setSubiendo] = useState(false);

  const { data: links = [] } = useQuery({
    queryKey: ["music_links"],
    enabled: premium,
    queryFn: async () => {
      const { data, error } = await supabase.from("music_links").select("id, service, url").order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  const agregar = useMutation({
    mutationFn: async () => {
      const e = embedDe(enlace);
      if (!e) throw new Error("Enlace no válido");
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase.from("music_links").insert({ user_id: u.user!.id, service: e.service, url: enlace.trim() });
      if (error) throw error;
    },
    onSuccess: () => { setEnlace(""); qc.invalidateQueries({ queryKey: ["music_links"] }); toast.success("Lista conectada."); },
    onError: () => toast.error("Pega un enlace válido de Spotify o YouTube Music."),
  });

  const quitarLink = async (id: string) => {
    await supabase.from("music_links").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["music_links"] });
  };

  const subir = async (files: FileList | null) => {
    if (!files?.length) return;
    setSubiendo(true);
    const { data: u } = await supabase.auth.getUser();
    let ok = 0;
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("audio/")) continue;
      const limpio = f.name.replace(/[^\w.\-]+/g, "_");
      const { error } = await supabase.storage.from("musica").upload(`${u.user!.id}/${Date.now()}-${limpio}`, f, { contentType: f.type });
      if (!error) ok++;
    }
    setSubiendo(false);
    if (fileRef.current) fileRef.current.value = "";
    await player.recargar();
    ok ? toast.success(`${ok} pista${ok > 1 ? "s" : ""} subida${ok > 1 ? "s" : ""}.`) : toast.error("No pudimos subir esos archivos.");
  };

  const borrarPista = async (path: string) => {
    if (player.pistas[player.current ?? -1]?.path === path) player.close();
    await supabase.storage.from("musica").remove([path]);
    await player.recargar();
  };

  const header = <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-display text-lg font-bold"><Music className="size-5 text-primary" /> Tu música con energía</h2></div>;

  if (!premium) return <section className="space-y-3">{header}<div className="tarjeta p-5 text-center font-display font-bold text-primary">🎵 Activa Premium para limpiar con tu ritmo</div></section>;

  return <section className="space-y-3">
    {header}
    <ul className="space-y-1 rounded-lg bg-primary-soft p-4 text-sm"><li>• <strong>Conectar Spotify / YouTube Music</strong> → tu música, con sus controles</li><li>• <strong>Subir mi música</strong> → suena todo el recorrido dentro de la app</li></ul>

    <div className="tarjeta space-y-3 p-5">
      <p className="font-display font-bold">Conectar Spotify o YouTube Music</p>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); agregar.mutate(); }}>
        <Input placeholder="Pega el enlace de tu lista o canción" value={enlace} onChange={(e) => setEnlace(e.target.value)} />
        <Button type="submit" disabled={!enlace || agregar.isPending}>Conectar</Button>
      </form>
      <p className="text-xs text-muted-foreground">Reproduce desde tu cuenta — usa los controles del servicio para avanzar, pausar y ajustar volumen</p>
      {links.map((l) => { const e = embedDe(l.url); return e && <div key={l.id} className="space-y-1">
        <div className="flex items-center justify-between text-xs font-semibold"><span>{l.service === "spotify" ? "Spotify" : "YouTube Music"}</span><Button size="icon" variant="ghost" aria-label="Quitar lista" onClick={() => quitarLink(l.id)}><Trash2 className="size-4" /></Button></div>
        <iframe title={l.url} src={e.src} className="w-full rounded-lg border-0" height={e.service === "spotify" ? 152 : 220} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
      </div>; })}
    </div>

    <div className="tarjeta space-y-3 p-5">
      <div className="flex items-center justify-between"><div><p className="font-display font-bold">Subir mi música</p><p className="text-xs text-muted-foreground">Música de fondo en toda la app, sin cortes, sin salir de Superlimpi.app ✨</p></div><Button size="sm" variant="secondary" disabled={subiendo} onClick={() => fileRef.current?.click()}><Upload className="size-4" /> {subiendo ? "Subiendo…" : "Subir"}</Button></div>
      <input ref={fileRef} type="file" accept="audio/*" multiple hidden onChange={(e) => subir(e.target.files)} />
      {player.pistas.length === 0 ? <p className="text-sm text-muted-foreground">Sube tus archivos de audio o tu lista completa (puedes elegir varios a la vez: MP3, M4A, WAV…).</p> : <>
        <div className="flex items-center gap-2 rounded-lg bg-primary-soft p-2">
          <Button size="icon" aria-label={player.playing ? "Pausar" : "Reproducir"} onClick={player.toggle}>{player.playing ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
          <Button size="icon" variant="ghost" aria-label="Siguiente pista" onClick={player.next}><SkipForward className="size-4" /></Button>
          <Volume2 className="ml-2 size-4 text-primary" />
          <Slider aria-label="Volumen" className="flex-1" min={0} max={1} step={0.05} value={[player.volume]} onValueChange={([v]) => player.setVolume(v ?? 0)} />
        </div>
        <ul className="space-y-2">{player.pistas.map((p, i) => <li key={p.path} className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
          <span className="min-w-0 flex-1 truncate font-semibold">{p.nombre}</span>
          <Button size="sm" variant="secondary" onClick={() => player.current === i ? player.toggle() : player.play(i)}>{player.current === i && player.playing ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
          <Button size="icon" variant="ghost" aria-label="Eliminar pista" onClick={() => borrarPista(p.path)}><Trash2 className="size-4" /></Button>
        </li>)}</ul>
      </>}
    </div>
  </section>;
}
