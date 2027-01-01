// Project ZIPs and video recordings for the campaign editor. A port of the developer's pack.js: portable,
// uncompressed UTF-8 ZIP files (the images and fonts inside are already compressed) and silent recordings of a
// canvas. `read` is strict on purpose: it only opens ZIPs this studio (or the developer's) wrote.

const encoder = new TextEncoder(), decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const localSig = 0x04034b50, centralSig = 0x02014b50, endSig = 0x06054b50;
const maxEntries = 512, maxSize = 256 * 1024 * 1024;

function check(ok: unknown, message = "This is not a compatible Dime project. Choose an original studio ZIP."): asserts ok {
  if (!ok) throw Error(message);
}
const table = Uint32Array.from({ length: 256 }, (_, v) => {
  for (let i = 0; i < 8; i++) v = (v >>> 1) ^ (v & 1 ? 0xedb88320 : 0);
  return v;
});
async function crc32(blob: Blob) {
  let value = -1;
  for (let i = 0; i < blob.size; i += 2097152) {
    const bytes = new Uint8Array(await blob.slice(i, i + 2097152).arrayBuffer());
    for (let j = 0; j < bytes.length; j++) value = (value >>> 8) ^ table[(value ^ bytes[j]) & 255];
  }
  return ~value >>> 0;
}
function safeName(name: string, seen: Set<string>) {
  const parts = name.split("/"), key = name.normalize("NFC").toLowerCase();
  check(
    name.length <= 1024 &&
      parts.length <= 12 &&
      !/[\\:*?"<>|\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(name) &&
      parts.every((p) => p && p.trim() === p && !p.endsWith(".") && !/^(?:__proto__|prototype|constructor|con|nul|prn|aux|com[1-9]|lpt[1-9])(?:\.|$)/i.test(p) && encoder.encode(p).length <= 255) &&
      decoder.decode(encoder.encode(name)) === name,
    "Invalid project filename.",
  );
  for (const other of seen) check(key !== other && !key.startsWith(other + "/") && !other.startsWith(key + "/"), "Overlapping project filenames.");
  seen.add(key);
}
const types: Record<string, string> = { json: "application/json", webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", png: "image/png", avif: "image/avif", svg: "image/svg+xml", mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm", txt: "text/plain", html: "text/html", css: "text/css", js: "text/javascript", ttf: "font/ttf", woff: "font/woff", woff2: "font/woff2" };
const bytes = (n: number) => new DataView(new ArrayBuffer(n));

// A ZIP of the given files (name → text or file), stored without compression.
export async function zip(files: Record<string, string | Blob>): Promise<Blob> {
  const entries = Object.entries(files), seen = new Set<string>(), data: BlobPart[] = [], index: BlobPart[] = [];
  check(entries.length && entries.length <= maxEntries, "Choose between 1 and 512 project files.");
  const now = new Date(), stamp = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  let offset = 0, indexSize = 0;
  for (const [name, file] of entries) {
    safeName(name, seen);
    const filename = encoder.encode(name), body = typeof file === "string" ? new Blob([encoder.encode(file)]) : file;
    check(body instanceof Blob, "Each file must contain text or binary data.");
    check(offset + 30 + filename.length + body.size + indexSize + 46 + filename.length + 22 <= maxSize, "Project ZIP exceeds 256 MB.");
    const sum = await crc32(body), local = bytes(30), directory = bytes(46);
    local.setUint32(0, localSig, true);
    directory.setUint32(0, centralSig, true);
    directory.setUint16(4, 20, true);
    for (const [header, base] of [[local, 4], [directory, 6]] as [DataView, number][]) {
      header.setUint16(base, 20, true);
      header.setUint16(base + 2, 0x800, true);
      header.setUint16(base + 6, stamp, true);
      header.setUint16(base + 8, date, true);
      header.setUint32(base + 10, sum, true);
      header.setUint32(base + 14, body.size, true);
      header.setUint32(base + 18, body.size, true);
      header.setUint16(base + 22, filename.length, true);
    }
    directory.setUint32(42, offset, true);
    data.push(local, filename, body);
    index.push(directory, filename);
    offset += 30 + filename.length + body.size;
    indexSize += 46 + filename.length;
  }
  const end = bytes(22);
  end.setUint32(0, endSig, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, indexSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...data, ...index, end], { type: "application/zip" });
}

