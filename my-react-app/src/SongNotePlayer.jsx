import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEMO_SONGS } from "./songs.js";
import { getThemeClass } from "./playerThemes.js";
import ClipWaveform from "./ClipWaveform.jsx";
import ClipDestinationPicker from "./ClipDestinationPicker.jsx";
import ScrollingLyrics from "./ScrollingLyrics.jsx";
import { getLyricsForSong } from "./lyrics.js";
import {
  CrimsonActionCluster,
  IconPauseCircle,
  IconPlayCircle,
  IconSkipNext,
  IconSkipPrevious,
} from "./CrimsonTheme.jsx";
import "./CrimsonTheme.css";
import "./SongNotePlayer.themes.css";
import "./SongNotePlayer.css";

const TAG_TAXONOMY = {
  Rhythm: ["laid-back groove", "syncopation", "swing feel"],
  Harmony: ["unexpected chord change", "minor-major ambiguity"],
  Timbre: ["warm brass", "soft tape texture", "brushed drums"],
  Mood: ["nostalgic", "cinematic", "solemn"],
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function IconBack() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}

function IconShare() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7" />
      <path d="M12 16V4" />
      <path d="M8 8l4-4 4 4" />
    </svg>
  );
}

function IconMore() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function CassetteReel({ side, isPlaying }) {
  const isLeft = side === "left";
  return (
    <div className={`snp-reel snp-reel--${side}`}>
      <div className={`snp-reel-tape ${isLeft ? "snp-reel-tape--full" : "snp-reel-tape--empty"}`} />
      <div className={`snp-reel-gear ${isPlaying ? "snp-reel-gear--spinning" : ""}`}>
        <div className="snp-reel-tooth snp-reel-tooth--1" />
        <div className="snp-reel-tooth snp-reel-tooth--2" />
        <div className="snp-reel-tooth snp-reel-tooth--3" />
        <div className="snp-reel-tooth snp-reel-tooth--4" />
        <div className="snp-reel-tooth snp-reel-tooth--5" />
        <div className="snp-reel-tooth snp-reel-tooth--6" />
        <div className="snp-reel-hub" />
      </div>
    </div>
  );
}

function CassetteTape({ track, isPlaying }) {
  const titleUpper = track.title.toUpperCase();
  const artistUpper = track.artist.toUpperCase();

  return (
    <div className="snp-cassette-stage">
      <div className="snp-cassette">
        <div className="snp-cassette-screw snp-cassette-screw--tl" />
        <div className="snp-cassette-screw snp-cassette-screw--tr" />
        <div className="snp-cassette-screw snp-cassette-screw--bl" />
        <div className="snp-cassette-screw snp-cassette-screw--br" />

        <div className="snp-cassette-label">
          <div className="snp-label-header">
            <div className="snp-label-col snp-label-col--left">
              <div className="snp-label-logo" aria-hidden="true">
                <span>SN</span>
              </div>
              <span className="snp-label-company">A SongNote Audio Release</span>
            </div>

            <div className="snp-label-col snp-label-col--center">
              <p className="snp-label-title">SONGNOTE</p>
              <p className="snp-label-subtitle">{titleUpper}</p>
              <p className="snp-label-artist">{artistUpper}</p>
            </div>

            <div className="snp-label-col snp-label-col--right">
              <div className="snp-label-badge">{track.badge}</div>
              <span className="snp-label-side-num">A</span>
              <span className="snp-label-stereo">Stéréo</span>
            </div>
          </div>

          <div className="snp-cassette-window">
            <div className="snp-window-frame">
              <CassetteReel side="left" isPlaying={isPlaying} />
              <div className="snp-window-center">
                <div className="snp-tape-sight" />
                <div className="snp-tape-scale">
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>
              </div>
              <CassetteReel side="right" isPlaying={isPlaying} />
            </div>
          </div>

          <div className="snp-label-legal">
            <p>
              All rights of the producer and of the owner of the recorded work reserved.
              Unauthorized duplication of this tape is prohibited.
            </p>
            <span className="snp-label-copyright">© 1976 SONGNOTE · CAT. {track.catalogNo}</span>
          </div>
        </div>

        <div className="snp-cassette-bottom">
          <div className="snp-bottom-well">
            <div className="snp-mech-hole snp-mech-hole--lg" />
            <div className="snp-mech-hole snp-mech-hole--sm" />
            <div className="snp-mech-hole snp-mech-hole--sm" />
            <div className="snp-mech-hole snp-mech-hole--lg" />
          </div>
        </div>
      </div>
    </div>
  );
}

