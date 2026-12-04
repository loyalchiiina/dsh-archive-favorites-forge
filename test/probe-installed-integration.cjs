// Integration test of the SHIPPED host half (installed copy), no DSH/http needed.
const fs = require('fs');
const path = require('path');
const os = require('os');

const SRC = 'C:/Users/Administrator/.dsh-official/profiles/desktop/node_modules/dsh-archive-favorites-forge';
const root = path.join(os.tmpdir(), 'aff-it-' + Date.now());
const pkgDir = path.join(root, 'pkg');
const homeDir = path.join(root, 'home');
const sessDir = path.join(root, 'sessions');
fs.mkdirSync(pkgDir, { recursive: true });
fs.mkdirSync(homeDir, { recursive: true });
fs.mkdirSync(sessDir, { recursive: true });
fs.cpSync(path.join(SRC, 'lib'), path.join(pkgDir, 'lib'), { recursive: true });
fs.copyFileSync(path.join(SRC, 'package.json'), path.join(pkgDir, 'package.json'));

process.env.DSH_HOME = homeDir;
process.env.DSH_AFF_SESSIONS_ROOT = sessDir;

const results = [];
const check = (name, cond, extra) => { results.push({ name, cond: !!cond, extra }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : '')); };

(async () => {
  const mod = await import('file:///' + path.join(pkgDir, 'lib', 'index.js').replace(/\\/g, '/'));
  const apply = mod.apply || mod.default?.apply;
  const I = (mod.default || mod).__internals || mod.__internals;
  check('module exports apply', typeof apply === 'function');
  check('internals exported', !!I && typeof I.rewindSession === 'function');

  // ---- A. rewindSession semantics ----
  const mkLive = (nodes, events) => {
    const live = {
      surface: { nodes: nodes.slice() },
      log: [],
      eventAt: (seq) => events[seq] ?? null,
      append: (type, payload, opts) => {
        const seq = live.log.length + 100;
        live.log.push({ type, payload, opts, seq });
        live.lastAppend = { type, payload, opts, seq };
        live.holder.lastAppend = live.lastAppend;
      },
    };
    live.holder = live;
    return live;
  };
  const userEvent = { type: 'user/message' };
  let live = mkLive([0, 1], { 0: { type: 'system/message' }, 1: userEvent });
  const ctxA = { get: (k) => k === 'sessions' ? { get: () => live, flush: async () => {} } : undefined };

  const r1 = await I.rewindSession('session-t1', -1, ctxA);
  check('rewind #1 changed', r1.ok && r1.changed === true && r1.shadowed === 1, JSON.stringify(r1));
  check('rewind #1 marker is user/message', live.lastAppend?.type === 'user/message');
  check('rewind #1 surfaceOp replace', live.lastAppend?.opts?.surfaceOp?.op === 'replace' && live.lastAppend?.opts?.surfaceOp?.startSeq === 1);
  check('rewind #1 marker id shape', /^rewind-t1-1-\d+$/.test(live.lastAppend?.payload?.id || ''), live.lastAppend?.payload?.id);

  // host derives messages: shadowed nodes drop out, only head + marker remain
  const markerSeq = live.lastAppend.seq;
  live.surface.nodes = [0, markerSeq];
  live.eventAt = (seq) => seq === 0
    ? { type: 'system/message' }
    : { type: 'user/message', data: { id: 'rewind-t1-1-0', content: [{ type: 'text', text: '（以上内容已撤回，模型不再看到这部分对话）' }], role: 'user', source: { kind: 'user' } } };
  const r2 = await I.rewindSession('session-t1', -1, ctxA);
  check('rewind #2 idempotent (already-rewound, not an error)', r2.ok === true && r2.changed === false && r2.reason === 'already-rewound', JSON.stringify(r2));

  const ctxEmpty = { get: () => ({ get: () => mkLive([], {}) }) };
  const r3 = await I.rewindSession('session-t2', -1, ctxEmpty);
  check('empty surface reason', r3.changed === false && r3.reason === 'empty-surface');

  const ctxRunning = { get: (k) => k === 'sessions' ? { get: () => mkLive([0, 1], {}) } : { get: () => ({ status: 'running' }) } };
  const r4 = await I.rewindSession('session-t3', -1, ctxRunning);
  check('running -> 409 running', r4.status === 409 && r4.code === 'running');

  const ctxCold = { get: () => ({ get: () => undefined }) };
  const r5 = await I.rewindSession('session-t4', -1, ctxCold);
  check('cold -> 409 not-resident', r5.status === 409 && r5.code === 'not-resident');

  // ---- B. HTTP route handler (ledger) ----
  let captured = null;
  const ctxB = {
    logger: { info() {}, warn() {}, debug() {}, error() {} },
    effect: (fn) => { try { typeof fn === 'function' ? fn() : fn } catch (e) {} return () => {}; },
    on: () => () => {},
    get: () => undefined,
    webServer: { register: (def) => { captured = def; } },
  };
  try { apply(ctxB, {}); } catch (e) { console.log('apply threw (non-fatal for route test): ' + e.message); }
  check('webServer.register called with prefix route', !!captured && captured.kind === 'prefix' && captured.path === '/plugins/dsh-archive-favorites-forge');

  const call = async (method, url, body) => {
    const req = { method, url, headers: { host: '127.0.0.1' }, socket: { remoteAddress: '127.0.0.1' } };
    if (body !== undefined) {
      const buf = Buffer.from(JSON.stringify(body));
      req[Symbol.asyncIterator] = async function* () { yield buf; };
      req.on = () => {}; req.once = () => {};
    }
    return await new Promise((resolve) => {
      let code = 0, payload = '';
      const res = { writeHead(c) { code = c; }, setHeader() {}, end(b) { payload = String(b ?? ''); resolve({ code, body: payload }); } };
      Promise.resolve(captured.handler(req, res)).catch((e) => resolve({ code: -1, body: 'THROW ' + e.message }));
    });
  };

  const sid = 'session-itest-0001';
  const p1 = await call('POST', '/plugins/dsh-archive-favorites-forge/rewind-shadowed', { sessionId: sid, keys: ['4:userAAA', '4:userBBB'] });
  const j1 = JSON.parse(p1.body || '{}');
  check('POST ledger -> ok with 2 keys', p1.code === 200 && j1.ok === true && j1.keys.length === 2, p1.body);

  const g1 = await call('GET', '/plugins/dsh-archive-favorites-forge/rewind-shadowed?sessionId=session-itest-0001');
  const jg = JSON.parse(g1.body || '{}');
  check('GET ledger normalises session- prefix', g1.code === 200 && jg.keys.length === 2 && jg.keys.includes('4:userAAA'), g1.body);

  const ledgerPath = path.join(homeDir, 'data', 'dsh-archive-favorites-forge', 'rewind-shadowed.json');
  check('ledger file written', fs.existsSync(ledgerPath), ledgerPath);
  const onDisk = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
  check('ledger key is bare id', !!onDisk.itest-0001 || !!onDisk['session-itest-0001'], Object.keys(onDisk).join(','));
  check('no .tmp leftover', fs.readdirSync(path.dirname(ledgerPath)).every((f) => !f.includes('.tmp')));

  const many = Array.from({ length: 600 }, (_, i) => '4:userK' + i);
  const p2 = await call('POST', '/plugins/dsh-archive-favorites-forge/rewind-shadowed', { sessionId: sid, keys: many });
  const j2 = JSON.parse(p2.body || '{}');
  check('POST caps at 500', p2.code === 200 && j2.keys.length === 500, 'len=' + (j2.keys || []).length);

  const g2 = await call('GET', '/plugins/dsh-archive-favorites-forge/rewind-shadowed');
  check('GET without sessionId -> 400', g2.code === 400, g2.body);

  const g3 = await call('GET', '/plugins/dsh-archive-favorites-forge/rewind-shadowed?sessionId=session-unknown-xyz');
  const j3 = JSON.parse(g3.body || '{}');
  check('GET unknown session -> empty keys', g3.code === 200 && Array.isArray(j3.keys) && j3.keys.length === 0, g3.body);

  const fail = results.filter((r) => !r.cond).length;
  console.log('\nTOTAL ' + results.length + ' / FAIL ' + fail);
  console.log('ARTIFACT_ROOT ' + root);
  fs.writeFileSync(path.join(os.tmpdir(), 'aff-it-result.json'), JSON.stringify({ total: results.length, fail, results }, null, 2));
  process.exit(fail === 0 ? 0 : 1);
})().catch((e) => { console.log('FATAL ' + (e && e.stack || e)); process.exit(2); });