// The files of a project ZIP (name → file), after checking its structure, names and checksums.
export async function read(file: Blob): Promise<Record<string, Blob>> {
  check(file instanceof Blob && file.size >= 22 && file.size <= maxSize);
  const view = async (off: number, n: number) => new DataView(await file.slice(off, off + n).arrayBuffer());
  const end = await view(file.size - 22, 22);
  check(end.getUint32(0, true) === endSig && end.getUint32(4, true) === 0 && end.getUint16(20, true) === 0);
  const n = end.getUint16(10, true), size = end.getUint32(12, true), offset = end.getUint32(16, true);
  check(n > 0 && n <= maxEntries && end.getUint16(8, true) === n && offset + size + 22 === file.size && size <= n * (46 + 4096));
  const directory = await view(offset, size), seen = new Set<string>(), files: Record<string, Blob> = Object.create(null);
  let p = 0, previousEnd = 0;
  for (let i = 0; i < n; i++) {
    check(p + 46 <= size && directory.getUint32(p, true) === centralSig);
    const u16 = (k: number) => directory.getUint16(p + k, true), u32 = (k: number) => directory.getUint32(p + k, true);
    const len = u16(28), bodySize = u32(24), sum = u32(16), start = u32(42), content = start + 30 + len;
    check(u16(8) === 0x800 && u16(10) === 0 && !u16(30) && !u16(32) && !u16(34) && u32(20) === bodySize && u32(38) === 0);
    check(len > 0 && len <= 4096 && p + 46 + len <= size && start === previousEnd && content + bodySize <= offset);
    const name = decoder.decode(new Uint8Array(directory.buffer, p + 46, len));
    safeName(name, seen);
    const local = await view(start, 30 + len);
    check(local.getUint32(0, true) === localSig && local.getUint16(28, true) === 0);
    for (let k = 0; k < 24; k++) check(local.getUint8(k + 4) === directory.getUint8(p + 6 + k));
    check(name === decoder.decode(new Uint8Array(local.buffer, 30, len)));
    const ext = (name.split(".").pop() as string).toLowerCase();
    const blob = file.slice(content, content + bodySize, Object.hasOwn(types, ext) ? types[ext] : "application/octet-stream");
    check((await crc32(blob)) === sum, "The project contains damaged files. Try exporting it again.");
    files[name] = blob;
    p += 46 + len;
    previousEnd = content + bodySize;
  }
  check(previousEnd === offset && p === size);
  return files;
}

// Resolves once the clip is at `seconds` (with a frame decoded, unless told otherwise).
function readyAt(clip: HTMLVideoElement, seconds: number, requireFrame = true) {
  return new Promise<void>((resolve, reject) => {
    const events = ["seeked", "loadeddata", "canplay", "error", "abort"];
    const finish = (err?: unknown) => {
      clearTimeout(timer);
      for (const event of events) clip.removeEventListener(event, inspect);
      if (err) reject(err);
      else resolve();
    };
    const inspect = (e?: Event) => {
      if (clip.error || e?.type === "abort" || e?.type === "error") finish(Error("The clip could not be decoded."));
      else if (!clip.seeking && (!requireFrame || clip.readyState >= 2)) finish();
    };
    const timer = setTimeout(() => finish(Error("Seeking in this clip timed out.")), 10000);
    for (const event of events) clip.addEventListener(event, inspect);
    try {
      if (clip.seeking || clip.currentTime !== seconds || clip.ended || (requireFrame && clip.readyState < 2)) clip.currentTime = seconds;
      inspect();
    } catch (e) {
      finish(e);
    }
  });
}

