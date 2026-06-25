import { useEffect, useMemo, useRef, useState } from "react";
import { createAudioClip } from "./audioClipper.js";
import { exportClipFiles, formatLyricsPlain } from "./clipExport.js";
import { clipLyricsForRange, getLyricsForSong } from "./lyrics.js";
import { coverPresets } from "./notebooks.js";
import ScrollingLyrics from "./ScrollingLyrics.jsx";

const emptyDraft = {
  title: "",
  folder: "Personal",
  cover: coverPresets[0],
};

export default function NotesApp({ initialNav = null, onOpenPlayer, notes, setNotes }) {
  const uploadRef = useRef(null);
  const [activeId, setActiveId] = useState(notes[0]?.id ?? "note-1");
  const [screen, setScreen] = useState("home");
  const [transition, setTransition] = useState("forward");
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [draft, setDraft] = useState(emptyDraft);
  const [entryIntent, setEntryIntent] = useState(null);
  const [profile, setProfile] = useState({
    name: "Leon",
    slogan: "记录灵感，也记录那些值得反复聆听的时刻。",
    avatar: "",
  });
  const [clipImport, setClipImport] = useState({
    status: "idle",
    message: "",
    trackId: null,
  });

  useEffect(() => {
    if (!initialNav) return;

    setActiveId(initialNav.noteId);
    setTransition("forward");
    setScreen("note");
    setEntryIntent({ expandTrackId: initialNav.trackId ?? null });

    if (!initialNav.saveClip) return;

    let cancelled = false;
    let importedTrackId = initialNav.trackId ?? null;

    const formatClip = (seconds) => {
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const importClip = async () => {
      const clipStart = initialNav.clipStart ?? 42;
      const clipEnd = initialNav.clipEnd ?? 68;
      const clipLabel = `${formatClip(clipStart)} - ${formatClip(clipEnd)}`;
      const duration = clipEnd - clipStart;

      setClipImport({ status: "loading", message: "", trackId: importedTrackId });

      try {
        const { url: audioUrl, blob } = await createAudioClip({
          audioSrc: initialNav.audioSrc,
          start: clipStart,
          end: clipEnd,
        });

        if (cancelled) {
          URL.revokeObjectURL(audioUrl);
          return;
        }

        const sourceLyrics = getLyricsForSong(initialNav.songId);
        const syncedLyrics = clipLyricsForRange(sourceLyrics, clipStart, clipEnd);
        const clippedLyricText = formatLyricsPlain(syncedLyrics);
        const clipNote = `Saved clip ${clipLabel} from SongNote player.`;
        const lyricBody = clippedLyricText
          ? `${clipNote}\n\n${clippedLyricText}`
          : `${clipNote} Click here to annotate this passage.`;
        const exportBaseName = `${initialNav.title || "Audio Clip"} ${clipLabel}`;
        const trackColors = ["#645044", "#8d5d43", "#52585a", "#312e30", "#6b4d3e"];

        exportClipFiles({
          blob,
          clippedLines: syncedLyrics,
          baseName: exportBaseName,
        });

        setNotes((current) =>
          current.map((note) => {
            if (note.id !== initialNav.noteId) return note;

            const existingTrack =
              !initialNav.createTrack && initialNav.trackId
                ? note.tracks.find((track) => track.id === initialNav.trackId)
                : null;

            if (existingTrack) {
              importedTrackId = existingTrack.id;
              if (existingTrack.audioUrl?.startsWith("blob:")) {
                URL.revokeObjectURL(existingTrack.audioUrl);
              }
              return {
                ...note,
                updated: "刚刚",
                tracks: note.tracks.map((track) => {
                  if (track.id !== existingTrack.id) return track;
                  return {
                    ...track,
                    title: initialNav.title || track.title,
                    artist: initialNav.artist || track.artist,
                    expanded: true,
                    clipRange: clipLabel,
                    audioUrl,
                    duration,
                    syncedLyrics,
                    lyric: lyricBody,
                  };
                }),
              };
            }

            importedTrackId = `track-${Date.now()}`;
            const newTrack = {
              id: importedTrackId,
              title: initialNav.title || "Audio Clip",
              artist: initialNav.artist || "SongNote",
              expanded: true,
              clipRange: clipLabel,
              audioUrl,
              duration,
              syncedLyrics,
              color: trackColors[note.tracks.length % trackColors.length],
              lyric: lyricBody,
            };

            return {
              ...note,
              updated: "刚刚",
              tracks: [...note.tracks, newTrack],
            };
          }),
        );

        setEntryIntent({ expandTrackId: importedTrackId });

        const destination = `「${initialNav.notebookTitle || "笔记本"}」→「${initialNav.noteTitle || "笔记页"}」→「${initialNav.title} · ${initialNav.artist}」`;

        setClipImport({
          status: "done",
          message: `音频与歌词已保存到本地，并导入到 ${destination}`,
          trackId: importedTrackId,
        });
        window.setTimeout(() => {
          if (!cancelled) setClipImport({ status: "idle", message: "", trackId: null });
        }, 5000);
      } catch (error) {
        if (cancelled) return;
        setClipImport({
          status: "error",
          message: error?.message || "音频截取失败，请稍后重试",
        });
      }
    };

    importClip();

    return () => {
      cancelled = true;
    };
  }, [initialNav]);

  const activeNote = notes.find((note) => note.id === activeId) ?? notes[0];
  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((note) =>
      [note.notebookTitle, note.title, note.folder, note.text].join(" ").toLowerCase().includes(q)
    );
  }, [notes, query]);

  const navigate = (nextScreen, direction = "forward") => {
    setTransition(direction);
    setScreen(nextScreen);
  };

  const updateActiveNote = (patch) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === activeNote.id ? { ...note, ...patch, updated: "刚刚" } : note
      )
    );
  };

  const createNote = () => {
    const nextNote = {
      id: `note-${Date.now()}`,
      notebookTitle: draft.title.trim() || "Untitled Notebook",
      title: draft.title.trim() || "Type your Title here",
      folder: draft.folder.trim() || "Personal",
      updated: "刚刚",
      pages: 1,
      cover: draft.cover,
      text: "",
      tracks: [],
    };
    setNotes((current) => [nextNote, ...current]);
    setActiveId(nextNote.id);
    setShowCreate(false);
    setDraft(emptyDraft);
    navigate("note", "forward");
  };

  const uploadCover = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setDraft({
      ...draft,
      cover: {
        id: `local-${Date.now()}`,
        name: file.name,
        image: URL.createObjectURL(file),
      },
    });
  };

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label="手机端笔记应用预览">
        <div className="phone-status">
          <ShanghaiClock />
          <div>
            <span />
            <span />
            <span />
          </div>
        </div>

        {clipImport.status === "loading" && (
          <div className="clip-import-banner clip-import-banner--loading" role="status">
            正在截取音频并导入
            {initialNav?.notebookTitle ? `「${initialNav.notebookTitle}」` : "笔记本"}
            …
          </div>
        )}
        {clipImport.status === "error" && (
          <div className="clip-import-banner clip-import-banner--error" role="alert">
            {clipImport.message}
          </div>
        )}
        {clipImport.status === "done" && (
          <div className="clip-import-banner clip-import-banner--done" role="status">
            {clipImport.message}
          </div>
        )}

        {screen === "home" && (
          <HomeScreen
            key="home"
            transition={transition}
            query={query}
            notes={filteredNotes}
            activeId={activeId}
            onQuery={setQuery}
            onSelect={setActiveId}
            onCreate={() => setShowCreate(true)}
            onOpen={(noteId) => {
              setActiveId(noteId);
              navigate("note", "forward");
            }}
          />
        )}

        {screen === "note" && (
          <NoteScreen
            key={`${activeNote.id}-${initialNav?.key ?? "default"}`}
            transition={transition}
            note={activeNote}
            entryIntent={entryIntent}
            highlightTrackId={clipImport.trackId}
            onBack={() => navigate("home", "back")}
            onChangeTitle={(title) => updateActiveNote({ title })}
            onChangeText={(text) => updateActiveNote({ text })}
            onChangeStrokes={(strokes) => updateActiveNote({ strokes })}
            onAddTrack={(track) =>
              updateActiveNote({ tracks: [...activeNote.tracks, track] })
            }
            onUpdateTrack={(trackId, patch) =>
              updateActiveNote({
                tracks: activeNote.tracks.map((track) =>
                  track.id === trackId ? { ...track, ...patch } : track
                ),
              })
            }
          />
        )}

        {screen === "user" && (
          <UserScreen
            key="user"
            transition={transition}
            noteCount={notes.length}
            profile={profile}
            onProfile={setProfile}
          />
        )}

        {screen !== "note" && (
          <nav className="tabbar" aria-label="底部导航">
            <button
              className={screen === "home" ? "active" : ""}
              onClick={() => navigate("home", "back")}
            >
              <Icon name="grid" />
              <span>笔记</span>
            </button>
            <button
              className={screen === "user" ? "active" : ""}
              onClick={() => navigate("user", "forward")}
            >
              <Icon name="user" />
              <span>用户</span>
            </button>
          </nav>
        )}

        {showCreate && (
          <CreateSheet
            draft={draft}
            uploadRef={uploadRef}
            onClose={() => setShowCreate(false)}
            onDraft={setDraft}
            onCreate={createNote}
            onUploadCover={uploadCover}
          />
        )}
      </section>
    </main>
  );
}

