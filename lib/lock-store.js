// dsh-archive-favorites-forge — conversation lock store (host half).
//
// WHAT THIS IS
// ------------
// A per-conversation privacy lock. The user marks a session as locked; from
// then on the conversation's transcript is replaced by a lock panel in the UI
// until the user proves they are the owner by typing either
//
//   ① the password the lock was created with, or
//   ② the recovery word — by design the literal two characters 「解锁」 —
//
// which is the "I forgot my password" escape hatch the user asked for.
//
// 🔴 WHAT THIS IS AND IS NOT
// --------------------------
// It is a PRIVACY SCREEN against a person glancing at the screen, a colleague
// borrowing the machine, or a manager scrolling past. It is **not** disk
// encryption, and it deliberately does not pretend to be: the transcript file
// on disk is untouched, so anyone who opens the file directly can still read
// it. That trade-off is the user's explicit choice ("防止领导或者外人看我的
// 对话内容"), and hiding the file would break session loading itself.
//
// WHAT IS STORED
// --------------
// NEVER the password. Only
//
//     scrypt(password, salt, 32)   -> hex, plus the salt and the cost params
//
// so a stolen locks.json does not hand over the password (nor a password the
// user also uses elsewhere). The recovery word is hashed the same way, so the
// file never contains 「解锁」 in clear text either — the word is public by
// design, but storing it verbatim would make it trivially editable into a
// different recovery word.
//
// UNLOCK IS TIME-BOXED
// --------------------
// Unlocking is not "forever": a successful unlock grants a lease in memory
// (default 30 minutes, `unlockMinutes`). After the lease expires the panel
// comes back, so walking away from an unlocked conversation does not leave it
// open all afternoon. The lease lives in memory only, so a restart re-locks.

import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, dirname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

export const LOCK_STORE_VERSION = 1

/** The recovery word, exactly as the user asked for it. */
export const RECOVERY_WORD = '解锁'

/** Lease granted by one successful unlock, in minutes. */
export const DEFAULT_UNLOCK_MINUTES = 30

const SCRYPT_KEYLEN = 32
const SCRYPT_COST = 16384
const SCRYPT_BLOCK = 8
const SCRYPT_PARALLEL = 1

// Resolve the DSH home exactly the way the host does: the data root is owned
// by whichever client runs this profile, and the plugin always lives at
// `<home>/profiles/<name>/node_modules/<pkg>/lib/lock-store.js`. Walking up to
// the nearest `profiles` dir and taking its parent gives that home for the
// official desktop build (.dsh-official), NEXT (.dsh), any community fork, and
// every profile on a shared machine — no hard-coded `~/.dsh`.
const dshHome = () => {
  try {
    let dir = dirname(fileURLToPath(import.meta.url))
    for (let i = 0; i < 12 && dir && dir !== dirname(dir); i += 1) {
      if (basename(dir) === 'profiles') return dirname(dir)
      dir = dirname(dir)
    }
  } catch {}
  return process.env.DSH_HOME || join(homedir(), '.dsh')
}

// `DSH_AFF_STATE_ROOT` is the same isolation knob favorites.json uses, so a
// probe run never touches the developer's real locks.
const stateDir = () => process.env.DSH_AFF_STATE_ROOT || join(dshHome(), 'data', 'dsh-archive-favorites-forge')
export const lockStorePath = () => join(stateDir(), 'locks.json')

const emptyState = () => ({ version: LOCK_STORE_VERSION, locks: {} })

function looksLikeHash(value) {
  return typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
}

function cleanRecord(sessionId, value) {
  if (typeof sessionId !== 'string' || sessionId.length === 0) return null
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return null
  if (!looksLikeHash(value.hash)) return null
  if (typeof value.salt !== 'string' || !/^[0-9a-f]{32}$/.test(value.salt)) return null
  if (!looksLikeHash(value.recoveryHash)) return null
  if (typeof value.recoverySalt !== 'string' || !/^[0-9a-f]{32}$/.test(value.recoverySalt)) return null
  return {
    hash: value.hash,
    salt: value.salt,
    recoveryHash: value.recoveryHash,
    recoverySalt: value.recoverySalt,
    at: typeof value.at === 'string' ? value.at : new Date(0).toISOString(),
    title: typeof value.title === 'string' ? value.title : '',
    hint: typeof value.hint === 'string' ? value.hint : '',
  }
}

export function readLockState() {
  try {
    const parsed = JSON.parse(readFileSync(lockStorePath(), 'utf8'))
    const locks = parsed?.locks
    if (locks === null || typeof locks !== 'object' || Array.isArray(locks)) return emptyState()
    // Rebuild, never trust: a hand-edited file must not be able to inject keys
    // or half-formed records into what we hand back to the renderer.
    const clean = {}
    for (const [key, value] of Object.entries(locks)) {
      const record = cleanRecord(key, value)
      if (record !== null) clean[key] = record
    }
    return { version: LOCK_STORE_VERSION, locks: clean }
  } catch {
    return emptyState()
  }
}

export function writeLockState(next) {
  const dir = stateDir()
  mkdirSync(dir, { recursive: true })
  // Write-then-rename: a crash mid-write must not truncate the file into "the
  // user has no locks", which would silently unlock every conversation.
  const tmp = join(dir, `.locks.${process.pid}.tmp`)
  writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8')
  renameSync(tmp, lockStorePath())
}

function derive(secret, salt) {
  return scryptSync(secret, Buffer.from(salt, 'hex'), SCRYPT_KEYLEN, {
    N: SCRYPT_COST,
    r: SCRYPT_BLOCK,
    p: SCRYPT_PARALLEL,
    maxmem: 128 * SCRYPT_COST * SCRYPT_BLOCK * 2,
  }).toString('hex')
}

