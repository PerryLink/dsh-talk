# dsh-talk

> Press the mic and speak; the reply is spoken back—and the moment you start talking, playback stops.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-talk/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-talk/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-talk?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-talk?ref=badge)

```sh
dsh plugin --profile web add dsh-talk
```

> Community plugin, unaffiliated with DeepSeek. Canonical repository: [PerryLink/dsh-talk](https://github.com/PerryLink/dsh-talk) ([Gitee mirror](https://gitee.com/perrylink/dsh-talk)).

![Real DSH Web UI screenshot: Talk settings tab registered by dsh-talk on the Plugins page](docs/assets/dsh-talk-plugins-tab-real.png)

*Real DSH Web UI capture (2026-12-13, DSH `dsh-v0.3.0-rc.1`): Plugins → Talk settings tab.*

<!-- automd:npm-downloads -->
> npm total downloads: **20,428** (2026-08-17 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-talk); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Introduction

`dsh-talk` delivers a complete voice-first session loop for DeepSeek Harness: a composer microphone button with browser or local speech-to-text (Web Speech, FunASR HTTP, or local `whisper.cpp`), a `speak` tool for spoken replies (browser speech, `edge-tts`, or local `piper`), muteable event announcements for turn completion/approvals/errors, and instant speak-to-interrupt.

## Quick Start

1. Install the plugin into your Web profile:

```sh
dsh plugin --profile web add dsh-talk
```

2. Zero configuration is required out of the box: browser Web Speech handles transcription and `SpeechSynthesis` handles playback; configure `whisper.cpp` and `piper` model paths for fully offline operation.
3. Reload the Web GUI, click the microphone button next to the composer to dictate, ask the model to invoke `speak`, or tune engines and announcements under **Plugins → Talk**.

## Core Capabilities

- **Multi-Engine STT & TTS Ladders**: STT supports `auto`, `web`, `funasr`, and `whisper`; TTS supports `auto`, `browser`, `edge-tts`, and `piper` with optional fallback to browser speech.
- **Speak-to-Interrupt & Energy VAD**: Starting speech or pressing the mic immediately stops active playback via `talk/interrupt`; MediaRecorder VAD auto-stops on silence with optional `record.autoSubmit`.
- **Non-Blocking Event Announcements**: Announces turn end, pending approvals, and errors aloud; the `approval/request` listener always delegates via `next()` and never blocks approval gates.
- **Bounded Audio Export for Downstream Tools**: Local TTS engines also save audio files to `tts.export.dir` (default `<home>/.dsh-talk/audio`, pruned by age and file count) and return `audioPath` in the `speak` tool result.

## How It Works

![dsh-talk bidirectional voice loop: browser mic and VAD transcribe via talk/transcribe on host STT engines; speak tool and announcements synthesize via host TTS engines with bounded cache and export while talk/interrupt stops playback](docs/assets/dsh-talk-flow-v5-light.svg)

Browser and host communicate over the `talk:*` Typert Remote namespace. Captured speech transcribes into the composer draft (or submits directly), while `speak` calls and announcements synthesize into a bounded memory cache and export directory without placing raw audio bytes into model context.

## Commands, Tools & UI

| Surface | Kind | Purpose |
|---|---|---|
| `speak` | Tool | Speak text aloud (with per-call engine/voice overrides) and return `audioPath` for local engines |
| Microphone Button | `conversation.input.left` slot | Record, auto-stop via VAD, transcribe to draft/submit, and interrupt playback |
| Talk Settings Tab | `plugins.tab` (`talk`) | Configure STT/TTS engines, language, and announcement toggles via append-only patch |
| `talk:*` | Typert Remote | Host endpoints: `status`, `audio`, `transcribe`, `applySettings`, `interrupt` |

## Configuration

The 8 most common configuration keys are listed below. For all 32 keys, defaults, and audio-export pruning rules, see [docs/configuration.md](docs/configuration.md).

| Key | Default | Description |
|---|---|---|
| `record.enabled` | `true` | Show the microphone button in the composer |
| `record.autoSubmit` | `false` | Submit transcribed text directly instead of filling the draft |
| `stt.engine` | `'auto'` | Speech-to-text engine: `auto`, `web`, `funasr`, or `whisper` |
| `tts.engine` | `'auto'` | Text-to-speech engine: `auto`, `browser`, `edge-tts`, or `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | Bounded directory for exported local TTS audio files |
| `announce.enabled` | `true` | Master toggle for spoken event announcements |
| `interrupt` | `true` | Stop active playback immediately when the user starts speaking |
| `maxSpeakChars` | `20000` | Maximum text length accepted by the `speak` tool (1..100000) |

## Security Boundaries, Permissions & Known Limitations

- **Declared Permissions**: `network:outbound` (only for configured remote engines such as `edge-tts` or FunASR), `subprocess:spawn` (local `whisper.cpp`/`piper`), `fs:write` (bounded audio export directory).
- **Secure Context Requirement**: Browser microphone APIs require `https://` or `http://localhost` / `http://127.0.0.1`; for remote browsers over LAN, use HTTPS or SSH port forwarding.
- **Bring Your Own Local Binaries**: `edge-tts`, `piper`, and `whisper.cpp` binaries and models must be installed separately; browser TTS synthesizes client-side and produces no `audioPath`.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensions & Advanced Usage

- **Sharing Audio with Peer Plugins**: If a downstream messaging plugin requires files inside the session workspace, point `tts.export.dir` to `<workspace>/.dsh-talk-audio` so it can consume `audioPath` directly.
- **Fully Offline Voice Setup**: Pair `stt.engine: whisper` with `tts.engine: piper` for zero-egress local voice interaction.

## FAQ

**Q: Do audio recordings or synthesized speech enter model context or session logs?**
No. Audio bytes stay in the bounded memory cache and export directory; only `audioPath` is returned in the `speak` tool result.

**Q: Why is the microphone button disabled when opening DSH over a LAN IP?**
Browsers restrict `getUserMedia` and Web Speech to secure contexts (`https://` or `localhost`). Access the Web UI via HTTPS or an SSH tunnel to `localhost`.

## Ecosystem & Interoperability

`dsh-talk` is part of the PerryLink DSH plugin family and pairs cleanly with `dsh-phone-inbox` and `dsh-composer-history`. See the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run lint && pnpm test
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
