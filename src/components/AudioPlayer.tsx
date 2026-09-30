import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export const PISTAS = [
  { nombre: "Turbo Limpieza", bpm: 128, duracion: "48 s", src: "/audio/turbo-limpieza.wav" },
  { nombre: "Mañana Fresca", bpm: 104, duracion: "48 s", src: "/audio/manana-fresca.wav" },
  { nombre: "Modo Héroe", bpm: 140, duracion: "48 s", src: "/audio/modo-heroe.wav" },
  { nombre: "Calma y Orden", bpm: 88, duracion: "48 s", src: "/audio/calma-y-orden.wav" },
] as const;

type AudioState = {
  current: number | null;
  playing: boolean;
  play: (index: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  close: () => void;
};

const AudioContext = createContext<AudioState | null>(null);

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = false;
    audio.preload = "auto";
    audio.volume = 0.55;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = "";
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => {
      setCurrent((active) => {
        const next = active == null ? 0 : (active + 1) % PISTAS.length;
        const track = PISTAS[next];
        if (!track) return active;
        audio.src = track.src;
        void audio.play();
        return next;
      });
    };
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);
    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
    };
  }, []);

  const play = (index: number) => {
    const audio = audioRef.current;
    const track = PISTAS[index];
    if (!audio || !track) return;
    if (current !== index) audio.src = track.src;
    setCurrent(index);
    void audio.play();
  };
  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (current == null) play(0);
      else void audio.play();
    } else audio.pause();
  };
  const move = (step: number) => {
    const next = ((current ?? 0) + step + PISTAS.length) % PISTAS.length;
    play(next);
  };
  const close = () => {
    audioRef.current?.pause();
    setCurrent(null);
  };

  return (
    <AudioContext.Provider
      value={{ current, playing, play, toggle, next: () => move(1), previous: () => move(-1), close }}
    >
      {children}
      {current != null && PISTAS[current] && (
        <div className="fixed inset-x-3 bottom-20 z-30 mx-auto flex max-w-xl items-center gap-2 rounded-lg border bg-card/95 p-2.5 shadow-lg backdrop-blur">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Volume2 className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{PISTAS[current]?.nombre}</p>
            <p className="text-xs text-muted-foreground">{playing ? "Reproduciendo en toda la app" : "En pausa"}</p>
          </div>
          <Button size="icon" variant="ghost" aria-label="Pista anterior" onClick={() => move(-1)}><SkipBack className="size-4" /></Button>
          <Button size="icon" aria-label={playing ? "Pausar" : "Reproducir"} onClick={toggle}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</Button>
          <Button size="icon" variant="ghost" aria-label="Pista siguiente" onClick={() => move(1)}><SkipForward className="size-4" /></Button>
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