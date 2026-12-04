#!/usr/bin/env node
/**
 * probe-cascade-delete.mjs — 1.6.1
 *
 * Deleting a conversation must also delete the sessions that were spawned from
 * it. They are NOT children on disk — every session is its own flat directory
 * (`sessions/<project>/<id>/session.v4.jsonl.zstd`) and lineage only exists in
 * the header's `parentSession` field. Deleting a parent used to leave every
 * subagent run behind as an invisible orphan (the sidebar excludes
 * `origin: "subagent"`), holding disk for ever.
 *
 * This probe builds a throw-away session tree, drives the real `handleDelete`
 * and asserts on the filesystem afterwards — no harness, no live app:
 *
 *     parent ── child1 ── grandchild
 *            └─ child2
 *     unrelated (must survive)
 *
 * Exit code 0 = pass, 1 = fail.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'

const failures = []
let count = 0
function ok(label, condition, detail) {
  count += 1
  if (condition) {
    console.log(`  ok  ${label}`)
  } else {
    failures.push({ label, detail })
    console.log(`FAIL  ${label}${detail ? `  [${detail}]` : ''}`)
  }
}

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-aff-cascade-'))
const root = path.join(base, 'sessions')
const project = path.join(root, '--proj--')

const PARENT = 'casc0000-0000-4000-8000-000000000001'
const CHILD1 = 'casc0000-0000-4000-8000-000000000002'
const CHILD2 = 'casc0000-0000-4000-8000-000000000003'
const GRAND = 'casc0000-0000-4000-8000-000000000004'
const OTHER = 'casc0000-0000-4000-8000-000000000009'

function makeSession(dirName, header) {
  const dir = path.join(project, dirName)
  fs.mkdirSync(dir, { recursive: true })
  const text = JSON.stringify(header) + '\n' + JSON.stringify({ type: 'turn/start', seq: 1 }) + '\n'
  fs.writeFileSync(path.join(dir, 'session.v4.jsonl.zstd'), zlib.zstdCompressSync(Buffer.from(text)))
  return dir
}

makeSession(`session-${PARENT}`, { type: 'session', version: 4, id: PARENT, cwd: 'C:/proj' })
makeSession(CHILD1, { type: 'session', version: 4, id: CHILD1, cwd: 'C:/proj', parentSession: `session-${PARENT}`, origin: 'subagent', delegationDepth: 1 })
makeSession(CHILD2, { type: 'session', version: 4, id: CHILD2, cwd: 'C:/proj', parentSession: PARENT, origin: 'subagent', delegationDepth: 1 })
makeSession(GRAND, { type: 'session', version: 4, id: GRAND, cwd: 'C:/proj', parentSession: CHILD1, origin: 'subagent', delegationDepth: 2 })
makeSession(`session-${OTHER}`, { type: 'session', version: 4, id: OTHER, cwd: 'C:/proj' })

process.env.DSH_AFF_SESSIONS_ROOT = root
const hostPath = new URL('../lib/index.js', import.meta.url).href
const host = await import(hostPath)

const quiet = { info() {}, warn() {}, error() {} }
const result = await host.__internals.handleDelete(
  { sessionIds: [`session-${PARENT}`] },
  { logger: quiet },
  { maxDeletePerCall: 500 },
)

const left = fs.existsSync(project) ? fs.readdirSync(project) : []
const deletedSet = new Set((result.deleted || []).map((id) => String(id).replace(/^session-/, '')))
const cascadeSet = new Set((result.cascadeDeleted || []).map((id) => String(id).replace(/^session-/, '')))

const key = (id) => `session-${id}`

ok('the parent itself is deleted', deletedSet.has(PARENT) && !left.includes(key(PARENT)), 'parent dir')
ok('a direct child is deleted', deletedSet.has(CHILD1) && !left.includes(key(CHILD1)), 'child1')
ok('the second direct child is deleted', deletedSet.has(CHILD2) && !left.includes(key(CHILD2)), 'child2')
ok('a grandchild is deleted (lineage is walked to any depth', deletedSet.has(GRAND) && !left.includes(key(GRAND)), 'grandchild')
ok('cascade work is reported separately for the UI', cascadeSet.size === 3 && !cascadeSet.has(PARENT), `cascadeDeleted=${[...cascadeSet].join(',')}`)
ok('an unrelated conversation is untouched', left.includes(key(OTHER)), left.join('|'))
ok('nothing failed', (result.failures || []).length === 0, JSON.stringify(result.failures))
ok('no descendants reference survives as a skipped row',
  (result.skipped || []).every((row) => row.reason !== 'favorited'), JSON.stringify(result.skipped))

fs.rmSync(base, { recursive: true, force: true })

console.log(`\n${count - failures.length}/${count} passed`)
if (failures.length > 0) {
  for (const failure of failures) console.log(`FAILED: ${failure.label} ${failure.detail ?? ''}`)
  process.exit(1)
}
console.log('cascade delete probe: PASS')
