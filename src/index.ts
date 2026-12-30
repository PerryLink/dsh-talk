/**
 * `dsh-talk` — the voice-first session loop for DeepSeek Harness.
 *
 * Host half: mounts the `talk` Remote service (speak pipeline + audio cache
 * + settings write-back), registers the `speak` tool, registers the
 * `talk:speech` session-projection unit the web client plays utterances
 * from, and speaks event announcements:
 * - `agent/status` → `idle` after a `running` observation: turn complete.
 * - `agent/error`: a turn errored.
 * - `approval/request` (waterfall): an approval is pending — the listener
 *   announces without blocking and always calls `next()`.
 *
 * Function plugin — no default export (the Loader unwraps
 * `exports.default ?? exports`).
 *
 * @module dsh-talk
 */

import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import type {} from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-subprocess'
import type {} from '@deepseek-ai/dsh-session'
import type {} from '@deepseek-ai/dsh-session-projection'
import { Config, resolveConfig } from './config.ts'
import {
  applyTalkSpeechProjection,
  initTalkSpeechProjection,
  TALK_SPEECH_PROJECTION_STATE_VERSION,
  talkSpeechProjectionSchema,
  viewTalkSpeechProjection,
} from './projection.ts'
import { TalkService } from './service.ts'
import { speakTool } from './tool.ts'

export const name = 'talk'

/** Hard services: the tool registry and the subprocess service. */
export const inject = ['tools', 'subprocess']

// Service Definition — public contract: the talk service face, the speak tool, and the wire vocabularies.
export { Config, resolveConfig, type Config as TalkConfig, type ResolvedConfig } from './config.ts'
export { TalkService, resolveSttEngine, resolveTtsEngine, type SpeakOptions, type SpeakOutcome } from './service.ts'
export { speakTool, renderSpeak } from './tool.ts'
export { sanitizeText, redactSecrets, displayPath } from './sanitize.ts'
export { edgeTtsArgv, piperSpec, whisperArgv, runCommand, synthesize, transcribeWhisper, transcribeFunasr, EngineFailure } from './engine.ts'
export {
  BROWSER_EXPORT_NOTE,
  DEFAULT_EXPORT_DIRECTORY,
  EXPORT_FILE_PATTERN,
  exportExtension,
  exportFileName,
  exportSynthesizedAudio,
  pruneExports,
  resolveExportDir,
  selectPrunableExports,
  type AudioExportState,
  type ExportEntry,
  type ExportOutcome,
  type ExportPolicy,
  type LocalTtsEngine,
} from './audio-export.ts'
export { appendSettingsFragment, mergeTalkRowConfig, renderSettingsFragment, validateSettingsInput, yamlScalar } from './settings-patch.ts'
export { rmsOf, isSpeechFrame, advanceSilence, silenceTrips } from './client/vad.ts'
export type { SpeechProvider, SpeechSttProvider, SpeechTtsProvider } from './provider.ts'
export type { TalkAudio, TalkInterruptResult, TalkSettingsInput, TalkSettingsResult, TalkStatus, TalkTranscript } from './wire.ts'
export type { DshTalkSpeechEvent, SpeechReason, SpeechTtsEngine } from './speech.ts'
export type { TalkSpeechProjection, TalkSpeechProjectionState } from './projection.ts'

/**
 * Mount the plugin: the talk service, the speak tool, the projection unit,
 * and the three announcement listeners. Every registration is an effect on
 * this fiber, so unload/hot-reload removes the tool, the projection, and all
 * listeners together.
 *
 * @param ctx - context carrying tools + subprocess.
 * @param config - raw loader config; defaults applied through {@link resolveConfig}.
 */
