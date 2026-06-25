import { useEffect, useState, useRef } from "react";
import trumpetImg from "@/imports/image-3.png";
import note1Img from "@/imports/image.png";
import note2Img from "@/imports/image-1.png";
import note3Img from "@/imports/image-2.png";
import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";

const NOTE_IMGS = [note1Img, note2Img, note3Img];

interface Note {
  id: number;
  img: string;
  size: number;
  dx: number;   // final x offset from spawn
  dy: number;   // final y offset from spawn (negative = up)
  spin: number;
  hue: number;
}

let noteId = 0;

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const spawnNote = () => {
    const newNote: Note = {
      id: noteId++,
      img: NOTE_IMGS[Math.floor(Math.random() * NOTE_IMGS.length)],
      size: 30 + Math.random() * 22,
      dx: 10 + Math.random() * 70,           // fly right
      dy: -(50 + Math.random() * 120),        // fly up
      spin: (Math.random() - 0.4) * 50,
      hue: Math.floor(Math.random() * 360),
    };
    setNotes((prev) => [...prev.slice(-14), newNote]);
  };

  const startPlay = () => setPlaying(true);
  const stopPlay = () => setPlaying(false);

  useEffect(() => {
    if (playing) {
      spawnNote();
      intervalRef.current = setInterval(spawnNote, 360);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing]);

  const removeNote = (id: number) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="size-full flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-6 select-none">

        {/* Scene container — trumpet fills it, notes spawn from top-right (bell) */}
        <div
          className="relative cursor-pointer"
          style={{ width: 260, height: 260 }}
          onMouseDown={startPlay}
          onMouseUp={stopPlay}
          onMouseLeave={stopPlay}
          onTouchStart={(e) => { e.preventDefault(); startPlay(); }}
          onTouchEnd={stopPlay}
        >
          {/* Trumpet image */}
          <ImageWithFallback
            src={trumpetImg}
            alt="手绘小号"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              transition: "transform 0.25s ease, filter 0.35s ease",
              transform: playing ? "scale(1.05)" : "scale(1)",
              filter: playing
                ? "drop-shadow(0 0 14px #f59e0baa)"
                : "drop-shadow(0 2px 6px rgba(0,0,0,0.12))",
            }}
          />

          {/* Spawn anchor — top-right corner where the bell mouth is */}
          <div
            style={{
              position: "absolute",
              top: 18,
              right: 12,
              width: 0,
              height: 0,
            }}
          >
            {notes.map((note) => (
              <FloatingNote key={note.id} note={note} onDone={removeNote} />
            ))}
          </div>
        </div>

        {/* Label */}
        <p
          className="text-xs tracking-widest"
          style={{ color: "rgba(0,0,0,0.3)", letterSpacing: "0.22em", fontFamily: "sans-serif" }}
        >
          {playing ? "♩ D · A · D · D · A · D ♩" : "长按小号演奏"}
        </p>
      </div>
    </div>
  );
}

/* ── Floating Note ── */
function FloatingNote({ note, onDone }: { note: Note; onDone: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mx = note.dx;
    const my = note.dy;

    el.animate(
      [
        {
          opacity: 0,
          transform: `translate(0px, 0px) rotate(0deg) scale(0.2)`,
        },
        {
          opacity: 1,
          transform: `translate(${mx * 0.25}px, ${my * 0.25}px) rotate(${note.spin * 0.3}deg) scale(1.05)`,
          offset: 0.2,
        },
        {
          opacity: 0.85,
          transform: `translate(${mx * 0.65}px, ${my * 0.65}px) rotate(${note.spin * 0.7}deg) scale(1)`,
          offset: 0.65,
        },
        {
          opacity: 0,
          transform: `translate(${mx}px, ${my}px) rotate(${note.spin}deg) scale(0.55)`,
        },
      ],
      { duration: 1800, easing: "cubic-bezier(0.2, 0.8, 0.4, 1)", fill: "forwards" }
    ).onfinish = () => onDone(note.id);
  }, []);

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: note.size,
        height: note.size,
        marginLeft: -note.size / 2,
        marginTop: -note.size / 2,
        pointerEvents: "none",
        willChange: "transform, opacity",
        filter: `hue-rotate(${note.hue}deg) drop-shadow(0 0 6px rgba(0,0,0,0.15))`,
      }}
    >
      <ImageWithFallback
        src={note.img}
        alt="music note"
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </div>
  );
}
