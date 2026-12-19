/**
 * Monotonic Utterance Epoch controller to eliminate zombie speech
 * on barge-in or hot-reload. Any in-flight audio chunk whose epoch
 * does not match the current epoch is dropped immediately.
 */
export class UtteranceEpochController {
  private epoch = 0;

  current(): number {
    return this.epoch;
  }

  nextEpoch(): number {
    this.epoch += 1;
    return this.epoch;
  }

  isCurrent(epoch: number): boolean {
    return epoch === this.epoch && this.epoch > 0;
  }

  invalidateAll(): number {
    this.epoch += 1;
    return this.epoch;
  }
}

/**
 * Normalizes LLM Markdown/technical output into natural spoken text:
 * - Replaces fenced code blocks with a concise spoken notice
 * - Summarizes inline URLs and file paths
 * - Normalizes semver tags for clearer TTS pronunciation
 */
export function normalizeForSpeech(raw: string): string {
  if (!raw) return '';
  let text = raw;

  // Replace fenced code blocks
  text = text.replace(/```[\s\S]*?```/g, ' 代码块已省略。 ');

  // Replace inline code with plain spoken text
  text = text.replace(/`([^`]+)`/g, '$1');

  // Summarize web links without keeping raw protocol noise
  text = text.replace(/\bhttps?:\/\/[^\s)]+/gi, ' 网页链接 ');

  // Summarize deep Windows or POSIX file paths (>= 3 segments)
  text = text.replace(/(?:[A-Za-z]:\\|\/)(?:[\w.-]+[\\/]){2,}[\w.-]+/g, ' 本地文件路径 ');

  // Simplify markdown headings and emphasis
  text = text.replace(/^[#>*\-\s]+/gm, '').replace(/[*_~]+/g, '');

  // Collapse whitespace
  return text.replace(/\s+/g, ' ').trim();
}

export interface StreamingSplitResult {
  sentences: string[];
  remainder: string;
}

/**
 * Incremental streaming sentence splitter for low-latency TTS dispatch.
 * Splits on Chinese/English sentence terminators while keeping incomplete tails.
 */
export function splitStreamingSentences(buffer: string, minChunkLength = 4): StreamingSplitResult {
  const sentences: string[] = [];
  let remainder = buffer;
  const boundaryRe = /([。！？!?；;\n]+|\.(?=\s|$))/;

  while (remainder.length > 0) {
    const match = boundaryRe.exec(remainder);
    if (!match) break;
    const endIdx = match.index + match[0].length;
    const candidate = remainder.slice(0, endIdx).trim();
    remainder = remainder.slice(endIdx);
    if (candidate.length >= minChunkLength) {
      sentences.push(candidate);
    } else if (candidate.length > 0 && sentences.length > 0) {
      sentences[sentences.length - 1] = `${sentences[sentences.length - 1]} ${candidate}`.trim();
    } else if (candidate.length > 0) {
      sentences.push(candidate);
    }
  }

  return { sentences, remainder: remainder.trimStart() };
}

/**
 * Generates a standard 44-byte RIFF/WAVE header for 16kHz, 16-bit, mono PCM audio.
 */
export function buildMono16kWavHeader(pcmByteLength: number): Uint8Array {
  const sampleRate = 16000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;

  const buffer = new ArrayBuffer(44);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + pcmByteLength, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, 'data');
  view.setUint32(40, pcmByteLength, true);

  return new Uint8Array(buffer);
}

export interface TalkDoctorInput {
  sampleRate: number;
  channels: number;
  aecEnabled: boolean;
  sttBackend: string;
  ttsBackend: string;
}

export interface TalkDoctorReport {
  ok: boolean;
  warnings: string[];
}

/**
 * Evaluates `/talk doctor` audio pipeline health (16kHz mono PCM, AEC, backends).
 */
export function evaluateTalkDoctorDiagnostics(input: TalkDoctorInput): TalkDoctorReport {
  const warnings: string[] = [];
  if (input.sampleRate !== 16000) {
    warnings.push(`sampleRate=${input.sampleRate} (expected 16000Hz for STT compatibility)`);
  }
  if (input.channels !== 1) {
    warnings.push(`channels=${input.channels} (expected mono=1)`);
  }
  if (!input.aecEnabled) {
    warnings.push('AEC disabled: speaker playback may self-trigger barge-in');
  }
  if (!input.sttBackend) {
    warnings.push('No STT backend configured');
  }
  if (!input.ttsBackend) {
    warnings.push('No TTS backend configured');
  }
  return { ok: warnings.length === 0, warnings };
}
