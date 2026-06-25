import { useCallback, useState } from "react";
import "./App.css";
import LoadingPage from "./LoadingPage.jsx";
import NotesApp from "./Demo.jsx";
import SongNotePlayer from "./SongNotePlayer.jsx";
import { createNotePage, starterNotes } from "./notebooks.js";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("player");
  const [notebookNav, setNotebookNav] = useState(null);
  const [notes, setNotes] = useState(starterNotes);

  const handleCreateNotePage = useCallback(({ notebookTitle, title }) => {
    const newNote = createNotePage(notes, { notebookTitle, title });
    setNotes((current) => [newNote, ...current]);
    return newNote;
  }, [notes]);

  const goToNotebook = ({
    saveClip = false,
    noteId = "note-1",
    trackId = "track-3",
    clipStart = 42,
    clipEnd = 68,
    audioSrc = "",
    songId = "",
    title = "",
    artist = "",
    notebookTitle = "",
    noteTitle = "",
    createTrack = false,
  } = {}) => {
    setNotebookNav({
      noteId,
      trackId,
      saveClip,
      clipStart,
      clipEnd,
      audioSrc,
      songId,
      title,
      artist,
      notebookTitle,
      noteTitle,
      createTrack,
      key: Date.now(),
    });
    setView("notebook");
  };

  return (
    <div className="app-shell">
      {loading && <LoadingPage onComplete={() => setLoading(false)} />}
      {!loading && view === "player" ? (
        <SongNotePlayer
          notes={notes}
          onCreateNotePage={handleCreateNotePage}
          onGoToNotebook={goToNotebook}
        />
      ) : !loading ? (
        <NotesApp
          notes={notes}
          setNotes={setNotes}
          initialNav={notebookNav}
          onOpenPlayer={() => setView("player")}
        />
      ) : null}
    </div>
  );
}
