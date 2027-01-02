# dsh-talk

> Mikrofon drücken und sprechen – die Antwort wird vorgelesen, und sobald du sprichst, stoppt die Wiedergabe sofort.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-talk
```

> Community-Plugin, nicht mit DeepSeek verbunden. Kanonisches Repository: `PerryLink/dsh-talk` (mit Gitee-Mirror).

![Echter DSH-Web-UI-Screenshot: Talk-Einstellungs-Tab von dsh-talk auf der Plugins-Seite](docs/assets/dsh-talk-plugins-tab-real.png)

*Echte DSH-Web-UI-Aufnahme (2026-12-13, DSH `dsh-v0.3.0-rc.1`): Plugins → Talk Einstellungs-Tab.*

### Erster Test nach der Installation

> Klicke links neben dem Eingabefeld auf das Mikrofon, lass das Modell das Tool `speak` aufrufen und wechsle die STT/TTS-Engines unter **Plugins → Talk**.

## Überblick

`dsh-talk` bringt eine vollständige sprachbasierte Sitzungsschleife in DeepSeek Harness: Mikrofon-Aufnahme mit Spracherkennung im Eingabefeld (Browser Web Speech, FunASR HTTP oder lokales `whisper.cpp`), das Tool `speak` zum Vorlesen von Antworten (Browser-Sprache, `edge-tts` oder lokales `piper`), stummschaltbare Ereignisansagen sowie sofortige Unterbrechung beim Lossprechen.

## Schnellstart

1. Plugin im Web-Profil installieren:

```sh
dsh plugin --profile web add dsh-talk
```

2. Ohne Konfiguration sofort startklar: standardmäßig nutzt das Plugin Web Speech und `SpeechSynthesis` im Browser; für vollständigen Offline-Betrieb lassen sich `whisper.cpp`- und `piper`-Modellpfade konfigurieren.
3. Web-GUI neu laden, Mikrofon links am Eingabefeld anklicken oder `speak` nutzen und Engines unter **Plugins → Talk** einstellen.

## Kernfunktionen

- **Multi-Engine-Fallback-Ketten**: STT unterstützt `auto` / `web` / `funasr` / `whisper`; TTS unterstützt `auto` / `browser` / `edge-tts` / `piper` inklusive Browser-Fallback.
- **Sprechen-zum-Unterbrechen & Energie-VAD**: Ein Klick auf das Mikrofon oder Sprachbeginn sendet sofort `talk/interrupt`; MediaRecorder-Energie-VAD stoppt automatisch und unterstützt optionales `record.autoSubmit`.
- **Nicht-blockierende Ereignisansagen**: Meldet Turn-Abschluss, ausstehende Freigaben und Fehler per Sprache; `approval/request` delegiert immer über `next()`.
- **Kontrollierter Audio-Export**: Lokale TTS-Ausgaben landen in `tts.export.dir` (Standard `<home>/.dsh-talk/audio`, automatisch nach Alter/Anzahl bereinigt) und `speak` gibt `audioPath` zurück.

## Funktionsweise

![Bidirektionale Sprachschleife von dsh-talk: Browser-Mikrofon und VAD über talk/transcribe an Host-STT, speak und Ereignisansagen über Host-TTS mit Cache/Export sowie talk/interrupt](docs/assets/dsh-talk-flow-v5-light.svg)

Browser und Host kommunizieren über Typert Remote (`talk:*`). Eingehende Sprache wird transkribiert und in den Entwurf eingetragen, ausgehende Sprache über einen begrenzten Speicher-Cache und Export-Ordner abgespielt – Audiobytes gelangen niemals in den Modellkontext.

## Befehle, Werkzeuge & Oberfläche

| Einstieg | Typ | Beschreibung |
|---|---|---|
| `speak` | Werkzeug | Liest Text vor (mit optionalem Engine-/Stimm-Override) und liefert bei lokalen Engines `audioPath` |
| Mikrofon-Button | Slot `conversation.input.left` | Aufnahme, VAD-Stopp, Transkription in den Entwurf (oder Direktversand), sofortiges Unterbrechen |
| Talk-Einstellungs-Tab | `plugins.tab` (`talk`) | Wechsel von STT/TTS-Engine, Sprache und Ansage-Schaltern als Append-Patch |
| `talk:*` | Typert Remote | Stellt `status`, `audio`, `transcribe`, `applySettings`, `interrupt` bereit |

## Konfiguration

Die 8 wichtigsten Konfigurationsschlüssel im Überblick; alle 32 Schlüssel und Bereinigungsregeln stehen in [docs/configuration.md](docs/configuration.md).

| Schlüssel | Standard | Beschreibung |
|---|---|---|
| `record.enabled` | `true` | Mikrofon-Button im Eingabefeld anzeigen |
| `record.autoSubmit` | `false` | Transkript direkt absenden (`false` füllt nur den Entwurf) |
| `stt.engine` | `'auto'` | STT-Engine: `auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS-Engine: `auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | Exportverzeichnis für lokal erzeugtes Audio |
| `announce.enabled` | `true` | Hauptschalter für Sprachansagen bei Ereignissen |
| `interrupt` | `true` | Laufende Wiedergabe bei Sprachbeginn sofort stoppen |
| `maxSpeakChars` | `20000` | Maximale Zeichenzahl pro `speak`-Aufruf (1..100000) |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Deklarierte Berechtigungen**: `network:outbound` (nur konfigurierte Remote-Engines wie `edge-tts` / FunASR), `subprocess:spawn` (lokales `whisper.cpp` / `piper`), `fs:write` (beschränktes Audio-Exportverzeichnis).
- **Sicherer Kontext**: Die Mikrofon-API des Browsers funktioniert nur unter HTTPS oder `localhost` / `127.0.0.1`; im LAN bitte HTTPS-Reverse-Proxy oder SSH-Portweiterleitung nutzen.
- **Lokale Engines**: Binärdateien und Modelle für `edge-tts`, `piper` und `whisper.cpp` müssen selbst installiert werden; die Browser-Engine erzeugt kein `audioPath`.

## Kompatibilität

DSH `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Client `web` · Protokoll `harness-profile` · Lizenz `Apache-2.0`

## Erweiterung & Fortgeschrittenes

- **Kombination mit Messaging-Plugins**: Setze `tts.export.dir` auf `<workspace>/.dsh-talk-audio`, falls nachgelagerte Plugins Dateien im Workspace erwarten.
- **Vollständig offline**: Kombiniere `stt.engine: whisper` mit `tts.engine: piper` für lokalen Sprachbetrieb ohne Internetverbindung.

## FAQ

**F: Gelangen Aufnahmen oder TTS-Audios in den Modellkontext oder das Sitzungsprotokoll?**
Nein. Audiobytes bleiben im begrenzten Speicher-Cache und Exportverzeichnis; nur `audioPath` wird als Ergebnis von `speak` zurückgegeben.

**F: Warum ist das Mikrofon auf einem anderen Gerät im LAN nicht verfügbar?**
Browser erlauben `getUserMedia` / Web Speech nur in sicheren Kontexten. Öffne die Web-UI per HTTPS oder SSH-Tunnel auf `localhost`.

## Ökosystem & Interoperabilität

`dsh-talk` gehört zur PerryLink-DSH-Plugin-Familie und ergänzt `dsh-phone-inbox` und `dsh-composer-history`. Vollständiges Verzeichnis unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run lint && pnpm test
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
