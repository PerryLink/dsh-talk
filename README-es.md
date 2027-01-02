# dsh-talk

> Pulsa el micrófono y habla; la respuesta se reproduce en voz alta y, en cuanto empiezas a hablar, la reproducción se detiene.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-talk/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-talk/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-talk?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-talk?ref=badge)

```sh
dsh plugin --profile web add dsh-talk
```

> Plugin comunitario, no afiliado con DeepSeek. Repositorio canónico: [PerryLink/dsh-talk](https://github.com/PerryLink/dsh-talk) ([espejo en Gitee](https://gitee.com/perrylink/dsh-talk)).

![Captura real de DSH Web UI: pestaña de ajustes Talk registrada por dsh-talk en la página Plugins](docs/assets/dsh-talk-plugins-tab-real.png)

*Captura real de DSH Web UI (2026-12-13, DSH `dsh-v0.3.0-rc.1`): pestaña de ajustes Plugins → Talk.*

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **20,428** (2026-08-17 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-talk); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Introducción

`dsh-talk` ofrece un ciclo completo de sesión orientado a voz para DeepSeek Harness: un botón de micrófono en el editor con voz a texto en navegador o local (Web Speech, FunASR HTTP o `whisper.cpp` local), una herramienta `speak` para respuestas habladas (voz del navegador, `edge-tts` o `piper` local), anuncios silenciables para fin de turno/aprobaciones/errores e interrupción instantánea al hablar.

## Inicio rápido

1. Instala el plugin en tu perfil Web:

```sh
dsh plugin --profile web add dsh-talk
```

2. No requiere configuración inicial: Web Speech del navegador gestiona la transcripción y `SpeechSynthesis` la reproducción; configura las rutas de modelos de `whisper.cpp` y `piper` para operar totalmente sin conexión.
3. Recarga la interfaz web, haz clic en el botón del micrófono junto al editor para dictar, pide al modelo que use `speak` o ajusta motores y anuncios en **Plugins → Talk**.

## Capacidades principales

- **Escaleras multimotor de STT y TTS**: STT admite `auto`, `web`, `funasr` y `whisper`; TTS admite `auto`, `browser`, `edge-tts` y `piper` con respaldo opcional a voz del navegador.
- **Interrupción al hablar y VAD por energía**: empezar a hablar o pulsar el micrófono detiene de inmediato la reproducción activa mediante `talk/interrupt`; VAD de MediaRecorder detiene automáticamente en silencio con `record.autoSubmit` opcional.
- **Anuncios de eventos no bloqueantes**: anuncia en voz alta fin de turno, aprobaciones pendientes y errores; el listener de `approval/request` siempre delega mediante `next()` y nunca bloquea compuertas de aprobación.
- **Exportación acotada de audio para herramientas posteriores**: los motores TTS locales guardan archivos de audio en `tts.export.dir` (por defecto `<home>/.dsh-talk/audio`, depurado por antigüedad y cantidad) y devuelven `audioPath` en el resultado de `speak`.

## Cómo funciona

![Ciclo de voz bidireccional de dsh-talk: el micrófono del navegador y VAD transcriben vía talk/transcribe en motores STT del host; la herramienta speak y los anuncios sintetizan en motores TTS del host con caché acotada y exportación mientras talk/interrupt detiene la reproducción](docs/assets/dsh-talk-flow-v5-light.svg)

El navegador y el host se comunican mediante el espacio de nombres Typert Remote `talk:*`. La voz capturada se transcribe al borrador del editor (o se envía directamente), mientras las llamadas `speak` y los anuncios se sintetizan en una caché en memoria acotada y un directorio de exportación sin insertar bytes de audio en el contexto del modelo.

## Comandos, herramientas e interfaz

| Superficie | Tipo | Propósito |
|---|---|---|
| `speak` | Herramienta | Lee texto en voz alta (con sobrescritura de motor/voz por llamada) y devuelve `audioPath` en motores locales |
| Botón de micrófono | Slot `conversation.input.left` | Graba, detiene automáticamente por VAD, transcribe al borrador/envía e interrumpe la reproducción |
| Pestaña Talk | `plugins.tab` (`talk`) | Configura motores STT/TTS, idioma y anuncios mediante parche de solo adición |
| `talk:*` | Typert Remote | Endpoints del host: `status`, `audio`, `transcribe`, `applySettings`, `interrupt` |

## Configuración

A continuación se muestran las 8 claves de configuración más comunes. Para las 32 claves, valores predeterminados y reglas de depuración de audio exportado, consulta [docs/configuration.md](docs/configuration.md).

| Clave | Valor predeterminado | Descripción |
|---|---|---|
| `record.enabled` | `true` | Muestra el botón del micrófono en el editor |
| `record.autoSubmit` | `false` | Envía directamente el texto transcrito en lugar de rellenar el borrador |
| `stt.engine` | `'auto'` | Motor de voz a texto: `auto`, `web`, `funasr` o `whisper` |
| `tts.engine` | `'auto'` | Motor de texto a voz: `auto`, `browser`, `edge-tts` o `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | Directorio acotado para archivos de audio TTS locales exportados |
| `announce.enabled` | `true` | Interruptor maestro para anuncios hablados de eventos |
| `interrupt` | `true` | Detiene de inmediato la reproducción activa cuando el usuario empieza a hablar |
| `maxSpeakChars` | `20000` | Longitud máxima de texto aceptada por `speak` (1..100000) |

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos declarados**: `network:outbound` (solo para motores remotos configurados como `edge-tts` o FunASR), `subprocess:spawn` (`whisper.cpp`/`piper` locales), `fs:write` (directorio acotado de exportación de audio).
- **Requisito de contexto seguro**: las APIs de micrófono del navegador requieren `https://` o `http://localhost` / `http://127.0.0.1`; para navegadores remotos en LAN, usa HTTPS o reenvío de puertos SSH.
- **Binarios locales propios**: los binarios y modelos de `edge-tts`, `piper` y `whisper.cpp` deben instalarse por separado; TTS del navegador sintetiza en cliente y no produce `audioPath`.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Cliente `web` · Protocolo `harness-profile` · Licencia `Apache-2.0`
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Compartir audio con otros plugins**: si un plugin de mensajería posterior requiere archivos dentro del espacio de trabajo, apunta `tts.export.dir` a `<workspace>/.dsh-talk-audio` para consumir `audioPath` directamente.
- **Configuración de voz totalmente sin conexión**: combina `stt.engine: whisper` con `tts.engine: piper` para interacción por voz local sin salida de red.

## Preguntas frecuentes

**P: ¿Las grabaciones de audio o el habla sintetizada entran al contexto del modelo o registros de sesión?**
No. Los bytes de audio permanecen en la caché acotada y el directorio de exportación; solo se devuelve `audioPath` en el resultado de `speak`.

**P: ¿Por qué el botón del micrófono aparece desactivado al abrir DSH por una IP LAN?**
Los navegadores restringen `getUserMedia` y Web Speech a contextos seguros (`https://` o `localhost`). Accede mediante HTTPS o un túnel SSH a `localhost`.

## Ecosistema e interoperabilidad

`dsh-talk` forma parte de la familia de plugins PerryLink DSH y combina limpiamente con `dsh-phone-inbox` y `dsh-composer-history`. Consulta el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run lint && pnpm test
```

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
