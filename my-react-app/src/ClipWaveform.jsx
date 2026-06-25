import { useCallback, useEffect, useRef, useState } from "react";

const BAR_COUNT = 180;
const MIN_CLIP_SECONDS = 3;
const HANDLE_PX = 10;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function buildPeaks(channelData, buckets) {
  const blockSize = Math.floor(channelData.length / buckets) || 1;
  const peaks = new Float32Array(buckets);

  for (let i = 0; i < buckets; i += 1) {
    const start = i * blockSize;
    const end = Math.min(start + blockSize, channelData.length);
    let peak = 0;
    for (let j = start; j < end; j += 1) {
      const amp = Math.abs(channelData[j]);
      if (amp > peak) peak = amp;
    }
    peaks[i] = peak;
  }

  let maxPeak = 0.001;
  for (let i = 0; i < peaks.length; i += 1) {
    if (peaks[i] > maxPeak) maxPeak = peaks[i];
  }
  for (let i = 0; i < buckets; i += 1) {
    peaks[i] /= maxPeak;
  }

  return peaks;
}

export default function ClipWaveform({
  audioSrc,
  duration,
  clipStart,
  clipEnd,
  onClipChange,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const peaksRef = useRef(null);
  const dragRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!audioSrc) {
      peaksRef.current = null;
      setLoading(false);
      setError("暂无音频");
      return undefined;
    }

    let cancelled = false;
    const audioContext = new AudioContext();

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(audioSrc);
        const buffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(buffer.slice(0));
        if (cancelled) return;
        peaksRef.current = buildPeaks(audioBuffer.getChannelData(0), BAR_COUNT);
        setLoading(false);
      } catch {
        if (!cancelled) {
          peaksRef.current = null;
          setError("波形加载失败");
          setLoading(false);
        }
      } finally {
        audioContext.close().catch(() => {});
      }
    };

    load();

    return () => {
      cancelled = true;
      audioContext.close().catch(() => {});
    };
  }, [audioSrc]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const peaks = peaksRef.current;
    if (!canvas || !wrap || !peaks || duration <= 0) return;

    const width = wrap.clientWidth;
    const height = wrap.clientHeight;
    if (width <= 0 || height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const mid = height / 2;
    const barWidth = width / peaks.length;
    const startX = (clipStart / duration) * width;
    const endX = (clipEnd / duration) * width;

    ctx.fillStyle = "rgba(26, 26, 26, 0.14)";
    for (let i = 0; i < peaks.length; i += 1) {
      const barHeight = Math.max(2, peaks[i] * (height * 0.78));
      const x = i * barWidth + barWidth * 0.18;
      const w = Math.max(1.5, barWidth * 0.64);
      ctx.fillRect(x, mid - barHeight / 2, w, barHeight);
    }

    ctx.fillStyle = "rgba(184, 106, 45, 0.18)";
    ctx.fillRect(startX, 0, Math.max(0, endX - startX), height);

    ctx.fillStyle = "rgba(184, 106, 45, 0.55)";
    for (let i = 0; i < peaks.length; i += 1) {
      const t = (i / peaks.length) * duration;
      if (t < clipStart || t > clipEnd) continue;
      const barHeight = Math.max(2, peaks[i] * (height * 0.78));
      const x = i * barWidth + barWidth * 0.18;
      const w = Math.max(1.5, barWidth * 0.64);
      ctx.fillRect(x, mid - barHeight / 2, w, barHeight);
    }

    ctx.fillStyle = "#b86a2d";
    ctx.fillRect(startX - 1, 0, 2, height);
    ctx.fillRect(endX - 1, 0, 2, height);

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#b86a2d";
    ctx.lineWidth = 2;
    [startX, endX].forEach((x) => {
      ctx.beginPath();
      ctx.arc(x, mid, HANDLE_PX / 2 + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }, [clipEnd, clipStart, duration]);

  useEffect(() => {
    draw();
  }, [draw, loading]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const observer = new ResizeObserver(() => draw());
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [draw]);

  const timeFromClientX = useCallback(
    (clientX) => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect || duration <= 0) return 0;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      return ratio * duration;
    },
    [duration],
  );

  const beginDrag = useCallback(
    (clientX) => {
      if (duration <= 0) return;
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect) return;
      const startX = (clipStart / duration) * rect.width;
      const endX = (clipEnd / duration) * rect.width;
      const x = clientX - rect.left;

      if (Math.abs(x - startX) <= HANDLE_PX + 4) {
        dragRef.current = { mode: "start", anchor: clipEnd };
      } else if (Math.abs(x - endX) <= HANDLE_PX + 4) {
        dragRef.current = { mode: "end", anchor: clipStart };
      } else if (x > startX && x < endX) {
        dragRef.current = {
          mode: "move",
          offset: timeFromClientX(clientX) - clipStart,
          length: clipEnd - clipStart,
        };
      } else {
        const length = clipEnd - clipStart;
        const nextStart = clamp(timeFromClientX(clientX) - length / 2, 0, duration - length);
        onClipChange({ start: nextStart, end: nextStart + length });
      }
    },
    [clipEnd, clipStart, duration, onClipChange, timeFromClientX],
  );

  const moveDrag = useCallback(
    (clientX) => {
      const drag = dragRef.current;
      if (!drag || duration <= 0) return;
      const time = timeFromClientX(clientX);

      if (drag.mode === "start") {
        const nextStart = clamp(time, 0, drag.anchor - MIN_CLIP_SECONDS);
        onClipChange({ start: nextStart, end: drag.anchor });
      } else if (drag.mode === "end") {
        const nextEnd = clamp(time, drag.anchor + MIN_CLIP_SECONDS, duration);
        onClipChange({ start: drag.anchor, end: nextEnd });
      } else if (drag.mode === "move") {
        const length = drag.length;
        const nextStart = clamp(time - drag.offset, 0, duration - length);
        onClipChange({ start: nextStart, end: nextStart + length });
      }
    },
    [duration, onClipChange, timeFromClientX],
  );

  const onPointerDown = (event) => {
    event.preventDefault();
    wrapRef.current?.setPointerCapture(event.pointerId);
    beginDrag(event.clientX);
  };

  const onPointerMove = (event) => {
    if (!dragRef.current) return;
    moveDrag(event.clientX);
  };

  const onPointerUp = (event) => {
    dragRef.current = null;
    if (wrapRef.current?.hasPointerCapture(event.pointerId)) {
      wrapRef.current.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="snp-clip-waveform">
      <div
        ref={wrapRef}
        className={`snp-clip-waveform-stage${loading ? " snp-clip-waveform-stage--loading" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="presentation"
      >
        <canvas ref={canvasRef} className="snp-clip-waveform-canvas" aria-hidden="true" />
        {loading && <span className="snp-clip-waveform-status">加载波形…</span>}
        {!loading && error && <span className="snp-clip-waveform-status">{error}</span>}
      </div>
      <div className="snp-clip-waveform-scale">
        <span>0:00</span>
        <span>{formatShort(duration)}</span>
      </div>
    </div>
  );
}

function formatShort(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
