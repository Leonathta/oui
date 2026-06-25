export const coverPresets = [
  {
    id: "jazz",
    name: "爵士手帐",
    image: "/assets/jazz-notebook-cover.png",
  },
  {
    id: "personal",
    name: "个人随记",
    image: "/assets/personal-notebook-cover.png",
  },
  {
    id: "ielts",
    name: "IELTS 笔记",
    image: "/assets/ielts-notebook-cover.png",
  },
  {
    id: "inspirations",
    name: "灵感记录",
    image: "/assets/inspirations-cat-cover.png",
  },
];

export const starterNotes = [
  {
    id: "note-1",
    notebookTitle: "Jazz Standards",
    title: "Moonlight in Vermont Comparison",
    folder: "Jazz Standards",
    updated: "2026/2/3",
    pages: 3,
    cover: coverPresets[0],
    prototypeType: "jazz",
    text: "",
    tracks: [
      {
        id: "track-1",
        title: "Moonlight in Vermont",
        artist: "Dorothy Ashby",
        lyric: "Dream-like texture with Dorothy's harp, so soft and delicate.",
        duration: 218,
        color: "#645044",
        expanded: true,
      },
      {
        id: "track-2",
        title: "Moonlight in Vermont",
        artist: "Stan Kenton",
        lyric: "I'm definitely biased, but I love this album cover too much. It reminds me of the afternoon I found this record for $1.50 at Renaissance in the Plateau. Stan Kenton brings a grand and cinematic scale to Moonlight in Vermont, and this may be my favourite version of all the covers.",
        duration: 246,
        color: "#8d5d43",
      },
      {
        id: "track-3",
        title: "Moonlight in Vermont",
        artist: "Stan Getz",
        lyric: "A lighter, airier reading with a conversational melodic line.",
        duration: 272,
        color: "#52585a",
      },
      {
        id: "track-4",
        title: "Moonlight in Vermont",
        artist: "Billie Holiday",
        lyric: "The phrasing feels intimate and unhurried, as if every word is being remembered.",
        duration: 210,
        color: "#312e30",
      },
    ],
  },
  {
    id: "note-2",
    notebookTitle: "Personal Notes",
    title: "Personal Notes",
    folder: "Personal Notes",
    updated: "June 20, 2026 at 11:34 PM",
    pages: 1,
    cover: coverPresets[1],
    prototypeType: "blank",
    text: "",
    tracks: [],
  },
  {
    id: "note-3",
    notebookTitle: "My IELTS Notes",
    title: "Cambridge 18 Test 2",
    folder: "My IELTS Notes",
    updated: "2026/2/3",
    pages: 3,
    cover: coverPresets[2],
    prototypeType: "ielts",
    text: "We originally planned to focus on public transport, but after reading the tutor's comments, I think our topic is still too broad. Maybe we should narrow it down to how students commute to campus, especially during the winter months. That would give us a clearer research question, and we could support it with survey data instead of relying only on general statistics.\n\nThe tutor also mentioned that our introduction needs to explain why the issue matters, not just describe the problem.",
    tracks: [
      {
        id: "track-ielts",
        title: "IELTS Listening — Section 3",
        artist: "Student Project Discussion",
        lyric: "01:24 — 02:16",
        duration: 136,
        color: "#b9c9c5",
      },
    ],
  },
  {
    id: "note-4",
    notebookTitle: "Inspirations",
    title: "Inspirations",
    folder: "Inspirations",
    updated: "June 20, 2026 at 11:34 PM",
    pages: 1,
    cover: coverPresets[3],
    prototypeType: "inspirations",
    text: "A quiet page for fragments: a colour, a sentence, a melody, or a scene worth returning to.",
    tracks: [],
  },
];

export function groupNotesByNotebook(notes) {
  const groups = new Map();

  for (const note of notes) {
    const key = note.notebookTitle;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(note);
  }

  return Array.from(groups.entries()).map(([notebookTitle, pages]) => ({
    notebookTitle,
    pages,
  }));
}

export function createNotePage(notes, { notebookTitle, title }) {
  const sibling = notes.find((note) => note.notebookTitle === notebookTitle);
  const trimmedTitle = title.trim() || "未命名笔记";

  return {
    id: `note-${Date.now()}`,
    notebookTitle,
    title: trimmedTitle,
    folder: notebookTitle,
    updated: "刚刚",
    pages: 1,
    cover: sibling?.cover ?? coverPresets[1],
    prototypeType: sibling?.prototypeType ?? "blank",
    text: "",
    tracks: [],
  };
}
