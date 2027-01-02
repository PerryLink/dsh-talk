# Changelog

## [Unreleased]

## [0.3.47] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.3.46] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.3.45] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.3.44] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.3.43] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.3.42] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.3.41] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.40] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.

### Changed

- Docs: the compatibility table now describes the DeepSeek Harness `dsh-v0.3.0-rc.1` line the header already verified on 2026-12-12 — `engines.dsh` = `>=0.2.1-0 <0.3.0 || >=0.2.2-0 <0.3.0 || >=0.2.3-0 <0.3.0-0`, npm dev/test pins `0.3.0-rc.1` — instead of the retired `dsh-v0.2.3-alpha.4` line. The Spanish, Portuguese and Hindi READMEs now state the current version like the Chinese and English ones. No code change.

## [0.3.39] - 2026-12-13

### Changed

- **The README hero is now a real DSH Web UI screenshot.** `docs/assets/dsh-talk-plugins-tab-real.png` is a 1440×900 screenshot captured on `dsh-v0.3.0-rc.1` (2026-12-13) from a fresh isolated profile: the Plugins page with the plugin-registered **Talk** settings tab open — the speech-to-text and text-to-speech engine selectors (both `auto`), the language field, the five announcement/interrupt checkboxes, and the Save button, rendered only after the `talk/status` Remote call answers. All five READMEs reference it and label it as a real screenshot; the old synthetic hero WebPs and the illustrative terminal demo GIF stay in `docs/assets/`, but the hero WebPs are no longer referenced. `screenshots.json` and `capture.json` now record `real: true`, the capture commands, the Playwright selector, and the rendered assertions. No code/API change.

## [0.3.38] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.3.37] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.3.36] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.35] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.34] - 2026-12-11

### Changed

- **Compatibility row** now names `dsh-v0.2.3-alpha.4`, the real test count (108), the `0.2.3-alpha.4` dev line, and the `>=0.2.3-0 <0.3.0-0` peer arm.
- **Workshop metadata** matches the code: `dshVersions` lists 0.2.1 / 0.2.2 / 0.2.3, and `permissions` declares `fs:write` for audio export and `cordis.patch.yml` rewrites.

## [0.3.33] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.32] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.3.31] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.30] - 2026-11-18

### Added

- **Audio file export.** Every utterance synthesized by a local engine (`edge-tts`,
  `piper`) is now written to a file as well as to the in-memory playback cache, and
  the absolute path is returned by the `speak` tool as `audioPath` (also appended to
  the model-facing render text), so another tool can consume it — for example a
  messenger plugin's file-attachment argument.

  - Directory: `tts.export.dir`, default `<home>/.dsh-talk/audio` — the plugin's own
    directory. It is never the host's working directory, and a relative value resolves
    under the home directory, so a repository cannot be polluted.
  - Names: `speech-<YYYYMMDD>T<HHMMSS>Z-<8 hex>.mp3`/`.wav`; UTC stamp plus the
    utterance id. The spoken text never appears in a file name.
  - Cleanup is enforced on every write, age first and count second: files older than
    `tts.export.maxAgeMinutes` (default 1440) go, then the oldest until at most
    `tts.export.maxFiles` remain (default 20). Only names this plugin generated are
    ever unlinked.
  - Degradation is explicit, never silent: the browser engine (which synthesizes on
    the client and yields no host bytes) reports `audioExport: "unsupported"`, a
    disabled export reports `"disabled"`, and a failed write reports `"failed"` with
    the reason while the utterance still plays. Nothing about the existing in-browser
    playback path changed.

### Fixed

- Published the export naming/directory/prune policy as pure functions with unit
  tests, and pointed the test harness's export directory at a per-mount temp
  directory so a test run never writes into a developer's home directory.

## [0.3.29] - 2026-11-05

### Changed

