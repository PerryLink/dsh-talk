# dsh-talk

> 按下麥克風說話，回覆會直接念出來——你一開口說話，播報立刻停止。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-talk
```

> 社群外掛，與 DeepSeek 官方無關。唯一上游倉庫：`PerryLink/dsh-talk`（另提供 Gitee 鏡像）。

![DSH Web UI 實機截圖：dsh-talk 在外掛頁註冊的語音（Talk）設定分頁](docs/assets/dsh-talk-plugins-tab-real.png)

*DSH Web UI 實機截圖（2026-12-13，DSH `dsh-v0.3.0-rc.1`）：Plugins → Talk 語音設定分頁。*

### 裝完後第一句試試

> 點擊輸入框左側麥克風錄音轉寫，或請模型呼叫 `speak` 工具朗讀回覆，在「外掛 → Talk」切換 STT/TTS 引擎。

## 簡介

`dsh-talk` 為 DeepSeek Harness 打造完整的語音優先（voice-first）工作階段閉環：在輸入框旁新增麥克風錄音與語音轉文字（支援瀏覽器 Web Speech、FunASR HTTP 服務或本機 `whisper.cpp`），提供 `speak` 工具讓模型朗讀回覆（支援瀏覽器語音、`edge-tts` 或本機 `piper`），並在回合完成、待審批與發生錯誤時提供可靜音事件播報與開口即打斷。

## 快速上手

1. 將外掛安裝至 Web profile：

```sh
dsh plugin --profile web add dsh-talk
```

2. 零設定即可啟動：預設採用瀏覽器 Web Speech 轉寫與 `SpeechSynthesis` 朗讀；如需完全離線，可在設定中指定 `whisper.cpp` 與 `piper` 模型路徑。
3. 重新載入 Web GUI 後，點擊輸入框左側麥克風說話，或在工作階段請模型呼叫 `speak` 工具朗讀回覆，亦可於「外掛 → Talk」分頁切換引擎與播報開關。

## 核心能力

- **多引擎雙向語音通道**：STT 支援 `auto` / `web` / `funasr` / `whisper` 階梯降級；TTS 支援 `auto` / `browser` / `edge-tts` / `piper` 階梯降級並可回退至瀏覽器語音。
- **開口即打斷與 VAD 靜音停錄**：按下麥克風或開始說話即經 `talk/interrupt` 停止目前播報；支援 MediaRecorder 能量 VAD 自動停錄與可選自動送出（`record.autoSubmit`）。
- **非阻塞事件播報**：回合完成、待審批與錯誤事件自動語音播報，`approval/request` 監聽器始終透過 `next()` 委派，絕不阻塞審批流程。
- **受限目錄音訊匯出與跨外掛複用**：本機 TTS 合成音訊會同步匯出至 `tts.export.dir`（預設 `<home>/.dsh-talk/audio`，依時間與數量自動清理），並於 `speak` 結果回傳 `audioPath`。

## 工作原理

![dsh-talk 雙向語音迴路：瀏覽器麥克風與 VAD 經 talk/transcribe 進入宿主 STT 引擎，speak 工具與事件播報經宿主 TTS 階梯合成並快取匯出後回傳播放，同時支援 talk/interrupt 打斷](docs/assets/dsh-talk-flow-v5-light.svg)

外掛透過 Typert Remote（`talk:*`）連結瀏覽器與宿主：上行音訊於瀏覽器或宿主 STT 轉寫後回填草稿，下行 `speak` 與事件播報經 TTS 合成並寫入有界記憶體快取與匯出目錄，音訊位元組永不進入模型上下文。

## 指令、工具與介面

| 入口 | 類型 | 作用說明 |
|---|---|---|
| `speak` | 工具 | 朗讀指定文字（支援單次覆寫引擎/音色），本機引擎同步回傳 `audioPath` |
| 麥克風按鈕 | `conversation.input.left` 插槽 | 錄音、VAD 停錄、轉寫並回填草稿（或直接送出），按下即打斷播報 |
| Talk 設定分頁 | `plugins.tab` (`talk`) | 切換 STT/TTS 引擎、語言與事件播報開關，以追加式 patch 儲存 |
| `talk:*` | Typert Remote | 提供 `status`、`audio`、`transcribe`、`applySettings`、`interrupt` 介面 |

## 設定

以下列出最常用的 8 個核心設定鍵；全部 32 個設定鍵、預設值與匯出清理規則見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 預設值 | 說明 |
|---|---|---|
| `record.enabled` | `true` | 是否顯示輸入框麥克風按鈕 |
| `record.autoSubmit` | `false` | 轉寫結果是否直接送出（`false` 僅回填草稿） |
| `stt.engine` | `'auto'` | STT 引擎：`auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS 引擎：`auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | 本機合成音訊匯出目錄（不落入程式碼工作區） |
| `announce.enabled` | `true` | 事件語音播報總開關 |
| `interrupt` | `true` | 開始說話時是否立即停止目前播放 |
| `maxSpeakChars` | `20000` | `speak` 工具單次朗讀字元上限（1..100000） |

## 安全邊界、權限與已知限制

- **宣告權限**：`network:outbound`（僅限所設定之遠端引擎如 `edge-tts` / FunASR）、`subprocess:spawn`（本機 `whisper.cpp` / `piper`）、`fs:write`（受限音訊匯出目錄）。
- **安全上下文限制**：瀏覽器麥克風 API 僅於 HTTPS 或 `localhost` / `127.0.0.1` 可用；若經區域網路 IP 存取請改用 HTTPS 反向代理或 SSH 連接埠轉發。
- **本機引擎前置安裝**：`edge-tts`、`piper`、`whisper.cpp` 執行檔與模型需由使用者自行安裝；瀏覽器引擎在用戶端合成，不產生 `audioPath`。

## 相容性

DSH `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node `^24.22.3 || >=26.13.1` · 用戶端 `web` · 協定 `harness-profile` · 授權 `Apache-2.0`

## 擴充與進階

- **與其他訊息外掛聯動**：若下游外掛要求檔案位於工作區內，可將 `tts.export.dir` 指向 `<workspace>/.dsh-talk-audio` 以直接複用 `speak` 回傳的 `audioPath`。
- **全離線本機方案**：搭配 `stt.engine: whisper` 與 `tts.engine: piper` 即可實現零外連的本機雙向語音互動。

## FAQ

**Q：錄音與合成音訊會被寫入模型上下文或工作階段日誌嗎？**
不會。音訊位元組僅存在於有界記憶體快取與受限匯出目錄，永不進入模型上下文；僅匯出路徑 `audioPath` 會作為 `speak` 工具結果回傳。

**Q：在區域網路另一台裝置開啟 Web UI 為何無法使用麥克風？**
瀏覽器限制 `getUserMedia` / Web Speech 只能在安全上下文中執行。請透過 HTTPS 或 SSH 連接埠轉發至 `localhost` 後開啟。

## 生態與互操作

`dsh-talk` 是 PerryLink DSH 外掛家族成員，可與 `dsh-phone-inbox`、`dsh-composer-history` 等外掛組合使用。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
pnpm run lint && pnpm test
```

採用 [Apache-2.0](LICENSE) 授權條款開源。
