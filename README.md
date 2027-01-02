# dsh-talk

> 按下麦克风说话，回复被念出来——你一开始说话，播报就停。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-talk/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-talk/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-talk?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-talk?ref=badge)

```sh
dsh plugin --profile web add dsh-talk
```

> 社区插件，与 DeepSeek 官方无关。唯一上游仓库：[PerryLink/dsh-talk](https://github.com/PerryLink/dsh-talk)（[Gitee 镜像](https://gitee.com/perrylink/dsh-talk)）。

![DSH Web UI 真实截图：dsh-talk 在插件页注册的语音（Talk）设置标签页](docs/assets/dsh-talk-plugins-tab-real.png)

*DSH Web UI 真实截图（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：Plugins → Talk 语音设置标签页。*

<!-- automd:npm-downloads -->
> npm 累计下载量：**20,428**（2026-08-17 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-talk)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 点击输入框左侧麦克风录音转写，或让模型调用 `speak` 工具朗读回复，在「插件 → Talk」切换 STT/TTS 引擎。

## 简介

`dsh-talk` 为 DeepSeek Harness 构建完整的语音优先（voice-first）会话闭环：输入框旁增加麦克风录音与语音转文字（支持浏览器 Web Speech、FunASR HTTP 服务或本地 `whisper.cpp`），提供 `speak` 工具让模型朗读回复（支持浏览器语音、`edge-tts` 或本地 `piper`），并在回合完成、待审批、出错时提供可静音事件播报与开口即打断。

## 快速上手

1. 安装插件到 Web profile：

```sh
dsh plugin --profile web add dsh-talk
```

2. 零配置即可启动：默认使用浏览器 Web Speech 转写与 `SpeechSynthesis` 朗读；如需完全离线，可在配置中指定 `whisper.cpp` 与 `piper` 模型路径。
3. 重载 Web GUI 后，点击输入框左侧麦克风说话，或在会话中让模型调用 `speak` 工具朗读回复，也可在「插件 → Talk」标签页切换引擎与播报开关。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多引擎双向语音通道**：STT 支持 `auto` / `web` / `funasr` / `whisper` 阶梯降级；TTS 支持 `auto` / `browser` / `edge-tts` / `piper` 阶梯降级，并支持浏览器回退。
- **说话即打断与 VAD 静音停录**：按下麦克风或开始说话即经 `talk/interrupt` 停止当前播报；支持 MediaRecorder 能量 VAD 自动停录与可选自动提交（`record.autoSubmit`）。
- **非阻塞事件播报**：回合完成、待审批与错误事件自动语音播报，`approval/request` 监听器始终通过 `next()` 委托，绝不阻塞审批流程。
- **受限目录音频导出与跨插件复用**：本地 TTS 合成的音频同时导出至 `tts.export.dir`（默认 `<home>/.dsh-talk/audio`，按时间与数量二维自动清理），并在 `speak` 结果中返回 `audioPath`。

## 工作原理

![dsh-talk 双向语音环路：浏览器麦克风与 VAD 经 talk/transcribe 进入宿主 STT 引擎，speak 工具与事件播报经宿主 TTS 阶梯合成并缓存导出后回传播放，同时支持 talk/interrupt 打断](docs/assets/dsh-talk-flow-v5-light.svg)

插件通过 Typert Remote（`talk:*`）连接浏览器与宿主：上行音频在浏览器或宿主 STT 引擎转写后回填草稿，下行 `speak` 调用与事件播报经 TTS 引擎合成并进入有界内存缓存与导出目录，音频字节永不进入模型上下文。

## 命令、工具与界面

| 入口 | 类型 | 作用说明 |
|---|---|---|
| `speak` | 工具 | 朗读指定文本（支持单次覆盖引擎/音色），本地引擎同步返回 `audioPath` |
| 麦克风按钮 | `conversation.input.left` 槽位 | 录音、VAD 停录、转写并回填草稿（或直接提交），按下即打断播报 |
| Talk 设置页签 | `plugins.tab` (`talk`) | 切换 STT/TTS 引擎、语言与事件播报开关，以追加式 patch 保存 |
| `talk:*` | Typert Remote | 提供 `status`、`audio`、`transcribe`、`applySettings`、`interrupt` 接口 |

## 配置

以下列出最常用的 8 个核心配置键；全部 32 个配置键、默认值与导出清理规则见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `record.enabled` | `true` | 是否显示输入框麦克风按钮 |
| `record.autoSubmit` | `false` | 转写结果是否直接提交（`false` 时仅回填草稿） |
| `stt.engine` | `'auto'` | STT 引擎：`auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS 引擎：`auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | 本地合成音频导出目录（不落入代码工作区） |
| `announce.enabled` | `true` | 事件语音播报总开关 |
| `interrupt` | `true` | 开始说话时是否立即停止当前播放 |
| `maxSpeakChars` | `20000` | `speak` 工具单次朗读字符上限（1..100000） |

## 安全边界、权限与已知限制

- **声明权限**：`network:outbound`（仅限配置的远端引擎如 `edge-tts` / FunASR）、`subprocess:spawn`（本地 `whisper.cpp` / `piper`）、`fs:write`（受限音频导出目录）。
- **安全上下文限制**：浏览器麦克风 API 仅在 `https://` 或 `http://localhost` / `http://127.0.0.1` 下可用；通过局域网 HTTP IP 访问时请改用 HTTPS 反代或 SSH 端口转发。
- **本地引擎前置安装**：`edge-tts`、`piper`、`whisper.cpp` 可执行文件与模型需由用户自行安装；浏览器引擎在客户端合成，不产出 `audioPath`。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 客户端 `web` · 协议 `harness-profile` · 许可证 `Apache-2.0`
<!-- /automd:compat -->

## 扩展与进阶

- **与其他消息插件联动**：若下游消息插件（如 `dsh-wechat`）要求文件路径位于会话工作区内，可将 `tts.export.dir` 指向 `<workspace>/.dsh-talk-audio` 以直接复用 `speak` 返回的 `audioPath`。
- **全离线本地方案**：组合配置 `stt.engine: whisper` 与 `tts.engine: piper` 即可实现零外联的本地双向语音交互。

## FAQ

**Q：录音和合成音频会被写进模型上下文或会话日志吗？**
不会。音频字节只进入有界内存缓存与受限导出目录，永不进入模型上下文；仅导出路径 `audioPath` 会作为 `speak` 工具结果返回。

**Q：在局域网另一台设备上打开 Web UI 为什么麦克风不可用？**
浏览器限制 `getUserMedia` / Web Speech 只能在安全上下文中运行。请通过 HTTPS 或 SSH 端口转发到 `localhost` 后打开。

## 生态与互操作

`dsh-talk` 是 PerryLink DSH 插件家族成员，可与 `dsh-phone-inbox`、`dsh-composer-history` 等插件组合使用。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run lint && pnpm test
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
