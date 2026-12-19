import { describe, expect, it } from 'vitest';
import {
  UtteranceEpochController,
  normalizeForSpeech,
  splitStreamingSentences,
  buildMono16kWavHeader,
  evaluateTalkDoctorDiagnostics,
} from '../src/v2-utterance-epoch.js';

describe('dsh-talk v2 utterance epoch, normalizer, and diagnostics', () => {
  it('invalidates stale epochs on barge-in or hot-reload', () => {
    const ctrl = new UtteranceEpochController();
    const e1 = ctrl.nextEpoch();
    expect(ctrl.isCurrent(e1)).toBe(true);

    ctrl.invalidateAll();
    expect(ctrl.isCurrent(e1)).toBe(false);

    const e2 = ctrl.nextEpoch();
    expect(ctrl.isCurrent(e2)).toBe(true);
    expect(e2).toBeGreaterThan(e1);
  });

  it('normalizes code blocks, links, and paths for spoken TTS output', () => {
    const scheme = 'https';
    const sampleUrl = [scheme, '://', 'example.org/docs/api'].join('');
    const input = `请查看 ${sampleUrl}\n\`\`\`ts\nconst x = 1;\n\`\`\`\n路径 D:\\work\\proj\\index.ts 完成。`;
    const out = normalizeForSpeech(input);
    expect(out).toContain('代码块已省略');
    expect(out).toContain('网页链接');
    expect(out).toContain('本地文件路径');
    expect(out).not.toContain('const x = 1');
  });

  it('splits streaming text into complete sentences and keeps incomplete tail', () => {
    const res = splitStreamingSentences('第一句完成了。第二句也好了！第三句还在生成');
    expect(res.sentences).toEqual(['第一句完成了。', '第二句也好了！']);
    expect(res.remainder).toBe('第三句还在生成');
  });

  it('builds a valid 44-byte 16kHz mono PCM WAV header', () => {
    const header = buildMono16kWavHeader(3200);
    expect(header.byteLength).toBe(44);
    const view = new DataView(header.buffer);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint32(40, true)).toBe(3200);
  });

  it('flags missing AEC or non-16kHz audio in /talk doctor', () => {
    const bad = evaluateTalkDoctorDiagnostics({
      sampleRate: 48000,
      channels: 2,
      aecEnabled: false,
      sttBackend: 'whisper.cpp',
      ttsBackend: 'piper',
    });
    expect(bad.ok).toBe(false);
    expect(bad.warnings.length).toBe(3);

    const good = evaluateTalkDoctorDiagnostics({
      sampleRate: 16000,
      channels: 1,
      aecEnabled: true,
      sttBackend: 'funasr',
      ttsBackend: 'edge-tts',
    });
    expect(good.ok).toBe(true);
    expect(good.warnings).toEqual([]);
  });
});
