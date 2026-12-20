// Microphone recording with MediaRecorder. Brave records WebM/Opus and Safari records
// MP4/AAC; we ask for those in order and keep whatever the browser gives.

/** Formats to ask for, best first. */
export const PREFERRED_TYPES = [
  "audio/webm;codecs=opus",
  "audio/mp4;codecs=mp4a.40.2",
  "audio/mp4",
];

export function pickMimeType(isSupported: (type: string) => boolean): string | undefined {
  return PREFERRED_TYPES.find((t) => isSupported(t));
}

export interface Take {
  data: ArrayBuffer;
  mimeType: string;
  durationMs: number;
}

export interface ActiveRecording {
  /** Stop and return the take. */
  stop(): Promise<Take>;
  /** Stop and throw the take away. */
  cancel(): void;
  /** 0–1, the loudness of the last moment, for a level meter. */
  level(): number;
}

export type RecorderError = "unsupported" | "insecure" | "denied" | "no-microphone" | "failed";

export class RecorderProblem extends Error {
  readonly reason: RecorderError;
  constructor(reason: RecorderError) {
    super(reason);
    this.reason = reason;
  }
}

/** Plain messages for each problem. */
export const RECORDER_MESSAGES: Record<RecorderError, string> = {
  unsupported: "This browser can't record audio.",
  insecure: "Recording needs a secure (https) page. Open the app from its https address.",
  denied:
    "The microphone is blocked for this site. Allow it in the browser's site settings, then try again.",
  "no-microphone": "No microphone was found.",
  failed: "Recording could not start. Try again.",
};

export async function startRecording(): Promise<ActiveRecording> {
  if (!window.isSecureContext) throw new RecorderProblem("insecure");
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
    throw new RecorderProblem("unsupported");

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") throw new RecorderProblem("denied");
    if (name === "NotFoundError" || name === "OverconstrainedError")
      throw new RecorderProblem("no-microphone");
    throw new RecorderProblem("failed");
  }

  const type = pickMimeType((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, type ? { mimeType: type } : {});
  const chunks: Blob[] = [];
  recorder.addEventListener("dataavailable", (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  });

  // A level meter, so you can see the microphone hears you.
  const audio = new AudioContext();
  const analyser = audio.createAnalyser();
  analyser.fftSize = 512;
  audio.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);

  const started = performance.now();
  // A timeslice makes Safari deliver data regularly, not only at the end.
  recorder.start(1000);

  // Stop the microphone once (stop and cancel can both run, e.g. when the page closes).
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    stream.getTracks().forEach((t) => t.stop());
    void audio.close();
  };

  return {
    stop: () =>
      new Promise<Take>((resolve, reject) => {
        recorder.addEventListener(
          "stop",
          () => {
            release();
            const mimeType = recorder.mimeType || type || "audio/webm";
            new Blob(chunks, { type: mimeType })
              .arrayBuffer()
              .then(
                (data) => resolve({ data, mimeType, durationMs: performance.now() - started }),
                reject,
              );
          },
          { once: true },
        );
        recorder.stop();
      }),
    cancel: () => {
      if (recorder.state !== "inactive") recorder.stop();
      release();
    },
    level: () => {
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const s of samples) sum += s * s;
      return Math.min(1, Math.sqrt(sum / samples.length) * 4);
    },
  };
}
