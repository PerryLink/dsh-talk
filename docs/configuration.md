# dsh-talk 完整配置参考

所有可调项均为 Schemastery `Config` 字段，可在 profile patch 或插件页的「语音（Talk）」设置标签页中修改。

| 配置键 | 默认值 | 说明 |
|---|---|---|
| `record.enabled` | `true` | 是否显示输入框旁的麦克风按钮 |
| `record.hotkey` | *(无)* | 可选录音切换快捷键，如 `"alt+r"` |
| `record.maxSeconds` | `60` | 单次录音时长上限（秒，范围 1..600） |
| `record.autoSubmit` | `false` | 转写结果直接作为用户消息提交（`false` 时仅回填草稿） |
| `record.vad.enabled` | `true` | 是否开启 MediaRecorder 语音活动检测（静音自动停录） |
| `record.vad.silenceMs` | `1500` | VAD 判定静音结束录音的持续毫秒数 |
| `record.vad.energyThreshold` | `0.01` | VAD 语音能量阈值 |
| `stt.engine` | `auto` | 语音转文字引擎：`auto` / `web` / `funasr` / `whisper` |
| `stt.language` | `auto` | BCP-47 语言代码或 `auto` |
| `stt.interim` | `true` | 是否在 Web Speech 识别期间显示中间转写结果 |
| `stt.silenceFinaliseMs` | `4000` | 连续 Web Speech 无语音活动达到此毫秒数后定稿（500..15000） |
| `stt.funasr.url` | *(无)* | FunASR HTTP 推理端点（引擎为 `funasr` 时必填） |
| `stt.whisper.modelPath` | *(无)* | `whisper.cpp` 模型路径（引擎为 `whisper` 时必填） |
| `tts.engine` | `auto` | 文字转语音引擎：`auto` / `browser` / `edge-tts` / `piper` |
| `tts.rate` | `0` | `edge-tts` / `piper` 语速偏移百分比（-50..50） |
| `tts.fallbackToBrowser` | `true` | 本地 TTS 引擎失败时是否回退浏览器语音 |
| `tts.browser.voiceName` | *(无)* | 首选浏览器语音名称；未匹配时使用系统默认语音 |
| `tts.browser.rate` | `1` | 浏览器 `SpeechSynthesis` 语速（0.1..10） |
| `tts.browser.pitch` | `1` | 浏览器 `SpeechSynthesis` 音高（0..2） |
| `tts.piper.modelPath` | *(无)* | `piper` 语音模型路径（引擎为 `piper` 时必填） |
| `tts.export.enabled` | `true` | 是否将本地合成音频写入文件并在 `speak` 结果返回 `audioPath` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | 音频导出目录；相对路径按家目录解析，不落入代码工作区 |
| `tts.export.maxFiles` | `20` | 导出目录最多保留的文件数（1..1000） |
| `tts.export.maxAgeMinutes` | `1440` | 导出文件最长保留分钟数（1..10080） |
| `announce.enabled` | `true` | 事件语音播报总开关 |
| `announce.onTurnEnd` | `true` | 回合完成时是否播报 |
| `announce.onApproval` | `true` | 待审批请求出现时是否播报（waterfall 安全，不阻塞审批） |
| `announce.onError` | `true` | 发生错误时是否播报 |
| `announce.messages.*` | *"Turn complete." 等* | 三类事件的可自定义播报话术 |
| `interrupt` | `true` | 用户开始说话或按下麦克风时是否立即打断当前播放 |
| `maxSpeakChars` | `20000` | `speak` 工具单次朗读文本上限（1..100000） |
| `maxAudioCacheBytes` | `8388608` | 内存合成音频缓存字节上限（1 MiB..64 MiB） |
