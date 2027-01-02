# dsh-talk

> 마이크를 눌러 말하면 답변이 음성으로 들리고—말을 시작하는 순간 재생이 즉시 멈춥니다.

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-talk
```

> 커뮤니티 플러그인이며 DeepSeek 공식 프로젝트와 무관합니다. 공식 업스트림 저장소: `PerryLink/dsh-talk` (Gitee 미러 제공).

![DSH Web UI 실제 스크린샷: dsh-talk가 플러그인 페이지에 등록한 Talk 음성 설정 탭](docs/assets/dsh-talk-plugins-tab-real.png)

*DSH Web UI 실제 캡처(2026-12-13, DSH `dsh-v0.3.0-rc.1`): Plugins → Talk 음성 설정 탭.*

### 설치 직후 첫 실행 예시

> 입력창 왼쪽 마이크 버튼으로 녹음·전사하거나 모델에 `speak` 도구로 답변 읽기를 요청하고, 「Plugins → Talk」 탭에서 STT/TTS 엔진을 전환해 보세요.

## 소개

`dsh-talk`는 DeepSeek Harness에 음성 우선(voice-first) 세션 루프를 제공합니다. 입력창 옆 마이크 녹음 및 음성-텍스트 변환(브라우저 Web Speech, FunASR HTTP, 로컬 `whisper.cpp`), 모델 답변을 읽어주는 `speak` 도구(브라우저 음성, `edge-tts`, 로컬 `piper`), 턴 완료·승인 대기·오류 이벤트 음성 안내 및 발화 시 즉시 중단 기능을 갖추고 있습니다.

## 빠른 시작

1. Web 프로파일에 플러그인을 설치합니다:

```sh
dsh plugin --profile web add dsh-talk
```

2. 별도 설정 없이 바로 시작할 수 있습니다: 기본값으로 브라우저 Web Speech와 `SpeechSynthesis`를 사용하며, 완전 오프라인이 필요하면 `whisper.cpp`와 `piper` 모델 경로를 지정하세요.
3. Web GUI를 새로 고친 뒤 입력창 왼쪽 마이크를 눌러 말하거나 `speak` 도구 호출을 요청하고, 「Plugins → Talk」 탭에서 엔진과 안내 옵션을 조정하세요.

## 핵심 기능

- **다중 엔진 양방향 음성 채널**: STT는 `auto` / `web` / `funasr` / `whisper`, TTS는 `auto` / `browser` / `edge-tts` / `piper` 폴백 체인을 지원합니다.
- **발화 시 즉시 중단 및 VAD 무음 정지**: 마이크를 누르거나 말을 시작하면 `talk/interrupt`로 재생을 즉시 멈추며, MediaRecorder 에너지 VAD 자동 정지와 선택적 자동 전송(`record.autoSubmit`)을 지원합니다.
- **논블로킹 이벤트 안내**: 턴 완료, 승인 대기, 오류 이벤트를 자동으로 안내하며 `approval/request` 리스너는 항상 `next()`로 위임해 승인을 막지 않습니다.
- **제한 디렉터리 오디오 내보내기**: 로컬 TTS 합성 오디오는 `tts.export.dir`(기본 `<home>/.dsh-talk/audio`, 기간·개수 기준 자동 정리)에 저장되며 `speak` 결과로 `audioPath`를 반환합니다.

## 작동 원리

![dsh-talk 양방향 음성 루프: 브라우저 마이크와 VAD가 talk/transcribe를 통해 호스트 STT로 전달되고, speak 및 이벤트 안내가 호스트 TTS에서 합성·캐시·내보내기 재생되며 talk/interrupt로 중단 가능](docs/assets/dsh-talk-flow-v5-light.svg)

Typert Remote(`talk:*`)로 브라우저와 호스트를 연결합니다. 상행 오디오는 브라우저 또는 호스트 STT에서 전사되어 입력 초안에 채워지며, 하행 `speak`와 이벤트 안내는 TTS 합성 후 유한 메모리 캐시와 내보내기 디렉터리에 저장됩니다. 오디오 바이트는 모델 컨텍스트에 절대 들어가지 않습니다.

## 명령어, 도구 및 UI

| 진입점 | 유형 | 설명 |
|---|---|---|
| `speak` | 도구 | 지정 텍스트를 낭독(단발 엔진/음성 재정의 지원), 로컬 엔진은 `audioPath` 반환 |
| 마이크 버튼 | `conversation.input.left` 슬롯 | 녹음, VAD 정지, 전사 후 초안 채우기(또는 자동 전송), 클릭 시 재생 중단 |
| Talk 설정 탭 | `plugins.tab` (`talk`) | STT/TTS 엔진, 언어, 이벤트 안내 스위치를 추가식 패치로 저장 |
| `talk:*` | Typert Remote | `status`, `audio`, `transcribe`, `applySettings`, `interrupt` 인터페이스 제공 |

## 구성

가장 자주 쓰는 8개 핵심 설정 키입니다. 전체 32개 설정 키와 정리 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 설정 키 | 기본값 | 설명 |
|---|---|---|
| `record.enabled` | `true` | 입력창 마이크 버튼 표시 여부 |
| `record.autoSubmit` | `false` | 전사 결과 자동 전송 여부(`false`는 초안만 채움) |
| `stt.engine` | `'auto'` | STT 엔진: `auto` / `web` / `funasr` / `whisper` |
| `tts.engine` | `'auto'` | TTS 엔진: `auto` / `browser` / `edge-tts` / `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | 로컬 합성 오디오 내보내기 디렉터리 |
| `announce.enabled` | `true` | 이벤트 음성 안내 마스터 스위치 |
| `interrupt` | `true` | 말을 시작할 때 현재 재생을 즉시 중단할지 여부 |
| `maxSpeakChars` | `20000` | `speak` 도구 1회 최대 낭독 문자 수(1..100000) |

