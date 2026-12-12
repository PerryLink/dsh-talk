/**
 * Shared test harness for dsh-talk: REAL Cordis `Context`, REAL
 * `SessionStore`/`Session`/`ToolRuntime`/`SessionProjectionRegistry` from the
 * 0.1.1-rc.2 peers, plus a scripted subprocess provider (a subclass of the
 * REAL `SubprocessRuntime`) and a structurally complete fake agent. The
 * speech engines run through the same command/exit path as production, with
 * stdout/stderr and exit codes scripted per test.
 *
 * @module dsh-talk/test/harness
 */

import { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { mkdtempSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { KNOWN_SESSION_EVENT_TYPES, SessionId, type Session } from '@deepseek-ai/dsh-session'
import PersistedSessionDataService from '@deepseek-ai/dsh-session-data-persisted'
import SessionStore from '@deepseek-ai/dsh-session-store'
import {
  SubprocessRuntime,
  type SubprocessCollectedOutputs,
  type SubprocessHandle,
  type SubprocessOutcome,
  type SubprocessOutputReader,
  type SubprocessSpawnSpec,
} from '@deepseek-ai/dsh-subprocess'
import ToolRuntime from '@deepseek-ai/dsh-tools'
import * as NativeToolRegistry from '@deepseek-ai/dsh-tool-registry-native'
import SessionProjectionRegistry from '@deepseek-ai/dsh-session-projection'
import { SPEECH_EVENT } from '../src/speech.ts'
import type { TalkService } from '../src/service.ts'
import { createSession } from './create-session.ts'

/** A subprocess provider whose spawns answer from scripted stdout/exit facts. */
export class FakeSubprocessRuntime extends SubprocessRuntime {
  /** Scripted stdout text for the next spawn. */
  nextStdout = ''
  /** Scripted exit code for the next spawn. */
  nextExitCode = 0
  /** Scripted stderr text for the next spawn. */
  nextStderr = ''
  /** When set, a spawn whose argv carries `--write-media <path>` writes these bytes there (successful local synthesis). */
  nextSynthBytes: string | null = null
  /** Every spawn spec recorded. */
  spawns: SubprocessSpawnSpec[] = []

  constructor(ctx: Context) {
    super(ctx)
  }

  resolveExecutable(command: string): Promise<string> {
    return Promise.resolve(`C:\\Windows\\System32\\${command}`)
  }

  async terminalEnvironment(): Promise<{ platform: 'windows' }> {
    return { platform: 'windows' }
  }

  spawn(spec: SubprocessSpawnSpec): SubprocessHandle {
    this.spawns.push(spec)
    let mediaWrite: Promise<void> = Promise.resolve()
    if (this.nextSynthBytes !== null) {
      const marker = spec.argv.indexOf('--write-media')
      if (marker !== -1 && marker + 1 < spec.argv.length) {
        mediaWrite = writeFile(spec.argv[marker + 1] as string, this.nextSynthBytes, 'binary')
      }
    }
    const stdout = this.nextStdout
    const stderr = this.nextStderr
    const exitCode = this.nextExitCode
    const readerOf = (text: string): SubprocessOutputReader => ({
      readFrom: fromByte => ({ text: text.slice(fromByte), nextOffset: text.length, lossy: false }),
    })
    const collected: SubprocessCollectedOutputs = {
      stdout: readerOf(stdout),
      stderr: readerOf(stderr),
    }
    const outcome: SubprocessOutcome = { exitCode, signal: null }
    const handle = {
      stdin: undefined,
      stdout: undefined,
      stderr: undefined,
      control: undefined,
      collected,
      done: mediaWrite.then(() => outcome),
      terminate: () => undefined,
      waitForExit: async () => true,
    }
    return handle
  }

  spawnTerminal(): never {
    throw new Error('not used by tests')
  }
}

/** Build a structurally complete fake agent over a real session. */
export function makeAgent(session: Session): Agent {
  const fake = {
    id: session.id,
    options: {},
    session,
    inbox: {},
    status: 'idle',
    ctx: new Context(),
    cancel: () => undefined,
    whenIdle: async () => undefined,
    runMaintenance: async (task: (signal: AbortSignal) => Promise<unknown>) => task(new AbortController().signal),
    send: () => undefined,
    followup: () => undefined,
    steer: () => undefined,
    inject: () => undefined,
  }
  return fake as unknown as Agent
}

/** Everything a mounted harness hands back to a test. */
export interface Harness {
  readonly ctx: Context
  readonly session: Session
  readonly agent: Agent
  readonly subprocess: FakeSubprocessRuntime
  /** The mounted talk service (for assertions about the speech-log outcome table). */
  readonly service: TalkService
  /** The audio-export directory this mount writes into (a per-mount temp dir unless the test set one). */
  readonly exportDir: string
}

/**
 * Point one mount's audio export at a per-mount temp directory. Synthesis in a
 * test would otherwise write into the developer's home directory
 * (`<home>/.dsh-talk/audio` is the production default); a test that sets
 * `tts.export.dir` itself keeps its own value. `tests/global-setup.ts` removes
 * the directories one run created when that run ends.
 *
 * @param config - the raw plugin config the test passed.
 * @returns the config with `tts.export.dir` filled, plus the directory used.
 */
function withTemporaryExportDir(config: Record<string, unknown>): { config: Record<string, unknown>; exportDir: string } {
  const tts = (config['tts'] ?? {}) as Record<string, unknown>
  const exportConfig = (tts['export'] ?? {}) as Record<string, unknown>
  const configured = exportConfig['dir']
  const exportDir = typeof configured === 'string' && configured !== '' ? configured : mkdtempSync(join(tmpdir(), 'dsh-talk-export-'))
  return {
    config: { ...config, tts: { ...tts, export: { ...exportConfig, dir: exportDir } } },
    exportDir,
  }
}

/**
 * Run `body` with `dsh-talk/speech` deliberately marked as a known host
 * vocabulary entry, restoring the previous state afterwards. The installed
 * peers do NOT know out-of-repo event types, so the gate legitimately skips
 * every speech append by default; only a spec that is explicitly about the
 * appended payload shape should opt in through this helper.
 * @param body - the assertions to run with the vocabulary known.
 */
export async function withKnownSpeechVocabulary(body: () => Promise<void> | void): Promise<void> {
  const known = KNOWN_SESSION_EVENT_TYPES as Set<string>
  const had = known.has(SPEECH_EVENT)
  known.add(SPEECH_EVENT)
  try {
    await body()
  } finally {
    if (!had) known.delete(SPEECH_EVENT)
  }
}

/**
 * Mount real session/tools/projection services, the scripted subprocess, and
 * this plugin; open one turn so agent-scoped flows work.
 *
 * @param config - raw plugin config.
 * @returns the mounted harness.
 */
export async function mountHarness(config: Record<string, unknown> = {}): Promise<Harness> {
  const ctx = new Context()
  await ctx.plugin(SessionStore)
  // 0.3: array data binds the creating `sessionData` service and the
  // projection registry injects it; mount the provider before both.
  await ctx.plugin(PersistedSessionDataService)
  // The installed peers do not know out-of-repo plugin event types, so the
  // gate correctly SKIPS every speech append here — the integration specs
  // assert that degradation and the outcome table that records it. A spec
  // about the appended payload opts in explicitly through
  // `withKnownSpeechVocabulary`.
  const session = createSession(ctx, SessionId('dsh-talk-harness'))
  session.append('turn/start', { turn: 1 })
  ctx.provide('systemPrompt', { tools: () => () => undefined, section: () => () => undefined } as never)
  await ctx.plugin(ToolRuntime)
  // 0.2.2 moved raw batch execution behind a pluggable executor; 0.2.3
  // renamed the native provider package. Mounting the tool runtime alone
  // leaves ctx.tools.execute() without a provider.
  await ctx.plugin(NativeToolRegistry)
  // Direct construction binds the registry's own `session/event` listener to
  // THIS context; `ctx.plugin()` would mount it on a child scope whose
  // listener never sees root-emitted session events (production resolves the
  // service at composition level).
  new SessionProjectionRegistry(ctx)
  // `SubprocessRuntime` is a Cordis Service: construction self-registers.
  new FakeSubprocessRuntime(ctx)

  const plugin = await import('../src/index.ts')
  const scoped = withTemporaryExportDir(config)
  await ctx.plugin(plugin as unknown as import('@deepseek-ai/cordis').Plugin, scoped.config)

  const subprocess = ctx.get('subprocess') as unknown as FakeSubprocessRuntime
  const agent = makeAgent(session)
  const service = ctx.get('talk') as unknown as TalkService
  return { ctx, session, agent, subprocess, service, exportDir: scoped.exportDir }
}

/** Re-exported for specs that script subprocess outcomes directly. */
export { SessionId }
