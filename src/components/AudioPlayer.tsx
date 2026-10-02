import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, SkipForward, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";

export type Pista = { nombre: string; path: string };

type AudioState = {
  pistas: Pista[];
  current: number | null;
  playing: boolean;
  volume: number;
  recargar: () => Promise<void>;
  play: (index: number) => void;
  toggle: () => void;
  next: () => void;
  setVolume: (v: number) => void;
  close: () => void;
};

const AudioContext = createContext<AudioState | null>(null);

export function nombreDePista(path: string) {
  return path.split("/").pop()!.replace(/^\d+-/, "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
}

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [pistas, setPistas] = useState<Pista[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVol] = useState(0.7);
  const pistasRef = useRef<Pista[]>([]);
  const currentRef = useRef<number | null>(null);
  pistasRef.current = pistas;
  currentRef.current = current;

  const recargar = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user?.id;
    if (!uid) return;
    const { data } = await supabase.storage.from("musica").list(uid, { sortBy: { column: "created_at", order: "asc" } });
    setPistas((data ?? []).filter((f) => f.id).map((f) => ({ nombre: nombreDePista(f.name), path: `${uid}/${f.name}` })));
  }, []);

  const playRef = useRef<(i: number) => void>(() => {});
  const play = useCallback(async (index: number) => {
    const audio = audioRef.current;
    const track = pistasRef.current[index];
    if (!audio || !track) return;
    if (currentRef.current !== index || !audio.src) {
      const { data } = await supabase.storage.from("musica").createSignedUrl(track.path, 60 * 60 * 4);
      if (!data?.signedUrl) return;
      audio.src = data.signedUrl;
    }
    setCurrent(index);
    void audio.play();
  }, []);
  playRef.current = play;

  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.7;
    audioRef.current = audio;
    const onEnded = () => {
      const n = pistasRef.current.length;
      if (n) playRef.current(((currentRef.current ?? -1) + 1) % n);
    };
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);
    void recargar();
    return () => {
      audio.pause();
      audio.src = "";
    };
  }, [recargar]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (current == null) void play(0);
      else void audio.play();
    } else audio.pause();
  };
  const next = () => {
    if (pistas.length) void play(((current ?? -1) + 1) % pistas.length);
  };
  const setVolume = (v: number) => {
    setVol(v);
    if (audioRef.current) audioRef.current.volume = v;
  };
  const close = () => {
    audioRef.current?.pause();
    setCurrent(null);
  };

  const pista = current != null ? pistas[current] : undefined;

  return (
    <AudioContext.Provider value={{ pistas, current, playing, volume, recargar, play: (i) => void play(i), toggle, next, setVolume, close }}>
      {children}
      {pista && (
        <div className="fixed inset-x-3 bottom-20 z-30 mx-auto flex max-w-xl items-center gap-2 rounded-lg border bg-card/95 p-2.5 shadow-lg backdrop-blur">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Volume2 className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{pista.nombre}</p>
            <Slider className="mt-1.5 max-w-36" aria-label="Volumen" min={0} max={1} step={0.05} value={[volume]} onValueChange={([v]) => setVolume(v ?? 0)} />
          </div>
          <Button size="icon" aria-label={playing ? "Pausar" : "Reproducir"} onClick={toggle}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
          <Button size="icon" variant="ghost" aria-label="Siguiente pista" onClick={next}><SkipForward className="size-4" /></Button>
          <Button size="icon" variant="ghost" aria-label="Cerrar reproductor" onClick={close}><X className="size-4" /></Button>
        </div>
      )}
    </AudioContext.Provider>
  );
}

export function useAudioPlayer() {
  const value = useContext(AudioContext);
  if (!value) throw new Error("useAudioPlayer debe usarse dentro de AudioPlayerProvider");
  return value;
}
