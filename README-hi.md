# dsh-talk

> माइक दबाएँ और बोलें; उत्तर बोलकर सुनाया जाता है—और जैसे ही आप बोलना शुरू करते हैं, प्लेबैक तुरंत रुक जाता है।

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-talk/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-talk/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-talk?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-talk) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-talk?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-talk?ref=badge)

```sh
dsh plugin --profile web add dsh-talk
```

> सामुदायिक प्लगइन, DeepSeek से असंबद्ध। आधिकारिक रिपॉजिटरी: [PerryLink/dsh-talk](https://github.com/PerryLink/dsh-talk) ([Gitee mirror](https://gitee.com/perrylink/dsh-talk))।

![Real DSH Web UI screenshot: Talk settings tab registered by dsh-talk on the Plugins page](docs/assets/dsh-talk-plugins-tab-real.png)

*वास्तविक DSH Web UI स्क्रीनशॉट (2026-12-13, DSH `dsh-v0.3.0-rc.1`): Plugins → Talk सेटिंग्स टैब।*

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **20,428** (2026-08-17 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-08-17:2026-12-21/dsh-talk); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## परिचय

`dsh-talk` DeepSeek Harness के लिए एक संपूर्ण वॉइस-फर्स्ट सेशन लूप प्रदान करता है: ब्राउज़र या स्थानीय स्पीच-टू-टेक्स्ट (Web Speech, FunASR HTTP, या स्थानीय `whisper.cpp`) के साथ कंपोज़र माइक्रोफ़ोन बटन, बोलकर उत्तर देने के लिए `speak` टूल (ब्राउज़र स्पीच, `edge-tts`, या स्थानीय `piper`), टर्न पूर्णता/अनुमोदन/त्रुटियों के लिए म्यूट करने योग्य इवेंट घोषणाएँ, और तुरंत बोलकर प्लेबैक रोकने (speak-to-interrupt) की सुविधा।

## त्वरित शुरुआत

1. अपने Web प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-talk
```

2. तुरंत उपयोग के लिए किसी कॉन्फ़िगरेशन की आवश्यकता नहीं है: ब्राउज़र Web Speech ट्रांसक्रिप्शन संभालता है और `SpeechSynthesis` प्लेबैक संभालता है; पूरी तरह ऑफ़लाइन संचालन के लिए `whisper.cpp` और `piper` मॉडल पथ कॉन्फ़िगर करें।
3. Web GUI को रीलोड करें, डिक्टेट करने के लिए कंपोज़र के पास माइक्रोफ़ोन बटन पर क्लिक करें, मॉडल से `speak` टूल कॉल करने को कहें, या **Plugins → Talk** में इंजन और घोषणाएँ समायोजित करें।

## मुख्य क्षमताएँ

- **मल्टी-इंजन STT और TTS सीढ़ी**: STT `auto`, `web`, `funasr`, और `whisper` का समर्थन करता है; TTS `auto`, `browser`, `edge-tts`, और `piper` का समर्थन करता है तथा ब्राउज़र स्पीच पर वैकल्पिक फ़ॉलबैक देता है।
- **Speak-to-Interrupt और Energy VAD**: बोलना शुरू करने या माइक दबाने पर `talk/interrupt` के माध्यम से सक्रिय प्लेबैक तुरंत रुक जाता है; MediaRecorder VAD चुप्पी पर स्वतः रुकता है और वैकल्पिक `record.autoSubmit` का समर्थन करता है।
- **नॉन-ब्लॉकिंग इवेंट घोषणाएँ**: टर्न समाप्ति, लंबित अनुमोदन और त्रुटियों की बोलकर घोषणा करता है; `approval/request` लिसनर हमेशा `next()` के माध्यम से आगे बढ़ता है और कभी अनुमोदन गेट को ब्लॉक नहीं करता।
- **डाउनस्ट्रीम टूल्स के लिए सीमित ऑडियो एक्सपोर्ट**: स्थानीय TTS इंजन ऑडियो फ़ाइलों को `tts.export.dir` (डिफ़ॉल्ट `<home>/.dsh-talk/audio`, आयु और फ़ाइल संख्या के अनुसार स्वतः साफ़) में भी सहेजते हैं और `speak` टूल के परिणाम में `audioPath` लौटाते हैं।

## यह कैसे काम करता है

![dsh-talk bidirectional voice loop: browser mic and VAD transcribe via talk/transcribe on host STT engines; speak tool and announcements synthesize via host TTS engines with bounded cache and export while talk/interrupt stops playback](docs/assets/dsh-talk-flow-v5-light.svg)

ब्राउज़र और होस्ट `talk:*` Typert Remote नेमस्पेस के माध्यम से संवाद करते हैं। कैप्चर की गई आवाज़ कंपोज़र ड्राफ़्ट में ट्रांसक्राइब होती है (या सीधे सबमिट होती है), जबकि `speak` कॉल और घोषणाएँ मॉडल संदर्भ में कच्चे ऑडियो बाइट्स डाले बिना एक सीमित मेमोरी कैश और एक्सपोर्ट निर्देशिका में संश्लेषित होती हैं।

## कमांड, टूल्स और UI

| सतह | प्रकार | उद्देश्य |
|---|---|---|
| `speak` | Tool | टेक्स्ट को बोलकर सुनाएँ (प्रति-कॉल इंजन/आवाज़ ओवरराइड के साथ) और स्थानीय इंजनों के लिए `audioPath` लौटाएँ |
| Microphone Button | `conversation.input.left` slot | रिकॉर्ड करें, VAD के माध्यम से स्वतः रोकें, ड्राफ़्ट/सबमिट में ट्रांसक्राइब करें और प्लेबैक रोकें |
| Talk Settings Tab | `plugins.tab` (`talk`) | केवल-जोड़ने वाले पैच के माध्यम से STT/TTS इंजन, भाषा और घोषणा टॉगल कॉन्फ़िगर करें |
| `talk:*` | Typert Remote | होस्ट एंडपॉइंट: `status`, `audio`, `transcribe`, `applySettings`, `interrupt` |

## कॉन्फ़िगरेशन

नीचे 8 सबसे सामान्य कॉन्फ़िगरेशन कुंजियाँ सूचीबद्ध हैं। सभी 32 कुंजियों, डिफ़ॉल्ट और ऑडियो-एक्सपोर्ट प्रूनिंग नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

| Key | Default | विवरण |
|---|---|---|
| `record.enabled` | `true` | कंपोज़र में माइक्रोफ़ोन बटन दिखाएँ |
| `record.autoSubmit` | `false` | ड्राफ़्ट भरने के बजाय ट्रांसक्राइब किया गया टेक्स्ट सीधे सबमिट करें |
| `stt.engine` | `'auto'` | स्पीच-टू-टेक्स्ट इंजन: `auto`, `web`, `funasr`, या `whisper` |
| `tts.engine` | `'auto'` | टेक्स्ट-टू-स्पीच इंजन: `auto`, `browser`, `edge-tts`, या `piper` |
| `tts.export.dir` | `<home>/.dsh-talk/audio` | एक्सपोर्ट की गई स्थानीय TTS ऑडियो फ़ाइलों के लिए सीमित निर्देशिका |
| `announce.enabled` | `true` | बोली जाने वाली इवेंट घोषणाओं के लिए मास्टर टॉगल |
| `interrupt` | `true` | उपयोगकर्ता के बोलना शुरू करने पर सक्रिय प्लेबैक तुरंत रोकें |
| `maxSpeakChars` | `20000` | `speak` टूल द्वारा स्वीकार की जाने वाली अधिकतम टेक्स्ट लंबाई (1..100000) |

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **घोषित अनुमतियाँ**: `network:outbound` (केवल कॉन्फ़िगर किए गए रिमोट इंजनों जैसे `edge-tts` या FunASR के लिए), `subprocess:spawn` (स्थानीय `whisper.cpp`/`piper`), `fs:write` (सीमित ऑडियो एक्सपोर्ट निर्देशिका)।
- **सुरक्षित संदर्भ आवश्यकता**: ब्राउज़र माइक्रोफ़ोन API के लिए `https://` या `http://localhost` / `http://127.0.0.1` आवश्यक है; LAN पर रिमोट ब्राउज़र के लिए HTTPS या SSH पोर्ट फ़ॉरवर्डिंग का उपयोग करें।
- **स्वयं के स्थानीय बाइनरी लाएँ**: `edge-tts`, `piper`, और `whisper.cpp` बाइनरी तथा मॉडल अलग से इंस्टॉल किए जाने चाहिए; ब्राउज़र TTS क्लाइंट-साइड संश्लेषित होता है और कोई `audioPath` नहीं बनाता।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Client `web` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## एक्सटेंशन और उन्नत उपयोग

- **सहयोगी प्लगइन्स के साथ ऑडियो साझा करना**: यदि किसी डाउनस्ट्रीम मैसेजिंग प्लगइन को सेशन वर्कस्पेस के भीतर फ़ाइलें चाहिए, तो `tts.export.dir` को `<workspace>/.dsh-talk-audio` पर सेट करें ताकि वह सीधे `audioPath` का उपयोग कर सके।
- **पूरी तरह ऑफ़लाइन वॉइस सेटअप**: बिना बाहरी नेटवर्क के स्थानीय वॉइस इंटरैक्शन के लिए `stt.engine: whisper` के साथ `tts.engine: piper` को जोड़ें।

## FAQ

**प्र: क्या ऑडियो रिकॉर्डिंग या संश्लेषित स्पीच मॉडल संदर्भ या सेशन लॉग में जाती है?**
नहीं। ऑडियो बाइट्स सीमित मेमोरी कैश और एक्सपोर्ट निर्देशिका में ही रहते हैं; `speak` टूल परिणाम में केवल `audioPath` लौटाया जाता है।

**प्र: LAN IP पर DSH खोलने पर माइक्रोफ़ोन बटन अक्षम क्यों रहता है?**
ब्राउज़र `getUserMedia` और Web Speech को सुरक्षित संदर्भों (`https://` या `localhost`) तक सीमित रखते हैं। Web UI को HTTPS या `localhost` के SSH टनल से खोलें।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-talk` PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-phone-inbox` व `dsh-composer-history` के साथ सहजता से काम करता है। पूरे 99-प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run lint && pnpm test
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
