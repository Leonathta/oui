/** @typedef {{ time: number, text: string }} LyricLine */

/**
 * @param {string} name
 */
export function sanitizeFilename(name) {
  return (name || "clip")
    .replace(/[<>:"/\\|?*]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || "clip";
}

/**
 * @param {Blob} blob
 * @param {string} filename
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

/**
 * @param {LyricLine[]} lines
 */
export function formatLyricsLrc(lines) {
  return lines
    .map((line) => {
      const minutes = Math.floor(line.time / 60);
      const seconds = (line.time % 60).toFixed(2).padStart(5, "0");
      return `[${minutes}:${seconds}]${line.text}`;
    })
    .join("\n");
}

/**
 * @param {LyricLine[]} lines
 */
export function formatLyricsPlain(lines) {
  return lines.map((line) => line.text).join("\n");
}

/**
 * @param {{ blob: Blob, clippedLines: LyricLine[], baseName: string }} options
 */
export function exportClipFiles({ blob, clippedLines, baseName }) {
  const safeName = sanitizeFilename(baseName);
  downloadBlob(blob, `${safeName}.mp3`);

  if (clippedLines.length) {
    const lrcBlob = new Blob([formatLyricsLrc(clippedLines)], {
      type: "text/plain;charset=utf-8",
    });
    downloadBlob(lrcBlob, `${safeName}.lrc`);
  }
}
