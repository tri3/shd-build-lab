'use client';

/**
 * Browser-native Japanese ASR powered by Moonshine Tiny (JA) ONNX + Transformers.js.
 * Runs 100% locally in the user's browser (WASM / WebGPU), zero API key, zero server cost.
 * Model files (~35-50MB quantized) are downloaded from Hugging Face CDN on first use
 * and cached automatically in Browser Cache Storage.
 */

export interface MoonshineProgressEvent {
  phase: 'loading' | 'ready' | 'recording' | 'transcribing' | 'idle';
  progress?: number; // 0-100
  file?: string;
  messageJa: string;
  messageEn: string;
}

type AsrPipeline = (
  audio: Float32Array,
  options?: Record<string, unknown>
) => Promise<{ text?: string } | { text?: string }[]>;

const CANDIDATE_MODELS: { id: string; dtype?: 'q8' | 'fp32' }[] = [
  { id: 'onnx-community/moonshine-tiny-ja-ONNX', dtype: 'q8' },
  { id: 'onnx-community/moonshine-tiny-ja-ONNX', dtype: 'fp32' },
  { id: 'wmoto-ai/moonshine-tiny-ja-ONNX', dtype: 'fp32' },
];

let cachedPipeline: AsrPipeline | null = null;
let loadingPromise: Promise<AsrPipeline> | null = null;
let loadedModelId: string | null = null;

export function isMoonshineLoaded(): boolean {
  return cachedPipeline !== null;
}

export function getLoadedMoonshineModelId(): string | null {
  return loadedModelId;
}

export async function ensureMoonshinePipeline(
  onProgress?: (ev: MoonshineProgressEvent) => void
): Promise<AsrPipeline> {
  if (typeof window === 'undefined') {
    throw new Error('Moonshine browser ASR can only run in the browser.');
  }
  if (cachedPipeline) {
    onProgress?.({
      phase: 'ready',
      progress: 100,
      messageJa: 'Moonshine Tiny (JA) 準備完了',
      messageEn: 'Moonshine Tiny (JA) ready',
    });
    return cachedPipeline;
  }
  if (loadingPromise) {
    return loadingPromise;
  }

  loadingPromise = (async () => {
    onProgress?.({
      phase: 'loading',
      progress: 2,
      messageJa: 'Moonshine Tiny (JA) エンジンを初期化中...',
      messageEn: 'Initializing Moonshine Tiny (JA) engine...',
    });

    const transformers = await import('@huggingface/transformers');
    transformers.env.allowLocalModels = false;
    transformers.env.useBrowserCache = true;

    let lastError: unknown;
    for (const candidate of CANDIDATE_MODELS) {
      try {
        const pipe = (await (transformers.pipeline as unknown as (
          task: string,
          model: string,
          options?: Record<string, unknown>
        ) => Promise<AsrPipeline>)('automatic-speech-recognition', candidate.id, {
          ...(candidate.dtype ? { dtype: candidate.dtype } : {}),
          progress_callback: (info: {
            status?: string;
            progress?: number;
            file?: string;
          }) => {
            if (info.status === 'progress' && typeof info.progress === 'number') {
              const pct = Math.max(0, Math.min(100, Math.round(info.progress)));
              onProgress?.({
                phase: 'loading',
                progress: pct,
                file: info.file,
                messageJa: `Moonshine Tiny (JA) 読込中... ${pct}%`,
                messageEn: `Loading Moonshine Tiny (JA)... ${pct}%`,
              });
            } else if (info.status === 'initiate') {
              onProgress?.({
                phase: 'loading',
                file: info.file,
                messageJa: 'Moonshine Tiny (JA) モデルを取得中（初回のみ・次回はキャッシュ即時起動）...',
                messageEn: 'Downloading Moonshine Tiny (JA) (first run only, cached afterward)...',
              });
            }
          },
        })) as AsrPipeline;

        cachedPipeline = pipe;
        loadedModelId = candidate.id;
        onProgress?.({
          phase: 'ready',
          progress: 100,
          messageJa: 'Moonshine Tiny (JA) 準備完了',
          messageEn: 'Moonshine Tiny (JA) ready',
        });
        return pipe;
      } catch (err) {
        lastError = err;
      }
    }

    loadingPromise = null;
    throw lastError instanceof Error
      ? lastError
      : new Error('Moonshine Tiny (JA) モデルの読み込みに失敗しました');
  })();

  try {
    return await loadingPromise;
  } catch (err) {
    loadingPromise = null;
    throw err;
  }
}

/**
 * Decodes an audio Blob (webm/ogg/mp4/wav) into 16kHz mono Float32Array PCM.
 */
async function decodeBlobTo16kMonoPcm(blob: Blob): Promise<Float32Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    const targetSampleRate = 16000;
    const targetLength = Math.max(1, Math.ceil(decoded.duration * targetSampleRate));
    const offline = new OfflineAudioContext(1, targetLength, targetSampleRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0).slice();
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export class MoonshineMicSession {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];

  async start(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      throw new Error('このブラウザではマイク録音（getUserMedia）が利用できません。');
    }
    this.chunks = [];
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    const preferredTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];
    const mimeType =
      typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
        ? preferredTypes.find((t) => MediaRecorder.isTypeSupported(t))
        : undefined;

    this.recorder = mimeType
      ? new MediaRecorder(this.stream, { mimeType })
      : new MediaRecorder(this.stream);

    this.recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        this.chunks.push(ev.data);
      }
    };

    this.recorder.start(250);
  }

  async stopAndTranscribe(
    onProgress?: (ev: MoonshineProgressEvent) => void
  ): Promise<string> {
    const recorder = this.recorder;
    const stream = this.stream;
    this.recorder = null;
    this.stream = null;

    const blob = await new Promise<Blob>((resolve, reject) => {
      if (!recorder || recorder.state === 'inactive') {
        stream?.getTracks().forEach((t) => t.stop());
        resolve(new Blob(this.chunks, { type: 'audio/webm' }));
        return;
      }
      recorder.onstop = () => {
        stream?.getTracks().forEach((t) => t.stop());
        resolve(new Blob(this.chunks, { type: recorder.mimeType || 'audio/webm' }));
      };
      recorder.onerror = () => {
        stream?.getTracks().forEach((t) => t.stop());
        reject(new Error('録音データの取得に失敗しました'));
      };
      recorder.stop();
    });

    if (blob.size < 400) {
      return '';
    }

    onProgress?.({
      phase: 'transcribing',
      messageJa: 'Moonshine Tiny (JA) で文字起こし中...',
      messageEn: 'Transcribing with Moonshine Tiny (JA)...',
    });

    const [pipe, pcm16k] = await Promise.all([
      ensureMoonshinePipeline(onProgress),
      decodeBlobTo16kMonoPcm(blob),
    ]);

    const output = await pipe(pcm16k);
    const rawText = Array.isArray(output) ? output[0]?.text ?? '' : output?.text ?? '';
    return rawText.trim();
  }

  abort(): void {
    try {
      if (this.recorder && this.recorder.state !== 'inactive') {
        this.recorder.stop();
      }
    } catch {
      // Ignore
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.recorder = null;
    this.stream = null;
    this.chunks = [];
  }
}