// Records the canvas while the clip plays once from its start: `draw` paints each frame, `progress` gets 0…1.
// The recording is silent; the clip is put back where it was afterwards.
export async function video(canvas: HTMLCanvasElement, clip: HTMLVideoElement, draw: () => void, progress: (done: number) => void = () => {}): Promise<Blob> {
  check(typeof MediaRecorder !== "undefined" && typeof canvas.captureStream === "function", "Video export is unavailable in this browser. Try a current desktop browser.");
  check(clip && Number.isFinite(clip.duration) && clip.duration > 0 && !clip.error, "Load a playable clip before exporting.");
  check(!document.hidden, "Keep this tab open while exporting video.");
  const saved = { time: clip.currentTime, paused: clip.paused, loop: clip.loop, muted: clip.muted, rate: clip.playbackRate };
  const options = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4", ""];
  let stream: MediaStream | undefined, recorder: MediaRecorder | undefined, raf = 0, watchdog: ReturnType<typeof setInterval> | undefined;
  let onerror: (() => void) | undefined, onend: (() => void) | undefined, onhidden: (() => void) | undefined;
  try {
    clip.pause();
    clip.loop = false;
    clip.muted = true;
    clip.playbackRate = 1;
    await readyAt(clip, 0);
    draw();
    stream = canvas.captureStream(30);
    for (const mimeType of options) {
      if (mimeType && MediaRecorder.isTypeSupported && !MediaRecorder.isTypeSupported(mimeType)) continue;
      try {
        recorder = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 8000000 });
        break;
      } catch {}
    }
    check(recorder, "No supported video encoder was found. Try a current desktop browser.");
    const rec = recorder;
    return await new Promise<Blob>((resolve, reject) => {
      const chunks: Blob[] = [], start = performance.now();
      let lastMove = start, lastTime = -1, stopping = false, closed = false;
      const fail = (e: unknown) => {
        if (closed) return;
        closed = true;
        reject(e instanceof Error ? e : Error("Video export failed. Try another clip."));
      };
      const end = () => {
        if (closed || stopping) return;
        try {
          draw();
          stopping = true;
          lastMove = performance.now();
          if (rec.state === "inactive") return fail(Error("Recording stopped before the end of the clip."));
          rec.stop();
        } catch (e) {
          fail(e);
        }
      };
      const tick = () => {
        if (closed || stopping) return;
        try {
          draw();
          const now = clip.currentTime;
          if (now > lastTime) {
            lastMove = performance.now();
            lastTime = now;
          }
          progress(Math.max(0, Math.min(0.999, now / clip.duration)));
          if (clip.ended) end();
          else raf = requestAnimationFrame(tick);
        } catch (e) {
          fail(e);
        }
      };
      onend = end;
      onerror = () => fail(Error("The clip could not be played to the end."));
      onhidden = () => {
        if (document.hidden) fail(Error("Video export paused in the background. Retry with this tab visible."));
      };
      rec.ondataavailable = (e) => {
        if (e.data?.size) chunks.push(e.data);
      };
      rec.onerror = (e) => fail((e as ErrorEvent).error || Error("This browser could not encode the video."));
      rec.onstop = () => {
        if (closed) return;
        if (!stopping || !chunks.length) return fail(Error("No complete video was recorded."));
        try {
          const type = (rec.mimeType || chunks[0].type || "video/webm").split(";")[0];
          const result = new Blob(chunks, { type });
          progress(1);
          closed = true;
          resolve(result);
        } catch (e) {
          fail(e);
        }
      };
      clip.addEventListener("ended", end);
      clip.addEventListener("error", onerror);
      clip.addEventListener("abort", onerror);
      document.addEventListener("visibilitychange", onhidden);
      watchdog = setInterval(() => {
        if (performance.now() - lastMove > 12000 || performance.now() - start > clip.duration * 1500 + 15000) fail(Error("Video export stalled. Keep this tab open and try again."));
      }, 500);
      rec.start(1000);
      draw();
      progress(0);
      Promise.resolve(clip.play()).then(tick, fail);
    });
  } finally {
    clearInterval(watchdog);
    cancelAnimationFrame(raf);
    if (onend) clip.removeEventListener("ended", onend);
    if (onerror) {
      clip.removeEventListener("error", onerror);
      clip.removeEventListener("abort", onerror);
    }
    if (onhidden) document.removeEventListener("visibilitychange", onhidden);
    if (recorder) {
      recorder.ondataavailable = recorder.onerror = recorder.onstop = null;
      if (recorder.state !== "inactive")
        try {
          recorder.stop();
        } catch {}
    }
    stream?.getTracks().forEach((track) => track.stop());
    clip.pause();
    clip.loop = saved.loop;
    clip.muted = saved.muted;
    clip.playbackRate = saved.rate;
    if (!clip.error)
      try {
        await readyAt(clip, saved.time, false);
        draw();
      } catch {}
    if (!saved.paused && !clip.error)
      try {
        Promise.resolve(clip.play()).catch(() => {});
      } catch {}
  }
}
