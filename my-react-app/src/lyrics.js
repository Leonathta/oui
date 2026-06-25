/** @typedef {{ time: number, text: string }} LyricLine */

/**
 * @param {LyricLine[]} lines
 * @param {number} currentTime
 */
export function getActiveLyricIndex(lines, currentTime) {
  if (!lines?.length) return -1;

  let index = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].time <= currentTime) index = i;
    else break;
  }
  return index;
}

export const SONG_LYRICS = {
  "jazz-ordinary": [
    { time: 12, text: "Jazz was for ordinary people" },
    { time: 28, text: "Jazz is ordinary people" },
    { time: 44, text: "It's the music of the young" },
    { time: 62, text: "Every time young people invent music, everybody hates it" },
    { time: 88, text: "How is it infectious?" },
    { time: 108, text: "What might be the consequences?" },
  ],
  "dorothy-ashby": [
    { time: 0, text: "♪" },
    { time: 10, text: "Moonlight in Vermont" },
    { time: 22, text: "You're the silver rain" },
    { time: 34, text: "The stars fade away" },
    { time: 46, text: "Till the moon hides its face" },
    { time: 58, text: "Moonlight in Vermont" },
    { time: 70, text: "You're the silvery snow" },
    { time: 82, text: "The shadows on the snow" },
    { time: 94, text: "Reveal the willow by the stream" },
    { time: 106, text: "And the stream that you and I" },
    { time: 118, text: "Dreamed beside together" },
    { time: 132, text: "Moonlight in Vermont" },
    { time: 148, text: "Cast two silvery shadows" },
    { time: 164, text: "On the close-clinging snow" },
    { time: 180, text: "That we once knew together" },
    { time: 198, text: "♪" },
  ],
};

/**
 * @param {string} songId
 * @returns {LyricLine[]}
 */
export function getLyricsForSong(songId) {
  return SONG_LYRICS[songId] ?? [];
}

/**
 * @param {LyricLine[]} lines
 * @param {number} start
 * @param {number} end
 * @returns {LyricLine[]}
 */
export function clipLyricsForRange(lines, start, end) {
  if (!lines?.length || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return [];
  }

  return lines
    .filter((line) => line.time >= start && line.time < end)
    .map((line) => ({
      time: Math.max(0, line.time - start),
      text: line.text,
    }));
}