export async function apply(ctx: Context, config: Config): Promise<void> {
  const fiber = ctx.fiber as { isDisposed?: boolean; isLive?: boolean; uid?: number | null; signal?: AbortSignal; task?: <T>(p: PromiseLike<T>) => PromiseLike<T> } | undefined
  if (fiber?.isDisposed || (typeof fiber?.isLive === 'boolean' ? !fiber.isLive : fiber?.uid === null) || fiber?.signal?.aborted) return
  const resolved = resolveConfig(config)

  // Service Provider — registration: mount the talk service and register the speak tool.
  // Mount the talk service: the Service constructor self-registers; the
  // function plugin body must return nothing (a non-disposer return would
  // be rejected as an invalid effect).
  await ctx.plugin(function mountTalkService(ctx: Context): void {
    new TalkService(ctx, config, resolved, 5)
  })
  // A02: mounting the service crosses an await. If the fiber was disposed while
  // it resolved, every registration below would throw INACTIVE_EFFECT and leave
  // a half-mounted plugin behind; bail out instead (a reload runs the whole
  // path again). Scope-borrow check (card step 6, verified in source): the
  // service reads the loader's `baseUrl` at CALL time from the child context
  // `ctx.plugin` created (src/service.ts:450-459) — a plain inherited property,
  // never an effect — and `applySettings` is only reachable through the service
  // this same fiber owns, so the borrowed scope cannot dangle after
  // unload/reload.
  if (fiber?.isDisposed || (typeof fiber?.isLive === 'boolean' ? !fiber.isLive : fiber?.uid === null) || fiber?.signal?.aborted) return
  const service = ctx.get('talk') as TalkService

  ctx.effect(() => ctx.tools.register(speakTool(service, resolved.maxSpeakChars)), 'dsh-talk: speak tool')

  // The `talk:speech` projection unit: last-wins fold of spoken utterances,
  // read by the web client's record button through useProjection.
  // 0.2.2 makes registration asynchronous and returns a handle whose `dispose()`
  // (not a bare disposer) releases it; hand the effect a disposer that awaits
  // the handle, so unload still releases the unit.
  ctx.inject(['sessionProjections'], (projectionCtx) => {
    const projFiber = (projectionCtx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
    if (fiber?.isDisposed || fiber?.signal?.aborted || projFiber?.isDisposed || projFiber?.signal?.aborted) return
    projectionCtx.effect(async () => {
      const handle = await projectionCtx.sessionProjections.register<'talk:speech', ReturnType<typeof initTalkSpeechProjection>>({
        key: 'talk:speech',
        stateSchema: talkSpeechProjectionSchema,
        init: initTalkSpeechProjection,
        apply: applyTalkSpeechProjection,
        wire: {
          viewSchema: talkSpeechProjectionSchema,
          view: viewTalkSpeechProjection,
        },
        stateVersion: TALK_SPEECH_PROJECTION_STATE_VERSION,
      })
      return () => handle.dispose()
    }, 'dsh-talk: talk:speech projection')
  })

  const trackSpeak = (promise: Promise<unknown>): void => {
    const safe = promise.catch(() => {})
    if (typeof fiber?.task === 'function') {
      fiber.task(safe)
    } else {
      void safe
    }
  }

  // Consumer — the announcement listeners drive the talk service from host events.
  // Turn-completion announcement: idle after an observed running transition.
  const runningAgents = new Set<Agent>()
  ctx.on('agent/status', ({ agent, status }) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return
    if (status === 'running') {
      runningAgents.add(agent)
      return
    }
    if (!runningAgents.delete(agent)) return
    if (!resolved.announceEnabled || !resolved.announceOnTurnEnd) return
    trackSpeak(service.speak(resolved.messageTurnEnd, { reason: 'turn-end', session: agent.session }))
  })

  // Error announcement: emit-mode notification, fire-and-forget speech.
  ctx.on('agent/error', ({ agent }) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return
    if (!resolved.announceEnabled || !resolved.announceOnError) return
    trackSpeak(service.speak(resolved.messageError, { reason: 'error', session: agent.session }))
  })

  // Approval announcement: waterfall listener — always delegates with next()
  // and never blocks the gate on speech. The 0.1.2-alpha.3 waterfall carries
  // the ApprovalRequestEvent payload; the listener types it by inference.
  ctx.on('approval/request', (request, next) => {
    const outcome = next()
    if (!fiber?.isDisposed && !fiber?.signal?.aborted && resolved.announceEnabled && resolved.announceOnApproval) {
      const session = (request.agent as { session?: unknown }).session
      if (session !== undefined) {
        trackSpeak(service.speak(resolved.messageApproval, { reason: 'approval', session: session as never }))
      }
    }
    return outcome
  })
}
