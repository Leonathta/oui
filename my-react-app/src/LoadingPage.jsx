import { useCallback, useEffect, useRef, useState } from "react";
import "./LoadingPage.css";

const NOTE_IMGS = [
  "/loading/note-1.png",
  "/loading/note-2.png",
  "/loading/note-3.png",
];

const TRUMPET_IMG = "/loading/trumpet.png";
const MIN_PLAY_MS = 900;
const MIN_PAGE_MS = 1200;

let noteId = 0;

function createNote() {
  const angle = (-20 + Math.random() * 50) * (Math.PI / 180);
  const distance = 85 + Math.random() * 95;

  return {
    id: noteId++,
    img: NOTE_IMGS[Math.floor(Math.random() * NOTE_IMGS.length)],
    size: 26 + Math.random() * 22,
    dx: Math.cos(angle) * distance,
    dy: -Math.abs(Math.sin(angle) * distance) - 20,
    spin: (Math.random() - 0.5) * 48,
    hue: Math.floor(Math.random() * 28),
    drift: (Math.random() - 0.5) * 36,
    duration: 1500 + Math.random() * 800,
    delay: Math.random() * 80,
  };
}

function FloatingNote({ note, onDone }) {
  const ref = useRef(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const { dx, dy, spin, drift, duration, delay } = note;

    const animation = el.animate(
      [
        {
          opacity: 0,
          transform: "translate(0px, 8px) rotate(0deg) scale(0.12)",
        },
        {
          opacity: 0.95,
          transform: `translate(${dx * 0.12}px, ${dy * 0.1}px) rotate(${spin * 0.15}deg) scale(0.75)`,
          offset: 0.1,
        },
        {
          opacity: 1,
          transform: `translate(${dx * 0.38 + drift * 0.4}px, ${dy * 0.38}px) rotate(${spin * 0.45}deg) scale(1.02)`,
          offset: 0.38,
        },
        {
          opacity: 0.75,
          transform: `translate(${dx * 0.72 + drift}px, ${dy * 0.72}px) rotate(${spin * 0.82}deg) scale(0.92)`,
          offset: 0.72,
        },
        {
          opacity: 0,
          transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg) scale(0.48)`,
        },
      ],
      {
        duration,
        delay,
        easing: "cubic-bezier(0.22, 0.68, 0.32, 1)",
        fill: "forwards",
      },
    );

    animation.onfinish = () => onDoneRef.current(note.id);
    return () => animation.cancel();
  }, [note]);

  return (
    <div
      ref={ref}
      className="loading-note"
      style={{
        width: note.size,
        height: note.size,
        marginLeft: -note.size / 2,
        marginTop: -note.size / 2,
        filter: `hue-rotate(${note.hue}deg) drop-shadow(0 1px 4px rgba(0,0,0,0.12))`,
      }}
    >
      <img src={note.img} alt="" draggable={false} />
    </div>
  );
}

export default function LoadingPage({ onComplete }) {
  const [notes, setNotes] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [exiting, setExiting] = useState(false);
  const intervalRef = useRef(null);
  const completedRef = useRef(false);
  const assetsReadyRef = useRef(false);
  const playTimeRef = useRef(0);
  const playStartRef = useRef(null);
  const mountedAtRef = useRef(Date.now());
  const pressingRef = useRef(false);

  const spawnNote = useCallback(() => {
    setNotes((prev) => [...prev.slice(-16), createNote()]);
  }, []);

  const removeNote = useCallback((id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setPlaying(false);
    setExiting(true);
    window.setTimeout(() => onComplete?.(), 520);
  }, [onComplete]);

  const tryFinish = useCallback(() => {
    if (completedRef.current || !assetsReadyRef.current) return;
    if (Date.now() - mountedAtRef.current < MIN_PAGE_MS) return;
    if (playTimeRef.current < MIN_PLAY_MS) return;
    finish();
  }, [finish]);

  const accumulatePlayTime = useCallback(() => {
    if (playStartRef.current) {
      playTimeRef.current += Date.now() - playStartRef.current;
      playStartRef.current = null;
    }
    tryFinish();
  }, [tryFinish]);

  const startPlay = useCallback(
    (event) => {
      event.preventDefault();
      if (completedRef.current || pressingRef.current) return;
      pressingRef.current = true;
      setPlaying(true);
    },
    [],
  );

  const stopPlay = useCallback(() => {
    if (!pressingRef.current) return;
    pressingRef.current = false;
    setPlaying(false);
    accumulatePlayTime();
  }, [accumulatePlayTime]);

  useEffect(() => {
    const assets = [TRUMPET_IMG, ...NOTE_IMGS].map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = resolve;
          img.src = src;
        }),
    );

    Promise.all(assets).then(() => {
      assetsReadyRef.current = true;
      tryFinish();
    });
  }, [tryFinish]);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return undefined;
    }

    playStartRef.current = Date.now();
    spawnNote();
    intervalRef.current = window.setInterval(spawnNote, 300);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (playStartRef.current) {
        playTimeRef.current += Date.now() - playStartRef.current;
        playStartRef.current = null;
      }
    };
  }, [playing, spawnNote]);

  useEffect(() => {
    const onPointerUp = () => stopPlay();
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [stopPlay]);

  return (
    <div className={`loading-page ${exiting ? "loading-page--exit" : ""}`}>
      <div className="loading-content">
        <div
          className="loading-scene"
          onPointerDown={startPlay}
          onPointerUp={stopPlay}
          onPointerLeave={stopPlay}
          onContextMenu={(event) => event.preventDefault()}
        >
          <img
            className={`loading-trumpet ${playing ? "loading-trumpet--playing" : ""}`}
            src={TRUMPET_IMG}
            alt="手绘小号"
            draggable={false}
          />
          <div className="loading-spawn">
            {notes.map((note) => (
              <FloatingNote key={note.id} note={note} onDone={removeNote} />
            ))}
          </div>
        </div>

        <p className="loading-brand">SongNote</p>
        <p className="loading-caption">
          {playing ? "♩ D · A · D · D · A · D ♩" : "长按小号演奏"}
        </p>
      </div>
    </div>
  );
}
