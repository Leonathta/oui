import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpegPromise;

async function getFFmpeg() {
  if (!ffmpegPromise) {
    ffmpegPromise = (async () => {
      const ffmpeg = new FFmpeg();
      const coreVersion = "0.12.10";
      const baseURL = `https://cdn.jsdelivr.net/npm/@ffmpeg/core@${coreVersion}/dist/esm`;

      await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
      });

      return ffmpeg;
    })();
  }

  return ffmpegPromise;
}

export async function createAudioClip({ audioSrc, start, end }) {
  if (!audioSrc) throw new Error("缺少音频文件");
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    throw new Error("无效的截取时间");
  }

  const ffmpeg = await getFFmpeg();
  const stamp = Date.now();
  const inputName = `input-${stamp}.mp3`;
  const outputName = `clip-${stamp}.mp3`;

  await ffmpeg.writeFile(inputName, await fetchFile(audioSrc));

  try {
    await ffmpeg.exec([
      "-ss",
      String(start),
      "-to",
      String(end),
      "-i",
      inputName,
      "-vn",
      "-c",
      "copy",
      outputName,
    ]);
  } catch {
    await ffmpeg.exec([
      "-ss",
      String(start),
      "-to",
      String(end),
      "-i",
      inputName,
      "-vn",
      "-acodec",
      "libmp3lame",
      "-q:a",
      "2",
      outputName,
    ]);
  }

  const data = await ffmpeg.readFile(outputName);
  const blob = new Blob([data], { type: "audio/mpeg" });

  try {
    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);
  } catch {
    // ignore cleanup errors
  }

  return {
    url: URL.createObjectURL(blob),
    blob,
  };
}
