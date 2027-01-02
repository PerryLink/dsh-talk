# dsh-talk

> マイクを押して話すと返答が読み上げられ——話し始めた瞬間に再生が止まります。

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-talk
```

> コミュニティ製プラグインであり、DeepSeek 公式とは無関係です。正規リポジトリ：`PerryLink/dsh-talk`（Gitee ミラーあり）。

![DSH Web UI 実機スクリーンショット：dsh-talk がプラグインページに登録した Talk 音声設定タブ](docs/assets/dsh-talk-plugins-tab-real.png)

*DSH Web UI 実機キャプチャ（2026-12-13、DSH `dsh-v0.3.0-rc.1`）：Plugins → Talk 音声設定タブ。*

### インストール直後に試す最初の一言

> 入力欄左側のマイクボタンで音声入力するか、モデルに `speak` ツールで返答を読み上げさせ、「Plugins → Talk」タブで STT/TTS エンジンを切り替えてみてください。

## 概要

`dsh-talk` は DeepSeek Harness に音声ファースト（voice-first）のセッションループをもたらします。入力欄のマイク録音と音声認識（ブラウザ Web Speech・FunASR HTTP・ローカル `whisper.cpp`）、モデルの返答を読み上げる `speak` ツール（ブラウザ音声・`edge-tts`・ローカル `piper`）、ターン完了・承認待ち・エラー時のイベント読み上げ、さらに発話割り込み停止を備えています。

## クイックスタート

1. Web プロファイルにプラグインをインストールします：

```sh
dsh plugin --profile web add dsh-talk
```

2. ゼロ設定ですぐに使えます：既定ではブラウザの Web Speech と `SpeechSynthesis` を使用します。完全オフラインにしたい場合は `whisper.cpp` と `piper` のモデルパスを指定してください。
3. Web GUI を再読み込みし、入力欄左のマイクを押して話すか、モデルに `speak` を呼び出させます。「Plugins → Talk」タブでエンジンや通知を切り替えられます。

## 主な機能

- **マルチエンジン双方向音声チャネル**：STT は `auto` / `web` / `funasr` / `whisper`、TTS は `auto` / `browser` / `edge-tts` / `piper` のフォールバックに対応します。
- **発話割り込みと VAD 無音自動停止**：マイク押下や発話開始で `talk/interrupt` が即座に再生を停止。MediaRecorder エネルギー VAD による自動停止と任意自動送信（`record.autoSubmit`）に対応。
- **ノンブロッキング・イベントアナウンス**：ターン完了・承認待ち・エラーを自動通知。`approval/request` リスナーは常に `next()` へ委譲し、承認をブロックしません。
- **制限ディレクトリへの音声書き出し**：ローカル TTS の合成音声は `tts.export.dir`（既定 `<home>/.dsh-talk/audio`、期間と件数で自動整理）へ保存され、`speak` の結果として `audioPath` を返します。

## 動作の仕組み

![dsh-talk 双方向音声ループ：ブラウザマイクと VAD が talk/transcribe でホスト STT へ渡り、speak とイベント通知がホスト TTS で合成・キャッシュ・書き出し再生され、talk/interrupt で割り込み可能](docs/assets/dsh-talk-flow-v5-light.svg)

Typert Remote（`talk:*`）でブラウザとホストを接続します。上り音声はブラウザまたはホスト STT で文字起こしされて下書きに反映され、下り `speak` とイベント通知は TTS で合成されて有界メモリキャッシュと出力先へ保存されます。音声バイト自体はモデルコンテキストへ入りません。

## コマンド・ツール・UI

| エントリー | 種別 | 説明 |
|---|---|---|
| `speak` | ツール | 指定テキストを読み上げ（単発でエンジン/話者の上書き可）、ローカルエンジンでは `audioPath` を返却 |
| マイクボタン | `conversation.input.left` スロット | 録音・VAD 停止・文字起こしと下書き反映（または自動送信）、押下時に再生中断 |
| Talk 設定タブ | `plugins.tab` (`talk`) | STT/TTS エンジン、言語、イベント通知の切り替えを追記パッチで保存 |
| `talk:*` | Typert Remote | `status`、`audio`、`transcribe`、`applySettings`、`interrupt` を提供 |

## 設定

代表的な 8 個の設定キーを示します。全 32 キーと自動整理ルールは [docs/configuration.md](docs/configuration.md) を参照してください。

| 設定キー | デフォルト | 説明 |
|---|---|---|
| `record.enabled` | `true` | 入力欄のマイクボタンを表示するか |
| `record.autoSubmit` | `false` | 文字起こし結果を自動送信するか（`false` は下書き入力のみ） |
| `stt.engine` | `'auto'` | STT エンジン：`auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS エンジン：`auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | ローカル合成音声の出力ディレクトリ |
| `announce.enabled` | `true` | イベント音声通知のマスタースイッチ |
| `interrupt` | `true` | 話し始めたときに現在の再生を即座に停止するか |
| `maxSpeakChars` | `20000` | `speak` ツール 1 回あたりの最大文字数（1..100000） |

## セキュリティ境界・権限・既知の制限

- **宣言権限**：`network:outbound`（設定済みの `edge-tts` / FunASR 等の外部エンジンのみ）、`subprocess:spawn`（ローカル `whisper.cpp` / `piper`）、`fs:write`（制限された音声出力先）。
- **セキュアコンテキスト制約**：ブラウザのマイク API は HTTPS または `localhost` / `127.0.0.1` でのみ動作します。LAN 経由の HTTP IP では HTTPS リバースプロキシまたは SSH ポートフォワードをご利用ください。
- **ローカルエンジンの事前導入**：`edge-tts`、`piper`、`whisper.cpp` の実行ファイルとモデルはユーザー側で導入が必要です。ブラウザエンジンはクライアント合成のため `audioPath` を生成しません。

## 互換性

DSH `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）· Node `^24.22.3 || >=26.13.1` · クライアント `web` · プロトコル `harness-profile` · ライセンス `Apache-2.0`

## 拡張と応用

- **メッセージ系プラグインとの連携**：下流プラグインがワークスペース内パスを要求する場合は `tts.export.dir` を `<workspace>/.dsh-talk-audio` に設定して `audioPath` を直接再利用できます。
- **完全オフライン構成**：`stt.engine: whisper` と `tts.engine: piper` を組み合わせれば外部通信なしの双方向音声対話が可能です。

## FAQ

**Q：録音や合成音声はモデルコンテキストやセッションログに書き込まれますか？**
いいえ。音声バイトは有界メモリキャッシュと制限出力ディレクトリのみに留まり、モデルには `audioPath` のみが返されます。

**Q：LAN 上の別端末から Web UI を開くとマイクが使えないのはなぜですか？**
ブラウザ仕様により `getUserMedia` / Web Speech はセキュアコンテキストでのみ許可されます。HTTPS または SSH ポートフォワードで `localhost` から開いてください。

## エコシステムと相互運用

`dsh-talk` は PerryLink DSH プラグインファミリーの一員で、`dsh-phone-inbox` や `dsh-composer-history` 等と組み合わせて使えます。全一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```sh
pnpm install
pnpm run lint && pnpm test
```

[Apache-2.0](LICENSE) ライセンスのもとで公開されています。
