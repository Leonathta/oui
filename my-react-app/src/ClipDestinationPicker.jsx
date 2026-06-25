import { useEffect, useMemo, useState } from "react";
import { groupNotesByNotebook } from "./notebooks.js";

export default function ClipDestinationPicker({
  notes,
  defaultNoteId,
  defaultNotebookTitle,
  songTitle,
  songArtist,
  onCreateNotePage,
  onChange,
}) {
  const notebookGroups = useMemo(() => groupNotesByNotebook(notes), [notes]);
  const [notebookTitle, setNotebookTitle] = useState(defaultNotebookTitle);
  const [noteId, setNoteId] = useState(defaultNoteId);
  const [showNewNote, setShowNewNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState("");

  const pages = useMemo(
    () => notebookGroups.find((group) => group.notebookTitle === notebookTitle)?.pages ?? [],
    [notebookGroups, notebookTitle],
  );

  const selectedNote = notes.find((note) => note.id === noteId) ?? pages[0] ?? null;

  useEffect(() => {
    setNotebookTitle(defaultNotebookTitle);
    setNoteId(defaultNoteId);
    setShowNewNote(false);
    setNewNoteTitle("");
  }, [defaultNoteId, defaultNotebookTitle]);

  useEffect(() => {
    if (!selectedNote) return;
    onChange({
      noteId: selectedNote.id,
      notebookTitle: selectedNote.notebookTitle,
      noteTitle: selectedNote.title,
    });
  }, [selectedNote, onChange]);

  const selectNotebook = (nextNotebookTitle) => {
    setNotebookTitle(nextNotebookTitle);
    setShowNewNote(false);
    const nextPages = notebookGroups.find((group) => group.notebookTitle === nextNotebookTitle)?.pages ?? [];
    const preferred = nextPages.find((page) => page.id === noteId);
    setNoteId(preferred?.id ?? nextPages[0]?.id ?? "");
  };

  const selectNote = (nextNoteId) => {
    setNoteId(nextNoteId);
    setShowNewNote(false);
  };

  const handleCreateNote = () => {
    const created = onCreateNotePage({
      notebookTitle,
      title: newNoteTitle.trim() || `${songTitle} 片段`,
    });
    if (!created) return;
    setNoteId(created.id);
    setShowNewNote(false);
    setNewNoteTitle("");
  };

  return (
    <div className="snp-clip-destination">
      <p className="snp-clip-destination-label">将导入到</p>

      <div className="snp-clip-picker-section">
        <p className="snp-clip-picker-heading">笔记本</p>
        <ul className="snp-clip-picker-list" role="listbox" aria-label="选择笔记本">
          {notebookGroups.map((group) => (
            <li key={group.notebookTitle}>
              <button
                type="button"
                role="option"
                aria-selected={group.notebookTitle === notebookTitle}
                className={`snp-clip-picker-item${group.notebookTitle === notebookTitle ? " snp-clip-picker-item--active" : ""}`}
                onClick={() => selectNotebook(group.notebookTitle)}
              >
                {group.notebookTitle}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="snp-clip-picker-section">
        <div className="snp-clip-picker-heading-row">
          <p className="snp-clip-picker-heading">笔记</p>
          <button
            type="button"
            className="snp-clip-picker-new"
            onClick={() => setShowNewNote((value) => !value)}
          >
            {showNewNote ? "取消" : "+ 新建笔记"}
          </button>
        </div>

        {showNewNote ? (
          <div className="snp-clip-new-note">
            <input
              type="text"
              className="snp-clip-new-note-input"
              value={newNoteTitle}
              onChange={(event) => setNewNoteTitle(event.target.value)}
              placeholder={`在「${notebookTitle}」中新建笔记`}
              aria-label="新建笔记标题"
            />
            <button type="button" className="snp-clip-new-note-btn" onClick={handleCreateNote}>
              创建
            </button>
          </div>
        ) : (
          <ul className="snp-clip-picker-list" role="listbox" aria-label="选择笔记">
            {pages.map((page) => (
              <li key={page.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={page.id === noteId}
                  className={`snp-clip-picker-item${page.id === noteId ? " snp-clip-picker-item--active" : ""}`}
                  onClick={() => selectNote(page.id)}
                >
                  <span className="snp-clip-picker-item-title">{page.title}</span>
                  <span className="snp-clip-picker-item-meta">{page.updated}</span>
                </button>
              </li>
            ))}
            {pages.length === 0 && (
              <li className="snp-clip-picker-empty">该笔记本暂无笔记，请新建</li>
            )}
          </ul>
        )}
      </div>

      <p className="snp-clip-destination-track">
        音轨：<strong>{songTitle}</strong> · {songArtist}
      </p>
    </div>
  );
}
