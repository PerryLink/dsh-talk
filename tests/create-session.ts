/**
 * R6 test helper: create a store-owned Session on the 0.2.3-alpha.4 API.
 *
 * The removed `ctx.sessions.create()` was synchronous and published the
 * session's `session/created` edge. This helper keeps that contract by handing
 * `ArraySessionData` to `ctx.sessions.prepare()` and then entering and
 * announcing the session through an effect that releases both on unload. It is
 * deliberately data-array backed: specs that need a persisted source for
 * `fork()`/`open()` must mount the persisted data provider instead (R7).
 *
 * @module dsh-talk/test/create-session
 */

import type { Context } from '@deepseek-ai/cordis'
import { buildSessionHeader, checkSessionLog, type Session, type SessionEvent, type SessionHeader, type SessionHeaderMeta, type SessionId, type SessionLogOffset } from '@deepseek-ai/dsh-session'
import { ArraySessionData } from '@deepseek-ai/dsh-session-data'

/** Optional header, seed, and inherited-cut knobs for {@link createSession}. */
export interface CreateSessionOptions {
  /** Full header to use instead of building one from `meta`. */
  readonly header?: SessionHeader
  /** Storage fields for the generated header. */
  readonly meta?: SessionHeaderMeta
  /** Seed events for a new session. */
  readonly seed?: readonly SessionEvent[]
  /** Inherited cut when `seed` is a fork image. */
  readonly inheritedEventCount?: SessionLogOffset
}

/**
 * Create, enter, and announce a Session from array-backed data.
 * @param ctx - context owning the mounted `SessionStore`.
 * @param id - explicit session id (the new API has no auto-id).
 * @param options - optional header, seed, and inherited cut.
 * @returns the store-owned, announced session.
 */
export function createSession(ctx: Context, id: SessionId, options: CreateSessionOptions = {}): Session {
  const header = options.header ?? buildSessionHeader(id, options.meta)
  const data = new ArraySessionData(checkSessionLog(id, header, options.seed, options.inheritedEventCount, 'snapshot'))
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  ctx.effect(function* () {
    const detach = ctx.sessions.enter(session)
    try {
      ctx.sessions.announce(session)
    } catch (error) {
      detach()
      throw error
    }
    yield async () => {
      await data.close()
      detach()
    }
  }, 'test: createSession')
  return session
}