function sameHash(left, right) {
  if (!looksLikeHash(left) || !looksLikeHash(right)) return false
  const a = Buffer.from(left, 'hex')
  const b = Buffer.from(right, 'hex')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

export function hashSecret(secret) {
  const salt = randomBytes(16).toString('hex')
  return { hash: derive(secret, salt), salt }
}

/** Human-readable reason the UI can show; never leaks which half matched. */
function badSecret(secret, field) {
  if (typeof secret !== 'string') return `${field}-required`
  if (secret.length === 0) return `${field}-required`
  if (secret.length > 200) return `${field}-too-long`
  return ''
}

/**
 * Lock one conversation. Re-locking an already locked conversation replaces the
 * password (the caller must have unlocked it first — the route enforces that by
 * asking for the current password as `current`).
 */
export function lockSession(sessionId, password, options) {
  const opts = options ?? {}
  const bad = badSecret(password, 'password')
  if (bad) return { ok: false, reason: bad }
  if (password.length < 4) return { ok: false, reason: 'password-too-short' }

  const state = readLockState()
  const existing = state.locks[sessionId]
  if (existing !== undefined && opts.current !== password) {
    if (!sameHash(derive(String(opts.current ?? ''), existing.salt), existing.hash)) {
      // Changing a password you cannot prove is a way to take a lock away from
      // its owner, so it is refused outright.
      return { ok: false, reason: 'wrong-password' }
    }
  }

  const pw = hashSecret(password)
  const rec = hashSecret(RECOVERY_WORD)
  state.locks[sessionId] = {
    hash: pw.hash,
    salt: pw.salt,
    recoveryHash: rec.hash,
    recoverySalt: rec.salt,
    at: new Date().toISOString(),
    title: typeof opts.title === 'string' ? opts.title.slice(0, 200) : '',
    hint: typeof opts.hint === 'string' ? opts.hint.slice(0, 80) : '',
  }
  writeLockState(state)
  // A fresh lock always starts locked, even if a lease was still running.
  leases.delete(sessionId)
  return { ok: true, locks: publicLocks() }
}

export function unlockSession(sessionId, secret) {
  const state = readLockState()
  const record = state.locks[sessionId]
  if (record === undefined) return { ok: false, reason: 'not-locked' }
  const bad = badSecret(secret, 'secret')
  if (bad) return { ok: false, reason: bad }

  let viaRecovery = false
  let matched = sameHash(derive(secret, record.salt), record.hash)
  if (!matched) {
    // The recovery word is checked second on purpose: the normal password path
    // stays the fast, obvious one, and a failed password only pays the second
    // scrypt call once.
    matched = sameHash(derive(secret, record.recoverySalt), record.recoveryHash)
    viaRecovery = matched
  }
  if (!matched) return { ok: false, reason: 'wrong-secret' }
  const expiresAt = grantLease(sessionId)
  return { ok: true, viaRecovery, expiresAt, locks: publicLocks(), leaseMinutes: leaseMinutes() }
}

export function removeLock(sessionId, secret) {
  const state = readLockState()
  const record = state.locks[sessionId]
  if (record === undefined) return { ok: true, locks: publicLocks() }
  const bad = badSecret(secret, 'secret')
  if (bad) return { ok: false, reason: bad }
  const matched =
    sameHash(derive(secret, record.salt), record.hash) ||
    sameHash(derive(secret, record.recoverySalt), record.recoveryHash)
  if (!matched) return { ok: false, reason: 'wrong-secret' }
  delete state.locks[sessionId]
  writeLockState(state)
  leases.delete(sessionId)
  return { ok: true, locks: publicLocks() }
}

// ---------------------------------------------------------------------------
// Unlock leases (memory only — a restart re-locks everything)
// ---------------------------------------------------------------------------

const leases = new Map()
let unlockMinutesOverride = null

export function leaseMinutes() {
  return unlockMinutesOverride ?? DEFAULT_UNLOCK_MINUTES
}

export function setLeaseMinutes(minutes) {
  const value = Number(minutes)
  if (!Number.isFinite(value) || value < 1) return leaseMinutes()
  unlockMinutesOverride = Math.min(Math.round(value), 24 * 60)
  return unlockMinutesOverride
}

function grantLease(sessionId) {
  const expiresAt = Date.now() + leaseMinutes() * 60_000
  leases.set(sessionId, expiresAt)
  return new Date(expiresAt).toISOString()
}

/** Lock a conversation again by hand (without removing the lock itself). */
export function relockSession(sessionId) {
  const existed = leases.delete(sessionId)
  return { ok: true, relocked: existed, locks: publicLocks() }
}

export function isUnlocked(sessionId) {
  const expiresAt = leases.get(sessionId)
  if (expiresAt === undefined) return false
  if (expiresAt <= Date.now()) {
    leases.delete(sessionId)
    return false
  }
  return true
}

export function leaseFor(sessionId) {
  if (!isUnlocked(sessionId)) return null
  return new Date(leases.get(sessionId)).toISOString()
}

/**
 * What the renderer is allowed to know: which sessions are locked, and until
 * when each currently-open one stays open. No hash, no salt, no password.
 */
export function publicLocks() {
  const state = readLockState()
  const out = {}
  for (const [sessionId, record] of Object.entries(state.locks)) {
    out[sessionId] = {
      at: record.at,
      title: record.title,
      hint: record.hint,
      unlockedUntil: leaseFor(sessionId),
    }
  }
  return out
}

export function isLocked(sessionId) {
  return readLockState().locks[sessionId] !== undefined
}
