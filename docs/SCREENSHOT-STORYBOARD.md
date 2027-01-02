# dsh-talk 截图与视觉资产分镜脚本

## 既有资产清单（保留不动）

- `docs/assets/dsh-talk-plugins-tab-real.png`：DSH Web UI 真实截图（Plugins → Talk 语音设置标签页）。
- `docs/assets/dsh-talk-flow-v5-light.svg`：双向语音环路流程图（浏览器麦克风/VAD -> `talk/transcribe` -> STT 引擎；`speak` 工具/事件播报 -> TTS 引擎 -> 缓存与导出播放 + `talk/interrupt`）。
- `docs/social-preview.png`：仓库社交预览图。

## 补拍 / 迭代建议分镜（1440×900，脱敏环境）

1. **镜 1：输入框麦克风按钮与录音状态**
   - 画面：Web UI 会话输入框左侧麦克风按钮处于录音/VAD 波形状态，转写文本回填至草稿区。
   - 脱敏检查：不含个人路径与真实账号。
2. **镜 2：`speak` 工具朗读与 `audioPath` 返回**
   - 画面：会话中模型调用 `speak` 工具，展示播报状态与脱敏后的音频导出结果。
3. **镜 3：Plugins → Talk 设置面板**
   - 画面：展示 STT/TTS 引擎下拉选择、事件播报开关与保存确认。