- **Host 0.2.2 line support.** devDependencies move from 0.2.1-rc.2 to 0.2.2-rc.1, cordis to 4.1.0 / cordis-plugin-include 1.1.0 / cordis-plugin-loader 1.1.0, and schemastery to ~3.19.0 so a single copy resolves against `@deepseek-ai/dsh-llm` 0.2.2. `engines.dsh` appends `>=0.2.2-0 <0.3.0` (append-only) and `engines.node` becomes `^22.19.0 || >=24.9.0`.
- **Add `@deepseek-ai/dsh-package-manifest` and `@deepseek-ai/dsh-tool-executor-native`.** 0.2.2's published `dsh-llm` types import the former but its manifest does not declare it; 0.2.2 moved raw batch execution behind a pluggable executor, so a bare tools runtime has no `ctx.tools.execute()` provider.

### Fixed

- **Tool execution uses the 0.2.2 batch API.** `ctx.tools.execute()` now takes `{ calls, signal }` and returns `{ results }`; the specs and the Loader runner mount the native executor and read `batch.results[0].result`, with call arguments serialized to the raw JSON string the model produces.
- **Projection registration is asynchronous.** `sessionProjections.register()` now returns a promise for a handle whose `dispose()` releases it; the effect hands back a disposer that awaits the handle, so unload still unregisters `talk:speech`.
- **Loader row failures surface on the fiber.** `loader.await()` no longer rejects when a row fails under cordis 4.1.0; the Loader runner's existing `rethrowFirstFailedRow()` awaits each failed row's fiber and rethrows its own reason, so invalid compositions still fail loud.

## [0.3.26] - 2026-10-24

### Fixed

- **Pin `zod` to 4.4.3 and ignore its dependabot bumps until the host packages align.** The npm-minor-patch group pulled `zod@4.6.7` alongside the host's `4.4.3`; the duplicated `ZodType` identity breaks `tsc`.

## [0.3.25] - 2026-10-19

### Docs

