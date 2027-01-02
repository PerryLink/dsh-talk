# dsh-talk

Press the mic and speak; the reply is spoken back—and the moment you start talking, playback stops.

![Real DSH Web UI screenshot: Talk settings tab registered by dsh-talk on the Plugins page](assets/dsh-talk-plugins-tab-real.png)

## What It Does

Builds a voice-first session loop for DeepSeek Harness: adds a composer microphone button with speech-to-text (Web Speech, FunASR HTTP, or local `whisper.cpp`), a `speak` tool for spoken replies (browser speech, `edge-tts`, or local `piper`), non-blocking event announcements, and speak-to-interrupt.

## Try Right After Installing

- Click the microphone button to the left of the composer to record and transcribe into the draft.
- Ask the agent to call `speak` to read a reply aloud, and start speaking to interrupt playback immediately.
- Open **Plugins → Talk** to switch STT/TTS engines, language, and event announcement toggles.

## Highlights

- **Multi-Engine Fallback Chains**: STT supports `auto` / `web` / `funasr` / `whisper`; TTS supports `auto` / `browser` / `edge-tts` / `piper`. Works zero-config in the browser or 100% offline with `whisper.cpp` + `piper`.
- **Speak-to-Interrupt & Energy VAD**: Pressing the mic or speaking triggers `talk/interrupt` immediately, with MediaRecorder energy VAD auto-stop and optional `record.autoSubmit`.
- **Non-Blocking Event Announcements**: Announces turn completion, pending approvals, and errors while always forwarding `approval/request` via `next()`.
- **Audio Never Enters Model Context**: Synthesized audio stays in a bounded memory cache and `tts.export.dir`; `speak` returns only `audioPath`.

## Install

```sh
dsh plugin --profile web add dsh-talk
```

## Key Configuration

| Key | Default | Description |
|---|---|---|
| `record.enabled` | `true` | Show the composer microphone button |
| `record.autoSubmit` | `false` | Auto-submit transcript (`false` fills draft only) |
| `stt.engine` | `'auto'` | STT engine: `auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS engine: `auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | Local synthesized audio export directory |
| `announce.enabled` | `true` | Master toggle for event announcements |
| `interrupt` | `true` | Stop playback immediately when you start speaking |
| `maxSpeakChars` | `20000` | Max characters per `speak` call (1..100000) |

See `docs/configuration.md` for all 32 configuration keys. Licensed under Apache-2.0.
