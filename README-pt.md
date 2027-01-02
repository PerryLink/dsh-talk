# dsh-talk

> Pressione o microfone e fale; a resposta é falada de volta — e no instante em que você começa a falar, a reprodução para.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-talk/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-talk/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-talk?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-talk?ref=badge)

```sh
dsh plugin --profile web add dsh-talk
```

> Plugin comunitário, sem afiliação com a DeepSeek. Repositório canônico: [PerryLink/dsh-talk](https://github.com/PerryLink/dsh-talk) ([espelho Gitee](https://gitee.com/perrylink/dsh-talk)).

![Captura real da DSH Web UI: aba de configurações Talk registrada pelo dsh-talk na página Plugins](docs/assets/dsh-talk-plugins-tab-real.png)

*Captura real da DSH Web UI (2026-12-13, DSH `dsh-v0.3.0-rc.1`): aba de configurações Plugins → Talk.*

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **20,428** (2026-08-17 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-talk); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Introdução

`dsh-talk` entrega um ciclo completo de sessão orientado a voz para o DeepSeek Harness: um botão de microfone no compositor com fala-para-texto no navegador ou local (Web Speech, FunASR HTTP ou `whisper.cpp` local), uma ferramenta `speak` para respostas faladas (voz do navegador, `edge-tts` ou `piper` local), anúncios silenciáveis de fim de turno/aprovações/erros e interrupção instantânea ao falar.

## Início rápido

1. Instale o plugin no seu perfil Web:

```sh
dsh plugin --profile web add dsh-talk
```

2. Nenhuma configuração é necessária de saída: o Web Speech do navegador cuida da transcrição e o `SpeechSynthesis` da reprodução; configure caminhos de modelos do `whisper.cpp` e `piper` para operação totalmente offline.
3. Recarregue a Web GUI, clique no botão do microfone ao lado do compositor para ditar, peça ao modelo para usar `speak` ou ajuste motores e anúncios em **Plugins → Talk**.

## Capacidades principais

- **Escadas multimotor de STT e TTS**: STT suporta `auto`, `web`, `funasr` e `whisper`; TTS suporta `auto`, `browser`, `edge-tts` e `piper` com fallback opcional para a voz do navegador.
- **Interrupção ao falar e VAD por energia**: começar a falar ou apertar o microfone interrompe imediatamente a reprodução ativa via `talk/interrupt`; o VAD do MediaRecorder para automaticamente no silêncio com `record.autoSubmit` opcional.
- **Anúncios de eventos não bloqueantes**: anuncia em voz alta fim de turno, aprovações pendentes e erros; o listener de `approval/request` sempre delega via `next()` e nunca bloqueia barreiras de aprovação.
- **Exportação limitada de áudio para ferramentas posteriores**: motores TTS locais também salvam áudios em `tts.export.dir` (padrão `<home>/.dsh-talk/audio`, podado por idade e contagem) e retornam `audioPath` no resultado de `speak`.

## Como funciona

![Ciclo de voz bidirecional do dsh-talk: microfone do navegador e VAD transcrevem via talk/transcribe nos motores STT do host; ferramenta speak e anúncios sintetizam nos motores TTS do host com cache limitado e exportação enquanto talk/interrupt para a reprodução](docs/assets/dsh-talk-flow-v5-light.svg)

Navegador e host se comunicam pelo namespace Typert Remote `talk:*`. A fala capturada é transcrita para o rascunho do compositor (ou enviada diretamente), enquanto chamadas `speak` e anúncios sintetizam em um cache limitado em memória e diretório de exportação sem colocar bytes de áudio no contexto do modelo.

## Comandos, ferramentas e interface

| Superfície | Tipo | Finalidade |
|---|---|---|
| `speak` | Ferramenta | Fala texto em voz alta (com sobrescrita de motor/voz por chamada) e retorna `audioPath` para motores locais |
| Botão de microfone | Slot `conversation.input.left` | Grava, para automaticamente por VAD, transcreve para rascunho/envio e interrompe reprodução |
| Aba Talk | `plugins.tab` (`talk`) | Configura motores STT/TTS, idioma e anúncios via patch somente-adição |
| `talk:*` | Typert Remote | Endpoints do host: `status`, `audio`, `transcribe`, `applySettings`, `interrupt` |

## Configuração

Abaixo estão listadas as 8 chaves de configuração mais comuns. Para todas as 32 chaves, padrões e regras de poda de áudio exportado, consulte [docs/configuration.md](docs/configuration.md).

| Chave | Padrão | Descrição |
|---|---|---|
| `record.enabled` | `true` | Exibe o botão de microfone no compositor |
| `record.autoSubmit` | `false` | Envia o texto transcrito diretamente em vez de preencher o rascunho |
| `stt.engine` | `'auto'` | Motor de fala-para-texto: `auto`, `web`, `funasr` ou `whisper` |
| `tts.engine` | `'auto'` | Motor de texto-para-fala: `auto`, `browser`, `edge-tts` ou `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | Diretório limitado para arquivos de áudio TTS locais exportados |
| `announce.enabled` | `true` | Chave geral para anúncios falados de eventos |
| `interrupt` | `true` | Interrompe imediatamente a reprodução ativa quando o usuário começa a falar |
| `maxSpeakChars` | `20000` | Tamanho máximo de texto aceito pela ferramenta `speak` (1..100000) |

## Limites de segurança, permissões e limitações conhecidas

- **Permissões declaradas**: `network:outbound` (apenas para motores remotos configurados como `edge-tts` ou FunASR), `subprocess:spawn` (`whisper.cpp`/`piper` locais), `fs:write` (diretório limitado de exportação de áudio).
- **Requisito de contexto seguro**: APIs de microfone do navegador exigem `https://` ou `http://localhost` / `http://127.0.0.1`; para navegadores remotos via LAN, use HTTPS ou túnel SSH.
- **Binários locais próprios**: binários e modelos de `edge-tts`, `piper` e `whisper.cpp` devem ser instalados separadamente; TTS do navegador sintetiza no cliente e não gera `audioPath`.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Cliente `web` · Protocolo `harness-profile` · Licença `Apache-2.0`
<!-- automd:compat -->

## Extensões e uso avançado

- **Compartilhar áudio com outros plugins**: se um plugin de mensagens posterior exigir arquivos dentro do workspace, aponte `tts.export.dir` para `<workspace>/.dsh-talk-audio` para consumir `audioPath` diretamente.
- **Voz totalmente offline**: combine `stt.engine: whisper` com `tts.engine: piper` para interação de voz local sem saída de rede.

## Perguntas frequentes

**P: Gravações de áudio ou fala sintetizada entram no contexto do modelo ou logs da sessão?**
Não. Os bytes de áudio ficam no cache limitado e no diretório de exportação; apenas `audioPath` é retornado no resultado de `speak`.

**P: Por que o botão de microfone fica desativado ao abrir o DSH por um IP da LAN?**
Navegadores restringem `getUserMedia` e Web Speech a contextos seguros (`https://` ou `localhost`). Acesse a Web UI via HTTPS ou túnel SSH para `localhost`.

## Ecossistema e interoperabilidade

`dsh-talk` faz parte da família de plugins PerryLink DSH e combina perfeitamente com `dsh-phone-inbox` e `dsh-composer-history`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run lint && pnpm test
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
