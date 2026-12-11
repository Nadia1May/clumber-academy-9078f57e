import { useRef, useState } from "react";
import { Pause, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LessonAudio({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const label = playing ? "Pause recording" : "Play recording";
  const toggle = async () => {
    const player = audio.current;
    if (!player) return;
    setError(false);
    if (!player.paused) {
      player.pause();
      return;
    }
    try {
      document.querySelectorAll("audio[data-lesson-audio]").forEach((other) => {
        if (other instanceof HTMLAudioElement && other !== player) other.pause();
      });
      await player.play();
    } catch {
      setPlaying(false);
      setError(true);
    }
  };
  return (
    <span className="float-right mb-2 ml-3 inline-flex flex-col items-end gap-2">
      <Button type="button" size="icon" className="size-9 rounded-full" title={label} aria-label={label} aria-pressed={playing} onClick={(event) => { event.stopPropagation(); void toggle(); }}>
        {playing ? <Pause aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
      </Button>
      <audio key={src} ref={audio} src={src} preload="none" data-lesson-audio onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onError={() => { setPlaying(false); setError(true); }} />
      {error && <span role="status" className="max-w-48 text-sm text-secondary">Recording unavailable. Please try again.</span>}
    </span>
  );
}