function HomeScreen({
  transition,
  query,
  notes,
  activeId,
  onQuery,
  onSelect,
  onCreate,
  onOpen,
}) {
  const [view, setView] = useState("cover");
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef(null);
  const didDrag = useRef(false);
  const activeIndex = Math.max(notes.findIndex((note) => note.id === activeId), 0);
  const activeNote = notes[activeIndex] ?? notes[0];

  const move = (direction) => {
    if (!notes.length) return;
    const nextIndex = (activeIndex + direction + notes.length) % notes.length;
    onSelect(notes[nextIndex].id);
  };

  const getOffset = (index) => {
    let offset = index - activeIndex;
    const half = notes.length / 2;
    if (offset > half) offset -= notes.length;
    if (offset < -half) offset += notes.length;
    return offset;
  };

  const startDrag = (event) => {
    dragStart.current = event.clientX;
    didDrag.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const updateDrag = (event) => {
    if (dragStart.current === null) return;
    const nextX = Math.max(-150, Math.min(150, event.clientX - dragStart.current));
    if (Math.abs(nextX) > 5) didDrag.current = true;
    setDragX(nextX);
  };

  const finishDrag = (event) => {
    if (dragStart.current === null) return;
    if (Math.abs(dragX) > 48) move(dragX < 0 ? 1 : -1);
    if (!didDrag.current && event.target.closest(".hero-notebook.current")) {
      onOpen(activeNote.id);
    }
    dragStart.current = null;
    setDragging(false);
    setDragX(0);
  };

  return (
    <div className={`screen home-screen figma-home slide-${transition}`}>
      <header className="collection-topbar">
        <button onClick={() => setView(view === "cover" ? "list" : "cover")} aria-label="切换笔记视图">
          <Icon name={view === "cover" ? "list" : "book"} />
        </button>
        <button onClick={onCreate} aria-label="新建笔记">
          <Icon name="plus" />
        </button>
      </header>

      {view === "cover" && activeNote && (
        <section className="cover-collection" aria-label="笔记本封面陈列">
          <p>我的笔记本系列：</p>
          <div
            className={`cover-stage ${dragging ? "dragging" : ""}`}
            onPointerDown={startDrag}
            onPointerMove={updateDrag}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <button
              className="cover-arrow left"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => move(-1)}
              aria-label="上一本笔记"
            >
              <Icon name="arrowLeft" />
            </button>
            <div className="cover-track">
              {notes.map((note, index) => {
                const offset = getOffset(index);
                return (
                  <button
                    key={note.id}
                    className={`hero-notebook ${offset === 0 ? "current" : ""}`}
                    style={{
                      "--offset": offset,
                      "--drag-x": `${dragX}px`,
                      "--distance": Math.abs(offset),
                    }}
                    tabIndex={offset === 0 ? 0 : -1}
                    aria-hidden={offset !== 0}
                  >
                    <Cover cover={note.cover} />
                  </button>
                );
              })}
            </div>
            <button
              className="cover-arrow right"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => move(1)}
              aria-label="下一本笔记"
            >
              <Icon name="arrowRight" />
            </button>
          </div>
          <button className="notebook-title" onClick={() => onOpen(activeNote.id)}>
            {activeNote.notebookTitle}
          </button>
          <span className="notebook-meta">{activeNote.folder} · {activeNote.pages} 页</span>
          <div className="page-dots">
            {notes.map((note) => (
              <button
                key={note.id}
                className={note.id === activeNote.id ? "active" : ""}
                onClick={() => onSelect(note.id)}
                aria-label={`选择${note.notebookTitle}`}
              />
            ))}
          </div>
        </section>
      )}

      {view === "list" && (
        <section className="collection-list" aria-label="笔记列表">
          <h1>我的笔记本系列：</h1>
          <label className="paper-search">
            <Icon name="search" />
            <input
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder="搜索笔记"
            />
          </label>
          <div>
            {notes.map((note, index) => (
              <button key={note.id} onClick={() => onOpen(note.id)}>
                <span
                  className="collection-swatch"
                  style={{ "--swatch": ["#e6e4e0", "#cae2e8", "#dcd9e8", "#e2e8d1"][index % 4] }}
                />
                <strong>{note.notebookTitle}</strong>
                <small>{note.updated}</small>
                <Icon name="chevron" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NoteScreen({
  transition,
  note,
  entryIntent,
  highlightTrackId,
  onBack,
  onChangeTitle,
  onChangeText,
  onChangeStrokes,
  onAddTrack,
  onUpdateTrack,
}) {
  const trackRefs = useRef({});
  const [tool, setTool] = useState("text");
  const [showMusic, setShowMusic] = useState(false);
  const [musicText, setMusicText] = useState("");
  const [playingId, setPlayingId] = useState(null);
  const [progress, setProgress] = useState({});
  const [expandedTracks, setExpandedTracks] = useState(() => {
    const defaults = note.tracks.filter((track) => track.expanded).map((track) => track.id);
    if (entryIntent?.expandTrackId && !defaults.includes(entryIntent.expandTrackId)) {
      return [...defaults, entryIntent.expandTrackId];
    }
    return defaults;
  });

  useEffect(() => {
    if (!highlightTrackId) return;
    const node = trackRefs.current[highlightTrackId];
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [highlightTrackId, note.tracks]);

  useEffect(() => {
    if (!playingId) return undefined;
    const track = note.tracks.find((item) => item.id === playingId);
    if (!track) return undefined;
    if (track.audioUrl) return undefined;
    const timer = window.setInterval(() => {
      setProgress((current) => {
        const nextValue = Math.min((current[playingId] ?? 0) + 1, track.duration);
        if (nextValue >= track.duration) setPlayingId(null);
        return { ...current, [playingId]: nextValue };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playingId, note.tracks]);

  const trackWidgetProps = (track) => ({
    highlighted: highlightTrackId === track.id,
    widgetRef: (node) => {
      if (node) trackRefs.current[track.id] = node;
      else delete trackRefs.current[track.id];
    },
  });

  const importTrack = async () => {
    const url = musicText.trim();
    if (!/^https:\/\/(open\.)?spotify\.com\//i.test(url)) {
      throw new Error("请粘贴有效的 Spotify 分享链接");
    }
    const response = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`
    );
    if (!response.ok) throw new Error("Spotify 暂时无法读取这个链接");
    const data = await response.json();
    const embedSrc = data.html?.match(/src="([^"]+)"/)?.[1];
    if (!embedSrc) throw new Error("这个 Spotify 内容暂不支持嵌入");
    const trackId = `track-${Date.now()}`;
    onAddTrack({
      id: trackId,
      title: data.title || "Spotify 音乐片段",
      artist: "Spotify",
      lyric: "通过 Spotify 公开 oEmbed API 导入",
      duration: 30,
      color: "#1db954",
      spotifyUrl: url,
      spotifyEmbedUrl: embedSrc.replaceAll("&amp;", "&"),
      thumbnail: data.thumbnail_url || "",
      expanded: true,
    });
    setExpandedTracks((current) => [...current, trackId]);
    setMusicText("");
    setShowMusic(false);
  };

  const importLocalTrack = async (file) => {
    if (!file) return;
    const audioUrl = URL.createObjectURL(file);
    const duration = await new Promise((resolve) => {
      const audio = new Audio(audioUrl);
      audio.addEventListener(
        "loadedmetadata",
        () => resolve(Number.isFinite(audio.duration) ? audio.duration : 1),
        { once: true }
      );
      audio.addEventListener("error", () => resolve(1), { once: true });
    });

    const trackId = `local-${Date.now()}`;
    onAddTrack({
      id: trackId,
      title: file.name.replace(/\.[^.]+$/, "") || "本地音频",
      artist: "本地音频",
      lyric: "点击这里，记录这段声音带来的想法。",
      duration: Math.max(1, Math.round(duration)),
      color: "#d8caec",
      audioUrl,
      expanded: true,
    });
    setExpandedTracks((current) => [...current, trackId]);
    setShowMusic(false);
  };

  return (
    <div className={`screen note-screen note-canvas slide-${transition}`}>
      <header className="editor-toolbar">
        <button className="toolbar-icon" onClick={onBack} aria-label="返回笔记列表">
          <Icon name="back" />
        </button>

        <div className="tool-segment" aria-label="编辑工具">
          <button
            className={tool === "text" ? "active" : ""}
            onClick={() => setTool("text")}
            aria-label="文本工具"
          >
            <Icon name="text" />
            <span>文本</span>
          </button>
          <button
            className={tool === "pen" ? "active" : ""}
            onClick={() => setTool("pen")}
            aria-label="画笔工具"
          >
            <Icon name="pen" />
            <span>笔</span>
          </button>
          <button
            className={tool === "crayon" ? "active" : ""}
            onClick={() => setTool("crayon")}
            aria-label="蜡笔工具"
          >
            <Icon name="crayon" />
            <span>蜡笔</span>
          </button>
          <button
            className={tool === "eraser" ? "active" : ""}
            onClick={() => setTool("eraser")}
            aria-label="橡皮工具"
          >
            <Icon name="eraser" />
            <span>橡皮</span>
          </button>
        </div>

        <button
          className="toolbar-icon add-song-button"
          onClick={() => setShowMusic(true)}
          aria-label="从 Spotify 添加音乐"
        >
          <Icon name="musicPlus" />
        </button>
      </header>

      <article className={`paper-canvas designer-paper tool-${tool}`}>
        <DrawingCanvas
          tool={tool}
          strokes={note.strokes ?? []}
          onChange={onChangeStrokes}
        />
        <div className="paper-heading">
          <span>{note.folder}</span>
          {note.prototypeType === "blank" ? (
            <input
              className="prototype-title-input"
              value={note.title}
              onChange={(event) => onChangeTitle(event.target.value)}
              placeholder="Type your Title here"
            />
          ) : (
            <h1>{note.title}</h1>
          )}
          <small>{note.updated} · 自动保存</small>
        </div>

        {note.prototypeType === "jazz" && (
          <section className="inline-tracks prototype-track-list" aria-label="演奏版本对比">
            {note.tracks.map((track) => (
              <MusicWidget
                key={track.id}
                track={track}
                compact
                {...trackWidgetProps(track)}
                expanded={expandedTracks.includes(track.id)}
                playing={playingId === track.id}
                progress={progress[track.id] ?? 0}
                onExpand={() =>
                  setExpandedTracks((current) =>
                    current.includes(track.id)
                      ? current.filter((id) => id !== track.id)
                      : [...current, track.id]
                  )
                }
                onToggle={() => setPlayingId(playingId === track.id ? null : track.id)}
                onSeek={(value) =>
                  setProgress((current) => ({ ...current, [track.id]: value }))
                }
                onUpdate={(patch) => onUpdateTrack(track.id, patch)}
              />
            ))}
          </section>
        )}

        {note.prototypeType === "ielts" && (
          <>
            <section className="inline-tracks ielts-player" aria-label="IELTS 听力音频">
              {note.tracks.map((track) => (
                <MusicWidget
                  key={track.id}
                  track={track}
                  {...trackWidgetProps(track)}
                  playing={playingId === track.id}
                  progress={progress[track.id] ?? 84}
                  onToggle={() => setPlayingId(playingId === track.id ? null : track.id)}
                  onSeek={(value) =>
                    setProgress((current) => ({ ...current, [track.id]: value }))
                  }
                  expanded={expandedTracks.includes(track.id)}
                  onExpand={() =>
                    setExpandedTracks((current) =>
                      current.includes(track.id)
                        ? current.filter((id) => id !== track.id)
                        : [...current, track.id]
                    )
                  }
                  onUpdate={(patch) => onUpdateTrack(track.id, patch)}
                />
              ))}
            </section>
            <div className="transcript-heading">
              <strong>Transcript</strong>
              <span>Listening · Section 3</span>
            </div>
            <textarea
              className="canvas-editor transcript-editor"
              value={note.text}
              onChange={(event) => onChangeText(event.target.value)}
              aria-label="IELTS transcript"
            />
            <span className="annotation-chip">表转折与修改</span>
          </>
        )}

        {(note.prototypeType === "blank" || note.prototypeType === "inspirations") &&
          note.tracks.length > 0 && (
            <section className="inline-tracks freeform-track-list" aria-label="音乐片段">
              {note.tracks.map((track) => (
                <MusicWidget
                  key={track.id}
                  track={track}
                  {...trackWidgetProps(track)}
                  playing={playingId === track.id}
                  progress={progress[track.id] ?? 0}
                  expanded={expandedTracks.includes(track.id)}
                  onToggle={() =>
                    setPlayingId(playingId === track.id ? null : track.id)
                  }
                  onSeek={(value) =>
                    setProgress((current) => ({ ...current, [track.id]: value }))
                  }
                  onExpand={() =>
                    setExpandedTracks((current) =>
                      current.includes(track.id)
                        ? current.filter((id) => id !== track.id)
                        : [...current, track.id]
                    )
                  }
                  onUpdate={(patch) => onUpdateTrack(track.id, patch)}
                />
              ))}
            </section>
          )}

        {(note.prototypeType === "blank" || note.prototypeType === "inspirations") && (
          <textarea
            className="canvas-editor open-page-editor"
            value={note.text}
            onChange={(event) => onChangeText(event.target.value)}
            placeholder="Start your notetaking......"
            aria-label="笔记正文"
          />
        )}

        <div className="paper-lines" aria-hidden="true" />
      </article>

      {showMusic && (
        <MusicSheet
          value={musicText}
          onChange={setMusicText}
          onClose={() => setShowMusic(false)}
          onImport={importTrack}
          onLocalImport={importLocalTrack}
        />
      )}
    </div>
  );
}

function MusicWidget({
  track,
  playing,
  progress,
  compact = false,
  expanded = false,
  highlighted = false,
  widgetRef,
  onExpand,
  onToggle,
  onSeek,
  onUpdate,
}) {
  const audioRef = useRef(null);
  const duration = Math.max(1, track.duration || 1);
  const percent = `${(Math.min(progress, duration) / duration) * 100}%`;

  useEffect(() => {
    if (!track.audioUrl || !audioRef.current) return;
    if (playing) {
      audioRef.current.play().catch(() => onToggle());
    } else {
      audioRef.current.pause();
    }
  }, [playing, track.audioUrl, onToggle]);

  const seek = (value) => {
    if (track.audioUrl && audioRef.current) {
      audioRef.current.currentTime = value;
    }
    onSeek(value);
  };

  return (
    <article
      ref={widgetRef}
      className={`music-widget ${compact ? "compact-widget" : ""} ${expanded ? "expanded" : ""}${highlighted ? " music-widget--imported" : ""}`}
    >
      <div className="widget-main">
        <button
          className={`album-art ${track.thumbnail ? "has-image" : ""}`}
          style={{
            "--album-color": track.color,
            ...(track.thumbnail
              ? { backgroundImage: `url("${track.thumbnail}")` }
              : {}),
          }}
          onClick={onToggle}
          aria-label={playing ? "暂停音乐" : "播放音乐"}
        >
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <div className="widget-copy">
          <strong>{track.title}</strong>
          <span>{track.artist}</span>
          {track.clipRange && (
            <span className="track-clip-badge">片段 {track.clipRange}</span>
          )}
        </div>
        <button
          className="widget-play"
          onClick={onExpand}
          aria-label={compact ? (expanded ? "收起笔记" : "展开笔记") : (playing ? "暂停" : "播放")}
        >
          <Icon name="down" />
        </button>
      </div>
      {track.__legacyCompact ? (
        expanded && <p className="track-observation">{track.lyric}</p>
      ) : (
        <div className="progress-row">
          <span>{formatTime(progress)}</span>
          <input
            type="range"
            min="0"
            max={duration}
            value={Math.min(progress, duration)}
            onChange={(event) => seek(Number(event.target.value))}
            style={{ "--progress": percent }}
            aria-label={`${track.title}播放进度`}
          />
          <span>-{formatTime(Math.max(duration - progress, 0))}</span>
        </div>
      )}
      {expanded && (
        <div className="track-editor-area">
          {track.spotifyEmbedUrl && (
            <iframe
              className="spotify-inline-player"
              title={`Spotify: ${track.title}`}
              src={track.spotifyEmbedUrl}
              width="100%"
              height="80"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}
          {track.syncedLyrics?.length > 0 && track.audioUrl && (
            <div className="widget-synced-lyrics">
              <ScrollingLyrics
                lines={track.syncedLyrics}
                currentTime={progress}
                isPlaying={playing}
              />
            </div>
          )}
          <textarea
            className="track-note-editor"
            value={track.lyric || ""}
            onChange={(event) => onUpdate({ lyric: event.target.value })}
            placeholder="写下这段音乐带来的想法..."
            aria-label={`${track.title} 音乐笔记`}
          />
        </div>
      )}
      {track.audioUrl && (
        <audio
          ref={audioRef}
          src={track.audioUrl}
          onTimeUpdate={(event) => onSeek(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) =>
            onUpdate({
              duration: Math.max(1, Math.round(event.currentTarget.duration || 1)),
            })
          }
          onEnded={onToggle}
        />
      )}
    </article>
  );
}

function MusicSheet({ value, onChange, onClose, onImport, onLocalImport }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const submit = async () => {
    setLoading(true);
    setError("");
    try {
      await onImport();
    } catch (nextError) {
      setError(nextError.message || "导入失败，请稍后再试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sheet-backdrop music-backdrop" onClick={onClose}>
      <section className="music-sheet spotify-sheet" onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <div>
            <span className="eyebrow">Music</span>
            <h2>导入音乐片段</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="关闭">
            <Icon name="x" />
          </button>
        </div>
        <p className="sheet-note">粘贴 Spotify 歌曲、专辑、播客或播放列表的分享链接。</p>
        <div className="local-audio-panel">
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            onChange={(event) => onLocalImport(event.target.files?.[0])}
            hidden
          />
          <button
            className="local-upload-button"
            onClick={() => fileRef.current?.click()}
          >
            <Icon name="upload" />
            <span>
              <strong>选择本地音频</strong>
              <small>MP3、M4A、WAV 等常见格式</small>
            </span>
          </button>
          <div className="source-divider"><span>或粘贴 Spotify 链接</span></div>
        </div>
        <input
          className="spotify-url-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="https://open.spotify.com/track/..."
          autoFocus
        />
        {error && <p className="import-error">{error}</p>}
        <button className="primary-action large" onClick={submit} disabled={!value.trim() || loading}>
          <Icon name="musicPlus" />
          {loading ? "正在读取..." : "添加到笔记"}
        </button>
      </section>
    </div>
  );
}

function DrawingCanvas({ tool, strokes, onChange }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(null);
  const erasingRef = useRef(false);
  const strokesRef = useRef(strokes);

  useEffect(() => {
    strokesRef.current = strokes;
  }, [strokes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const context = canvas.getContext("2d");
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);
    strokes.forEach((stroke) => drawStroke(context, stroke));
  }, [strokes]);

  const pointFromEvent = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const eraseAt = (point) => {
    const radius = 20;
    const current = strokesRef.current;
    const next = current.filter(
      (stroke) =>
        !stroke.points.some(
          (candidate) =>
            Math.hypot(candidate.x - point.x, candidate.y - point.y) <=
            radius + stroke.width / 2
        )
    );
    if (next.length !== current.length) {
      strokesRef.current = next;
      onChange(next);
    }
  };

  const start = (event) => {
    if (tool === "text") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromEvent(event);
    if (tool === "eraser") {
      erasingRef.current = true;
      eraseAt(point);
      return;
    }
    const stroke = {
      id: `stroke-${Date.now()}`,
      tool,
      color: tool === "pen" ? "#202020" : "#c97855",
      width: tool === "pen" ? 2.2 : 9,
      points: [point],
    };
    drawingRef.current = stroke;
    const next = [...strokesRef.current, stroke];
    strokesRef.current = next;
    onChange(next);
  };

  const move = (event) => {
    if (erasingRef.current) {
      eraseAt(pointFromEvent(event));
      return;
    }
    if (!drawingRef.current) return;
    const point = pointFromEvent(event);
    drawingRef.current = {
      ...drawingRef.current,
      points: [...drawingRef.current.points, point],
    };
    const next = strokesRef.current.map((stroke) =>
        stroke.id === drawingRef.current.id ? drawingRef.current : stroke
    );
    strokesRef.current = next;
    onChange(next);
  };

  const stop = () => {
    drawingRef.current = null;
    erasingRef.current = false;
  };

  return (
    <canvas
      ref={canvasRef}
      className={`drawing-canvas ${tool === "text" ? "inactive" : "active"}`}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      aria-label={tool === "pen" ? "画笔画布" : "蜡笔画布"}
    />
  );
}

function drawStroke(context, stroke) {
  if (stroke.points.length < 2) return;
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";

  const drawPath = (offsetX = 0, offsetY = 0, alpha = 1, width = stroke.width) => {
    context.beginPath();
    context.strokeStyle = stroke.color;
    context.globalAlpha = alpha;
    context.lineWidth = width;
    stroke.points.forEach((point, index) => {
      const x = point.x + offsetX;
      const y = point.y + offsetY;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.stroke();
  };

  if (stroke.tool === "crayon") {
    drawPath(0, 0, 0.22, stroke.width);
    drawPath(-1.4, 0.8, 0.2, stroke.width * 0.72);
    drawPath(1.1, -0.9, 0.18, stroke.width * 0.62);
    context.setLineDash([1, 3]);
    drawPath(0.4, 1.2, 0.35, stroke.width * 0.28);
  } else {
    drawPath();
  }
  context.restore();
}

function UserScreen({ transition, noteCount, profile, onProfile }) {
  const avatarRef = useRef(null);

  const updateAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    onProfile({ ...profile, avatar: URL.createObjectURL(file) });
  };

  return (
    <div className={`screen user-screen profile-editor-screen slide-${transition}`}>
      <header className="profile-header">
        <span>Profile</span>
        <h1>个人资料</h1>
      </header>

      <section className="editable-profile">
        <button className="avatar-editor" onClick={() => avatarRef.current?.click()}>
          {profile.avatar ? (
            <img src={profile.avatar} alt="" />
          ) : (
            <span>{profile.name.trim().slice(0, 1).toUpperCase() || "U"}</span>
          )}
          <i><Icon name="camera" /></i>
        </button>
        <input
          ref={avatarRef}
          type="file"
          accept="image/*"
          onChange={updateAvatar}
          hidden
        />
        <label>
          <span>名称</span>
          <input
            value={profile.name}
            onChange={(event) => onProfile({ ...profile, name: event.target.value })}
            placeholder="你的名称"
          />
        </label>
        <label>
          <span>Slogan</span>
          <textarea
            value={profile.slogan}
            onChange={(event) => onProfile({ ...profile, slogan: event.target.value })}
            placeholder="写一句介绍自己或记录习惯的话"
          />
        </label>
      </section>

      <section className="settings-list profile-stats">
        <div><span>笔记数量</span><strong>{noteCount} 本</strong></div>
        <div><span>同步状态</span><strong>本地保存</strong></div>
        <div><span>音乐导入</span><strong>纯文本模式</strong></div>
      </section>
    </div>
  );
}

function CreateSheet({ draft, uploadRef, onClose, onDraft, onCreate, onUploadCover }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="create-sheet glass" onClick={(event) => event.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head">
          <div>
            <span className="eyebrow">New Note</span>
            <h2>选择封面</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="关闭">
            <Icon name="x" />
          </button>
        </div>

        <label className="field">
          <span>标题</span>
          <input
            value={draft.title}
            onChange={(event) => onDraft({ ...draft, title: event.target.value })}
            placeholder="例如：音乐赏析课"
          />
        </label>

        <label className="field">
          <span>分类</span>
          <input
            value={draft.folder}
            onChange={(event) => onDraft({ ...draft, folder: event.target.value })}
            placeholder="Personal"
          />
        </label>

        <div className="cover-options">
          {coverPresets.map((cover) => (
            <button
              key={cover.id}
              className={draft.cover.id === cover.id ? "picked" : ""}
              onClick={() => onDraft({ ...draft, cover })}
              aria-label={`选择${cover.name}封面`}
            >
              <Cover cover={cover} />
            </button>
          ))}
          <button className="upload-tile" onClick={() => uploadRef.current?.click()}>
            <Icon name="upload" />
            <span>上传</span>
          </button>
          <input ref={uploadRef} type="file" accept="image/*" onChange={onUploadCover} hidden />
        </div>

        <button className="primary-action large" onClick={onCreate}>创建笔记</button>
      </section>
    </div>
  );
}

function Cover({ cover }) {
  const style = cover.image ? { backgroundImage: `url(${cover.image})` } : { background: cover.bg };
  return (
    <div className="cover-art" style={style}>
      <span />
      <span />
      <span />
    </div>
  );
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${minutes}:${rest}`;
}

function ShanghaiClock() {
  const [time, setTime] = useState(() => getShanghaiTime());

  useEffect(() => {
    const timer = window.setInterval(() => setTime(getShanghaiTime()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <span>{time}</span>;
}

function getShanghaiTime() {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function Icon({ name }) {
  const paths = {
    back: <path d="M15 18 9 12l6-6" />,
    arrowLeft: <path d="m15 18-6-6 6-6" />,
    arrowRight: <path d="m9 18 6-6-6-6" />,
    book: (
      <>
        <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
        <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5v-16Z" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    camera: (
      <>
        <path d="M14.5 5 13 3h-2L9.5 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.5Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    crayon: (
      <>
        <path d="m4 20 4-1 11-11-3-3L5 16l-1 4Z" />
        <path d="m13.5 7.5 3 3" />
        <path d="M4 20h5" />
      </>
    ),
    eraser: (
      <>
        <path d="m7.2 18.8-3-3a2 2 0 0 1 0-2.8l8.8-8.8a2 2 0 0 1 2.8 0l4 4a2 2 0 0 1 0 2.8l-7.8 7.8H7.2Z" />
        <path d="m10 7 7 7M12 19h9" />
      </>
    ),
    down: <path d="m6 9 6 6 6-6" />,
    grid: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="2" />
        <rect x="13" y="4" width="7" height="7" rx="2" />
        <rect x="4" y="13" width="7" height="7" rx="2" />
        <rect x="13" y="13" width="7" height="7" rx="2" />
      </>
    ),
    music: (
      <>
        <path d="M9 18V5l10-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="16" cy="16" r="3" />
      </>
    ),
    musicPlus: (
      <>
        <path d="M9 18V6l8-2v10" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="14" cy="14" r="3" />
        <path d="M19 8h4M21 6v4" />
      </>
    ),
    list: (
      <>
        <path d="M8 6h12M8 12h12M8 18h12" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </>
    ),
    pause: (
      <>
        <path d="M8 5v14" />
        <path d="M16 5v14" />
      </>
    ),
    pen: (
      <>
        <path d="m4 20 4.5-1L19 8.5 15.5 5 5 15.5 4 20Z" />
        <path d="m13.5 7 3.5 3.5" />
      </>
    ),
    play: <polygon points="8 5 19 12 8 19 8 5" fill="currentColor" stroke="none" />,
    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M16 16l4 4" />
      </>
    ),
    text: (
      <>
        <path d="M5 5h14" />
        <path d="M12 5v14" />
        <path d="M8 19h8" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4" />
        <path d="M7 9l5-5 5 5" />
        <path d="M5 20h14" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M5 21a7 7 0 0 1 14 0" />
      </>
    ),
    x: (
      <>
        <path d="M6 6l12 12" />
        <path d="M18 6 6 18" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
