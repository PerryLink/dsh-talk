# dsh-talk

按下麦克风说话，回复被念出来——你一开始说话，播报就停。

![DSH Web UI 真实截图：dsh-talk 在插件页注册的语音（Talk）设置标签页](assets/dsh-talk-plugins-tab-real.png)

## 一句话能做什么

为 DeepSeek Harness 构建语音优先会话闭环：在输入框左侧提供麦克风录音与语音转文字（支持 Web Speech、FunASR HTTP、本地 `whisper.cpp`），提供 `speak` 工具朗读回复（支持浏览器语音、`edge-tts`、本地 `piper`），并内置回合/审批/错误事件播报与开口即打断。

## 装完后第一句试试

- 点击输入框左侧麦克风录音并自动转写回填草稿。
- 让模型调用 `speak` 工具将长回复朗读出来，开口说话即可立即打断当前播放。
- 打开「插件 → Talk」标签页切换 STT/TTS 引擎、语言与事件播报开关。

## 核心特性

- **多引擎阶梯降级**：STT 支持 `auto` / `web` / `funasr` / `whisper`；TTS 支持 `auto` / `browser` / `edge-tts` / `piper`，开箱零配置即可用浏览器语音，也可全离线运行 `whisper.cpp` + `piper`。
- **说话即打断与 VAD 停录**：按下麦克风或开始说话经 `talk/interrupt` 立即停止播报；支持 MediaRecorder 能量 VAD 自动停录与可选自动提交（`record.autoSubmit`）。
- **非阻塞事件播报**：回合完成、待审批与错误事件自动播报，`approval/request` 监听器始终透传 `next()`，绝不阻塞审批。
- **音频不进上下文**：音频字节仅在有界内存缓存与 `tts.export.dir` 受限目录中流转，`speak` 仅向模型返回 `audioPath`。

## 安装命令

```sh
dsh plugin --profile web add dsh-talk
```

## 常用配置项

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `record.enabled` | `true` | 是否显示输入框麦克风按钮 |
| `record.autoSubmit` | `false` | 转写结果是否直接提交（`false` 仅回填草稿） |
| `stt.engine` | `'auto'` | STT 引擎：`auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS 引擎：`auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | 本地合成音频导出目录（不落入代码工作区） |
| `announce.enabled` | `true` | 事件语音播报总开关 |
| `interrupt` | `true` | 开始说话时是否立即停止当前播放 |
| `maxSpeakChars` | `20000` | `speak` 工具单次朗读字符上限（1..100000） |

完整 32 个配置键说明见 `docs/configuration.md`，开源许可证为 Apache-2.0。
