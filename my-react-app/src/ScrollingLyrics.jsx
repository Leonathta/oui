import { useEffect, useRef } from "react";
import { getActiveLyricIndex } from "./lyrics.js";

export default function ScrollingLyrics({ lines, currentTime, isPlaying }) {
  const viewportRef = useRef(null);
  const activeLineRef = useRef(null);
  const activeIndex = getActiveLyricIndex(lines, currentTime);

  useEffect(() => {
    const viewport = viewportRef.current;
    const activeLine = activeLineRef.current;
    if (!viewport || !activeLine || activeIndex < 0) return;

    const targetTop =
      activeLine.offsetTop - viewport.clientHeight / 2 + activeLine.clientHeight / 2;

    viewport.scrollTo({
      top: Math.max(0, targetTop),
      behavior: isPlaying ? "smooth" : "auto",
    });
  }, [activeIndex, currentTime, isPlaying]);

  if (!lines.length) return null;

  return (
    <section className="snp-lyrics" aria-label="Lyrics">
      <div ref={viewportRef} className="snp-lyrics-viewport">
        <div className="snp-lyrics-scroll">
          {lines.map((line, index) => {
            const isActive = index === activeIndex;
            const isPast = index < activeIndex;

            return (
              <p
                key={`${line.time}-${line.text}`}
                ref={isActive ? activeLineRef : undefined}
                className={`snp-lyric-line${isActive ? " snp-lyric-line--active" : ""}${isPast ? " snp-lyric-line--past" : ""}`}
              >
                {line.text}
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}