## 보안 경계, 권한 및 알려진 제한 사항

- **선언 권한**: `network:outbound`(설정한 `edge-tts` / FunASR 등 원격 엔진 한정), `subprocess:spawn`(로컬 `whisper.cpp` / `piper`), `fs:write`(제한된 오디오 내보내기 디렉터리).
- **보안 컨텍스트 제약**: 브라우저 마이크 API는 HTTPS 또는 `localhost` / `127.0.0.1`에서만 동작합니다. LAN HTTP IP 접속 시 HTTPS 리버스 프록시나 SSH 포트 포워딩을 사용하세요.
- **로컬 엔진 사전 설치**: `edge-tts`, `piper`, `whisper.cpp` 실행 파일과 모델은 사용자가 직접 설치해야 하며, 브라우저 엔진은 클라이언트에서 합성하므로 `audioPath`를 생성하지 않습니다.

## 호환성

DSH `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 정렬) · Node `^24.22.3 || >=26.13.1` · 클라이언트 `web` · 프로토콜 `harness-profile` · 라이선스 `Apache-2.0`

## 확장 및 고급 활용

- **메시징 플러그인 연동**: 하위 플러그인이 워크스페이스 내 경로를 요구하면 `tts.export.dir`을 `<workspace>/.dsh-talk-audio`로 지정해 `speak`의 `audioPath`를 바로 재사용할 수 있습니다.
- **완전 오프라인 구성**: `stt.engine: whisper`와 `tts.engine: piper`를 조합하면 외부 통신 없는 로컬 양방향 음성 대화가 가능합니다.

## FAQ

**Q: 녹음이나 합성 오디오가 모델 컨텍스트나 세션 로그에 기록되나요?**
아니요. 오디오 바이트는 유한 메모리 캐시와 제한 내보내기 디렉터리에서만 관리되며 모델에는 `audioPath`만 전달됩니다.

**Q: LAN의 다른 기기에서 Web UI를 열었을 때 마이크가 안 되는 이유는 무엇인가요?**
브라우저는 보안 컨텍스트에서만 `getUserMedia` / Web Speech를 허용합니다. HTTPS 또는 SSH 포트 포워딩으로 `localhost`에서 접속하세요.

## 생태계 및 상호운용성

`dsh-talk`는 PerryLink DSH 플러그인 패밀리의 구성원으로 `dsh-phone-inbox`, `dsh-composer-history` 등과 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run lint && pnpm test
```

[Apache-2.0](LICENSE) 라이선스로 공개되어 있습니다.