- Document that remote browsers need a secure origin for the microphone (`https` or `localhost`), including the LAN-Safari failure mode and the HTTPS/SSH-forward workarounds (issue #26). Mirrored in all five READMEs.

## [0.3.24] - 2026-10-18

### Changed

- Move `tsdown`/`typescript` (and `@types/react` where present) from runtime dependencies to devDependencies. Git installs still build: pnpm installs devDependencies for a git dependency and runs `prepare`; npm tarballs ship the built `lib/`. The runtime tree no longer carries the build chain.

## [0.3.23] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the test run; `screenshots.json` is an object array and `capture.json` records the command.

## [0.3.22] - 2026-10-18

### Fixed

- **Local STT engines now use `talk/transcribe`, not Web Speech (issue #25).** `start()` used `webkitSpeechRecognition` whenever the browser exposed it, regardless of `stt.resolved`; with `funasr`/`whisper` configured the local engine was never called. The browser path is now taken only when `resolved === "web"`; otherwise MediaRecorder → `talk/transcribe` is used. A non-secure origin reports a readable failure instead of a silent no-op.

## [0.3.21] - 2026-10-17

### Fixed

- **Settings write-back now emits a row the loader accepts (issue #23).** The panel appended `- set:` with no `id`; the loader warns and skips non-`insert` operations without an id, so "save" looked successful but changed nothing. The fragment is now `- id: talk` + `name` + `config:`, parsed by a test.
- Compatibility: `engines.dsh` -> `>=0.2.1-0 <0.3.0`; devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`.

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.20] - 2026-10-10

### Changed

- The README now carries the terminal demo and an animated version of it: the same
  real run, shown assembling line by line. The static image stays as the primary
  one, because a crawler or an assistant can read a PNG and cannot read a GIF.

  Both frames are that plugin's own output — the card is generated by running its
  code over its own fixture, not drawn by hand.

## [0.3.19] - 2026-10-05

### Changed

- Correct the release date in the previous section, which was stamped with the literal string `undefined` by the release stamper. No content or behaviour change; the version is bumped only because npm will not republish an existing version.

## [0.3.18] - 2026-10-05

undefined

## [0.3.17] - 2026-10-05

Adds the versioned five-language **interoperability declaration** to the READMEs: the plugin records, against DSH `0.2.0-rc.2`, every injection point it owns and why none of them collide with another plugin — no tool-name, service-key, slot, HTTP-route, patch-layer or global-mutation overlap, and, for each ordering-sensitive event it listens on, that the listener delegates through `next()` so a shared waterfall chain is never short-circuited. Verified by `dsh-plugin-doctor` K10-K14 (checkset `R0-R8+K1-K14+D0-D3,D9+CC1-CC5/3`). Documentation only; no behaviour change.

## [0.3.16] - 2026-10-04


### Changed

- Host pins move to `0.2.1-alpha.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.2.1-alpha.1`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.2.1-alpha.1`, and the compatibility baseline in every README records the `dsh-v0.2.1-alpha.1` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) gain the `|| >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0` clauses: the previous upper bound was `<0.2.0`, which under semver rejects every 0.2.x host, so the probe host itself was not installable. Nothing was narrowed — the `0.1.x` clauses are unchanged, in place and in order.

## [0.3.15] - 2026-09-25

### Changed

- Host pins move to `0.1.7-rc.2`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.2`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.1.7-rc.2`, and the compatibility baseline in every README records the `dsh-v0.1.7-rc.2` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.2`, and a range is what the manifest accepts, not what has been tested.

## [0.3.14] - 2026-09-24
### Changed

- Host pins move to `0.1.7-rc.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.1`, the `pnpm-lock.yaml` graph is regenerated, `dshWorkshop.compatibility.dshVersions` appends `0.1.7-rc.1`, the monthly Compat workflow and the CI probe install the `0.1.7-rc.1` host, and the compatibility baseline in every README records `dsh-v0.1.7-rc.1`. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.1`, and a range is what the manifest accepts, not what has been tested.

## [0.3.13] - 2026-09-23

### Changed

- Move the `@deepseek-ai/dsh-*` dev/test pins to the published `0.1.7-alpha.2` line and record `0.1.7-alpha.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now installs the `0.1.7-alpha.2` host (`dsh-base` + `dsh-headless`) instead of `0.1.6-alpha.2`.
- Append the fourth host clause `|| >=0.1.7-0 <0.2.0` to `engines.dsh` and to all ten `@deepseek-ai/dsh-*` peer ranges. Under semver's prerelease rule a range whose only prerelease comparators sit on earlier tuples cannot admit a later alpha, so the three-clause band excluded the very host line this release targets. No previously supported host line is dropped.
- Raise the `@deepseek-ai/cordis` dev/test pin to `^4.0.4`, `@deepseek-ai/schemastery` to `^3.18.4`, and `@deepseek-ai/cordis-plugin-include` to `^1.0.9`.
- Correct the five README Harness rows, which still named `0.1.5-rc.2` as this package's npm dev/test line while the pins had already moved, and the `Development` block's `typecheck:ci` note, which still claimed the ruler measures the published `0.1.5-rc.2` types. `AGENTS.md` is corrected the same way: its `tests/` layout entry and its `Checks` ruler note had named `0.1.2-rc.1` as the line the package ships against.

## [0.3.12] - 2026-09-19

### Added

- `pnpm run check:lockfile` (`scripts/check-lockfile-drift.mjs`) fails fast when `package.json` and `pnpm-lock.yaml` disagree; the probe is read-only and the documented checks chain runs it alongside the other gates.

### Changed

- The release workflow now publishes through **npm trusted publishing** (OIDC) instead of the long-lived `NPM_TOKEN` secret: `setup-node` no longer sets `registry-url` (its empty `_authToken` line made the registry answer 404 on PUT), npm is upgraded to >= 11.5.1 before publishing, and the "NPM_TOKEN is not set -> skip" guard is gone so a missing publisher cannot turn a release into a silent no-op.

## [0.3.11] - 2026-09-18

### Added

- `talk/latest(sessionId)`: the newest utterance of ONE session plus that session's appended/skipped counters and whether the utterance reached the session log. The host keys its bounded record table by session id, so a multi-session surface never reads another session's utterance, and an empty id is refused instead of resolving to some other session. The projection shape is unchanged, so the projection state version stays at 1.

### Changed

- Carry both Typert strict-codec faces on the wire descriptors: the published `schema` field (0.1.5-rc.2 line) and the `create` factory the 0.1.6-alpha.1 checkout materializes lazily on first use. Both typecheck rulers stay green.
- Implement the new `SubprocessRuntime.terminalEnvironment` member and `SubprocessHandle.control` field in the scripted test provider (0.1.6-alpha.1 extended the subprocess seam).
- Append the third peer clause `|| >=0.1.6-0 <0.2.0` to the ten `@deepseek-ai/dsh-*` peer ranges (the `schemastery` peer and the seven optional peers are untouched) and declare the same range in `engines.dsh`; `dsh.manifestVersion` is now `1`. These are declarations only, read back rather than enforced by a reader, and no previously supported host line is dropped.
- Re-anchor the monthly Compat workflow to `0.1.6-alpha.2` (pin, trigger, and `minimumReleaseAge: 0`), so the job installs the line this release is built against instead of the previous one.

### Fixed

- Speech events were never written to the session log, on any host line. The gate looked for an `ignorable` append option by stringifying `Function.prototype.toString` and probing the option name inside the resulting source text; that probe could not match, so every utterance was skipped, the call returned nothing, and no surface could tell "logged" from "dropped". The gate is a plain yes/no append again and the call reports which one happened, while the `speak` tool results remain the reconstructable audit trail on hosts whose vocabulary does not carry the event.
- `applySettings` validated only the submitted settings, not the row they merge into, so a combination that passes the wire check but cannot load (for example `ttsEngine: piper` without `tts.piper.modelPath`) was appended to `cordis.patch.yml` and broke the next profile load. The merged row is now resolved before the patch layer is touched: a refusal leaves the file byte-identical and creates no backup.
- The plugin registered its speak tool, projection unit, and announcement listeners after `await ctx.plugin(...)`. Unmounting or reloading while that mount resolved threw `INACTIVE_EFFECT` and left a half-mounted plugin behind; the apply path now stops instead of registering once the fiber is disposed.
- The browser half called `useProjection` unconditionally. On host lines whose input-zone kit does not supply the seat the call threw during render and took the mic button down with it. A missing seat now means no playback — a behaviour change for those lines — while recording, transcription, and sending keep working.
- The test harness added `dsh-talk/speech` to the host's known-type set, so two integration specs exercised a branch that can never run in production. The shortcut is gone, the specs pin the degradation and the per-session record instead, and they were reverse-verified against the previous gate (they fail there and pass here).

## [0.3.10] - 2026-09-12

### Changed

- Rename the four translated READMEs to `README-<lang>.md`. npm selects the package-page readme as the first markdown file matching its `{README,README.*}` glob (`@npmcli/package-json`, publish path), and that glob order puts `README.<lang>.md` ahead of `README.md` — so npm was serving the Simplified-Chinese file for this package too (measured on 15/15 sampled packages of the family). The new names sit outside the glob, so the English source is served again. No content changed apart from the language-switcher link each translation holds to its siblings, and the repo readme gate still passes. Takes effect with the next release; an already-published version cannot gain a corrected readme retroactively.
- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.2` line and record `0.1.5-rc.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.2`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

### Fixed

- The release workflow claimed provenance but never passed the flag: it runs `npm publish --access public`, and npm only attests a token-based publish when `--provenance` is given explicitly. The publish step is now `npm publish --access public --provenance`, matching the rest of the family. Takes effect from the next release; an already-published version cannot gain attestations retroactively.

## [0.3.9] - 2026-09-10

### Changed

- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.1` line and record `0.1.5-rc.1` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.1`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-rc.1` (verified 2026-09-10).

## [0.3.8] - 2026-09-09

### Changed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` and pin the dev/test dependencies to the published `0.1.5-alpha.1` line: adaptation to DeepSeek Harness `dsh-v0.1.5-alpha.1` (session format V3, `ctx.agent` removal, `Inbox` type-only interface); runtime behavior is unchanged for every supported host line.
- Record `0.1.5-alpha.1` in `dshWorkshop.compatibility.dshVersions`.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-alpha.1` (verified 2026-09-09).

## [0.3.7] - 2026-09-08

### Docs

- Repair GBK mojibake in a historical CHANGELOG entry: the less-or-equal sign (U+2264) was corrupted to the U+922E U+003F marker pair; restored to the clean pre-corruption text; no behavior change.

## [0.3.6] - 2026-09-07

### Docs

- Fix the DSH plugin badge URL: shields.io rejects the four-segment static badge form with "404 badge not found"; the label now uses the documented double-dash form (`dsh--plugin`), rendering identically; no behavior change.

## [0.3.5] - 2026-09-07

### Fixed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0`: the older `>=0.1.0-rc.8 <0.2.0` band resolved to only the `0.1.0-rc.8` prerelease under registry-driven resolution and broke fresh tarball installs; no behavior change.

### Docs

- Refresh the five-language README support-version wording: the verified GitHub tag `dsh-v0.1.3-alpha.1` now leads the compatibility claim, while npm `0.1.2-rc.1` stays the published dependency-pin line (peers `>=0.1.2-rc.1 <0.2.0`); no behavior change.

## [0.3.4] - 2026-09-04

### Changed

- Align the devDependency pins to the published dsh `0.1.2-rc.1` line (16 `@deepseek-ai/dsh-*` packages), the `dshWorkshop` compatibility list, and the compat workflow's CLI/base/headless installs; the five-language README harness rows record the rc.1 facts. No behavior change: the adaptive `dsh-talk/speech` gate behaves identically on `0.1.2-rc.1` (`Session.append` still cannot stamp the `ignorable` marker).

## [0.3.3] - 2026-09-02

### Docs

- Sync the five-language READMEs to the 0.1.2-alpha.5 facts; no behavior change.

## [0.3.2] - 2026-09-02

### Changed

- Align the devDependency pins to the published dsh 0.1.2-alpha.5 line and re-verify the adaptation claims; no behavior change.

## [0.3.1] - 2026-09-01

### Changed

- Align devDeps pins to the published dsh 0.1.2-alpha.2 line (0.1.1-rc.2 -> 0.1.2-alpha.2); no behavior change to envelope/gating semantics.
- Align devDeps pins to the published dsh 0.1.2-alpha.3 line (0.1.2-alpha.2 -> 0.1.2-alpha.3), widen the `dsh-client-ui-conversation`/`dsh-client-ui-slots` peers to `>=0.1.0-rc.8 <0.2.0`, and align `cordis`/`schemastery` to `^4.0.2`/`^3.18.2`. The speech-log gate behavior is unchanged on `0.1.2-alpha.3` (`Session.append` still cannot stamp the `ignorable` marker); the five-language READMEs record the alpha.3 fact.

## [0.3.0] - 2026-08-30

### Changed

- Gate the `dsh-talk/speech` session-log append adaptively: hosts whose known-type vocabulary covers the event append plainly, hosts with the `ignorable` append option append it with the marker, and envelope-less hosts (`0.1.1-rc.2`, `0.1.2-alpha.1`) get no append, so speech can never pollute the session log. On those hosts the client playback history stays empty and the speak tool results remain the reconstructable audit trail.
- Migrate the browser half off the removed `dsh-client-runtime`: the client context is the plain cordis `Context`, the `remote` service type comes from the published `dsh-api-remotes` assembly, and the slot registry is read through a local structural contract. The `dsh.client.inject` list and the peer/devDependencies no longer reference `dsh-client-runtime`.

### Fixed

- Prefer the session slot's standard `inputActions` for composer writes, with scoped and legacy fallbacks for older hosts.
- Resolve automatic Web Speech language from the browser locale and surface the recognizer's actual error.
- Rebuild Web Speech transcripts from the current results collection so revised results do not duplicate text.
- Apply browser voice, rate, and pitch settings end to end while keeping local-engine speech events free of browser delivery fields.
- Keep Web Speech dictation active across pauses and auto-finalise it after the configured silence interval.

### Removed

- The `SessionFormatUnsupportedError` cold-load risk for newly written logs: unmarked `dsh-talk/speech` events are never appended anymore (legacy logs written by ≤ 0.2.1 still follow the documented repair steps).

## [0.2.1] - 2026-08-27

### Fixed

- Declare the web-client inject packages (`@deepseek-ai/dsh-client-connection`,
  `@deepseek-ai/dsh-client-locale`, `@deepseek-ai/dsh-client-runtime`,
  `@deepseek-ai/dsh-client-ui-settings`) as optional peerDependencies so the
  bundle composition is explicit and standalone installs stay clean.

## [0.2.0] - 2026-08-26

### Added

- VAD endpoint detection with silent auto-submit.

## [0.1.3] - 2026-08-23

### Changed

- Updated the vitest test/suite counts from 45/7 to 58/10 across all five READMEs (English is the source of truth).
- Removed the duplicate `[0.1.0]` changelog stub left over from the 0.1.0 re-release.

## [0.1.2] - 2026-08-22

### Changed

- Upgraded every `@deepseek-ai/dsh-*` devDependency to `0.1.1-rc.2`; the peer range stays `>=0.1.0-rc.8 <0.2.0`.
- Moved the `talk:speech` projection registration onto the rc.2 `register` contract: `stateSchema` plus `wire.viewSchema`/`wire.view`, and merge `SessionProjectionStateMap` alongside `SessionProjectionMap`.

## [0.1.1] - 2026-08-21

### Changed

- Upgraded every `@deepseek-ai/dsh-*` peer/devDependency to `0.1.0-rc.8`; the peer range is now `>=0.1.0-rc.8 <0.2.0`. No source changes were required: the two-argument `Session.append` form, `defineTool`, the `talk:speech` projection registration, and the `conversation.input.left` / `settings.plugins.tab` client slots are unchanged in rc.8.

## [0.1.0] - 2026-08-16

- Initial release: voice-first session loop with a composer microphone button, browser/local speech-to-text, the speak tool for text-to-speech replies, event announcements, and speak-to-interrupt.

### Added

- `speak` tool: the agent speaks replies aloud through browser/edge-tts/piper TTS; audio plays in the browser, the session log records the sanitized utterance.
- Composer microphone button (`conversation.input.left`): MediaRecorder capture with Web Speech transcription (interim results) or host transcription through FunASR/whisper.cpp; transcriptions fill the draft or submit directly (`record.autoSubmit`).
- Speak-to-interrupt: starting to talk stops host synthesis (`talk/interrupt` over the client鈫抙ost channel).
- Event announcements: turn completion, pending approvals (waterfall listener that always calls `next()`), and errors, with a mute switch and configurable phrases.
- `talk:speech` session projection: last-wins fold of spoken utterances the client plays back (browser voice or cached `talk/audio`).
- Settings tab (`settings.plugins.tab`, id `talk`): engine/language selects, announcement switches, and append-only profile-patch write-back with backups.
- Typert Remote namespace `talk` (status/audio/transcribe/applySettings/interrupt) with strict zod v4 wire schemas.

### Changed

- Configuration migrated to the current Schemastery API (no `.nullable()`/`.optional()`): leaf defaults only, absent nested objects resolved by `resolveConfig`.
- Session audit appends use the two-argument `Session.append` form for `0.1.0-rc.6` compatibility.

### Fixed

- Sanitizer ordering: the Authorization bearer header keeps its label; sk-* tokens keep their prefix.
- Client bundle follows the shell's ModuleLoader handshake; zod is inlined into both halves.