function BottomSheet({ title, open, onClose, children }) {
  if (!open) return null;

  return (
    <div className="snp-sheet-overlay" onClick={onClose} role="presentation">
      <div
        className="snp-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="snp-sheet-handle" />
        <div className="snp-sheet-header">
          <h3>{title}</h3>
          <button type="button" className="snp-sheet-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="snp-sheet-body">{children}</div>
      </div>
    </div>
  );
}

export default function SongNotePlayer({ notes = [], onCreateNotePage, onBack, onGoToNotebook }) {
  const [songIndex, setSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeSheet, setActiveSheet] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);
  const audioRef = useRef(null);
  const simRafRef = useRef(null);
  const simLastTickRef = useRef(null);
  const progressTrackRef = useRef(null);
  const isDraggingRef = useRef(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [clipStart, setClipStart] = useState(0);
  const [clipEnd, setClipEnd] = useState(0);
  const [clipDestination, setClipDestination] = useState({
    noteId: "",
    notebookTitle: "",
    noteTitle: "",
  });

  const song = DEMO_SONGS[songIndex];
  const themeClass = getThemeClass(song.theme);
  const hasAudio = Boolean(song.audioSrc);
  const effectiveDuration = hasAudio && duration > 0 ? duration : 218;
  const progress = effectiveDuration > 0 ? (currentTime / effectiveDuration) * 100 : 0;
  const lyrics = useMemo(() => getLyricsForSong(song.id), [song.id]);

  useEffect(() => {
    setClipStart(song.clipStart);
    setClipEnd(song.clipEnd);
    setClipDestination({
      noteId: song.notebookId,
      notebookTitle: song.notebookTitle,
      noteTitle: song.noteTitle,
    });
  }, [song.clipStart, song.clipEnd, song.notebookId, song.notebookTitle, song.noteTitle, songIndex]);

  const handleDestinationChange = useCallback((destination) => {
    setClipDestination(destination);
  }, []);

  const openClipSheet = useCallback(() => {
    const clipLength = Math.max(3, song.clipEnd - song.clipStart);
    let start = currentTime;
    let end = start + clipLength;
    if (end > effectiveDuration) {
      end = effectiveDuration;
      start = Math.max(0, end - clipLength);
    }
    setClipStart(start);
    setClipEnd(end);
    setActiveSheet("clip");
  }, [currentTime, effectiveDuration, song.clipEnd, song.clipStart]);

  const seekTo = useCallback(
    (time) => {
      const clamped = Math.max(0, Math.min(time, effectiveDuration));
      setCurrentTime(clamped);
      if (hasAudio && audioRef.current) {
        audioRef.current.currentTime = clamped;
      }
    },
    [effectiveDuration, hasAudio],
  );

  const getTimeFromPointer = useCallback(
    (clientX) => {
      const track = progressTrackRef.current;
      if (!track || effectiveDuration <= 0) return 0;
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return ratio * effectiveDuration;
    },
    [effectiveDuration],
  );

  const endProgressDrag = useCallback(
    (event) => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsSeeking(false);
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      seekTo(getTimeFromPointer(event.clientX));
    },
    [getTimeFromPointer, seekTo],
  );

  const handleProgressPointerDown = useCallback(
    (event) => {
      event.preventDefault();
      isDraggingRef.current = true;
      setIsSeeking(true);
      event.currentTarget.setPointerCapture(event.pointerId);
      seekTo(getTimeFromPointer(event.clientX));
    },
    [getTimeFromPointer, seekTo],
  );

  const handleProgressPointerMove = useCallback(
    (event) => {
      if (!isDraggingRef.current) return;
      seekTo(getTimeFromPointer(event.clientX));
    },
    [getTimeFromPointer, seekTo],
  );

  const stopPlayback = useCallback(() => {
    setIsPlaying(false);
    if (audioRef.current) audioRef.current.pause();
    if (simRafRef.current) cancelAnimationFrame(simRafRef.current);
    simLastTickRef.current = null;
  }, []);

  const goToSong = useCallback(
    (nextIndex) => {
      stopPlayback();
      setCurrentTime(0);
      setDuration(0);
      setSongIndex(nextIndex);
      setSelectedTags([]);
      setActiveSheet(null);
    },
    [stopPlayback],
  );

  const goNext = useCallback(() => {
    goToSong((songIndex + 1) % DEMO_SONGS.length);
  }, [goToSong, songIndex]);

  const goPrev = useCallback(() => {
    goToSong((songIndex - 1 + DEMO_SONGS.length) % DEMO_SONGS.length);
  }, [goToSong, songIndex]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !song.audioSrc) return undefined;

    const onTimeUpdate = () => {
      if (isDraggingRef.current) return;
      setCurrentTime(audio.currentTime);
    };
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [song.audioSrc, songIndex]);

  useEffect(() => {
    stopPlayback();
    setCurrentTime(0);
    setDuration(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.load();
    }
  }, [songIndex, stopPlayback]);

  const simTick = useCallback(
    (timestamp) => {
      if (simLastTickRef.current == null) simLastTickRef.current = timestamp;
      const delta = (timestamp - simLastTickRef.current) / 1000;
      simLastTickRef.current = timestamp;

      setCurrentTime((prev) => {
        if (isDraggingRef.current) return prev;
        const next = prev + delta;
        return next >= effectiveDuration ? 0 : next;
      });

      simRafRef.current = requestAnimationFrame(simTick);
    },
    [effectiveDuration],
  );

  useEffect(() => {
    if (isPlaying && !hasAudio) {
      simLastTickRef.current = null;
      simRafRef.current = requestAnimationFrame(simTick);
    } else if (simRafRef.current) {
      cancelAnimationFrame(simRafRef.current);
      simLastTickRef.current = null;
    }
    return () => {
      if (simRafRef.current) cancelAnimationFrame(simRafRef.current);
    };
  }, [isPlaying, hasAudio, simTick]);

  const togglePlay = async () => {
    if (hasAudio && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        try {
          await audioRef.current.play();
        } catch {
          setIsPlaying(false);
        }
      }
      return;
    }
    setIsPlaying((p) => !p);
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const openNotebook = (saveClip = false) => {
    setActiveSheet(null);
    if (!onGoToNotebook) return;
    onGoToNotebook({
      saveClip,
      noteId: clipDestination.noteId,
      createTrack: saveClip,
      clipStart,
      clipEnd,
      audioSrc: song.audioSrc,
      songId: song.id,
      title: song.title,
      artist: song.artist,
      notebookTitle: clipDestination.notebookTitle,
      noteTitle: clipDestination.noteTitle,
    });
  };

  const handleClipChange = useCallback(({ start, end }) => {
    setClipStart(start);
    setClipEnd(end);
  }, []);

  const handleClusterAction = (id) => {
    if (id === "clip") {
      openClipSheet();
      return;
    }
    if (id === "note") return;
    setActiveSheet(id);
  };

  return (
    <div className="snp-device-stage">
      <div className="iphone17-frame" aria-label="iPhone 17">
        <div className={`iphone17-screen ${themeClass}`}>
          <div className="iphone17-island" aria-hidden="true" />
          <div className="snp-root snp-root--compact">
            {song.audioSrc && (
              <audio ref={audioRef} src={song.audioSrc} preload="metadata" />
            )}

      <header className="snp-nav">
        <button type="button" className="snp-nav-btn" onClick={onBack} aria-label="Back">
          <IconBack />
        </button>
        <h1 className="snp-nav-title">SongNote</h1>
        <div className="snp-nav-actions">
          <button type="button" className="snp-nav-btn" aria-label="Share">
            <IconShare />
          </button>
          <button type="button" className="snp-nav-btn" aria-label="More options">
            <IconMore />
          </button>
        </div>
      </header>

      <main className="snp-main">
        <CassetteTape track={song} isPlaying={isPlaying} />

        <section className="snp-song-info">
          <h2 className="snp-song-title">{song.title}</h2>
          <p className="snp-song-artist">{song.artist}</p>
        </section>

        <ScrollingLyrics lines={lyrics} currentTime={currentTime} isPlaying={isPlaying} />

        <section className="snp-progress snp-progress--compact">
          <div
            ref={progressTrackRef}
            className={`snp-progress-hit ${isSeeking ? "snp-progress-hit--seeking" : ""}`}
            role="slider"
            aria-label="Playback progress"
            aria-valuemin={0}
            aria-valuemax={Math.round(effectiveDuration)}
            aria-valuenow={Math.round(currentTime)}
            onPointerDown={handleProgressPointerDown}
            onPointerMove={handleProgressPointerMove}
            onPointerUp={endProgressDrag}
            onPointerCancel={endProgressDrag}
            onLostPointerCapture={endProgressDrag}
          >
            <div className="snp-progress-track">
              <span className="snp-progress-line" aria-hidden="true" />
              <div
                className="snp-progress-thumb"
                style={{
                  left: `${progress}%`,
                  opacity: 1,
                }}
              />
            </div>
          </div>
        </section>

        <section className="snp-controls snp-controls--compact">
          <button
            type="button"
            className="snp-control-btn snp-control-btn--skip"
            onClick={goPrev}
            aria-label="Previous"
          >
            <IconSkipPrevious />
          </button>
          <button
            type="button"
            className="snp-control-btn snp-control-btn--play snp-control-btn--play-circle"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <IconPauseCircle /> : <IconPlayCircle />}
          </button>
          <button
            type="button"
            className="snp-control-btn snp-control-btn--skip"
            onClick={goNext}
            aria-label="Next"
          >
            <IconSkipNext />
          </button>
        </section>

        <CrimsonActionCluster onAction={handleClusterAction} />
      </main>

      <BottomSheet
        title="Add Clip"
        open={activeSheet === "clip"}
        onClose={() => setActiveSheet(null)}
      >
        <ClipDestinationPicker
          notes={notes}
          defaultNoteId={song.notebookId}
          defaultNotebookTitle={song.notebookTitle}
          songTitle={song.title}
          songArtist={song.artist}
          onCreateNotePage={onCreateNotePage}
          onChange={handleDestinationChange}
        />

        <p className="snp-sheet-desc">拖动波形两端调整截取范围：</p>
        <div className="snp-clip-range">
          <span className="snp-clip-time">{formatTime(clipStart)}</span>
          <span className="snp-clip-divider">—</span>
          <span className="snp-clip-time">{formatTime(clipEnd)}</span>
        </div>

        <ClipWaveform
          audioSrc={song.audioSrc}
          duration={effectiveDuration}
          clipStart={clipStart}
          clipEnd={clipEnd}
          onClipChange={handleClipChange}
        />

        <button
          type="button"
          className="snp-sheet-primary"
          disabled={!clipDestination.noteId}
          onClick={() => openNotebook(true)}
        >
          Save Clip to Notebook
        </button>
      </BottomSheet>

      <BottomSheet title="Tag" open={activeSheet === "tag"} onClose={() => setActiveSheet(null)}>
        {Object.entries(TAG_TAXONOMY).map(([category, tags]) => (
          <div key={category} className="snp-tag-group">
            <h4 className="snp-tag-category">{category}</h4>
            <div className="snp-tag-list">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`snp-tag ${selectedTags.includes(tag) ? "snp-tag--selected" : ""}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        ))}
      </BottomSheet>

          </div>
        </div>
      </div>
    </div>
  );
}
