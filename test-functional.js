// Tests fonctionnels de la logique de fusion de logs (hors VS Code API).
// Exécution : npm test  (compile puis lance ce fichier). Sort en code 1 si un test échoue.
const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');
const { LogTrace } = require('./out/logTrace');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'logtrace-test-'));

const write = (name, content) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, content);
  return p;
};

// 1. ISO 8601 (ordre volontairement désordonné, cas central : lignes non triées dans le fichier)
const f1 = write('server-a.log', [
  '2026-12-16T10:00:02.000Z [INFO] req-abc123 handled in 12ms',
  '2026-12-16T10:00:04.000Z [ERROR] req-abc123 timeout after 5000ms',
  '2026-12-16T10:00:01.000Z [INFO] req-xyz999 handled in 3ms',
].join('\n'));

// 2. Common Log Format (nginx), avec offset non-UTC
const f2 = write('nginx.log', [
  '127.0.0.1 - - [16/Dec/2026:11:00:03 +0100] "GET /api/req-abc123 HTTP/1.1" 200 512',
  '127.0.0.1 - - [16/Dec/2026:11:00:05 +0100] "POST /api/req-abc123 HTTP/1.1" 504 128',
].join('\n'));

// 3. gzippé (.gz rotation)
const f3 = path.join(tmp, 'app.log.gz');
fs.writeFileSync(f3, zlib.gzipSync(['2026-12-16T10:00:06.000Z [WARN] req-abc123 retried 1/3'].join('\n')));

// 4. fichier sans horodatage
const f4 = write('notes.txt', ['line without timestamp req-abc123', 'another line'].join('\n'));

// 5. CRLF
const f5 = write('crlf.log', '2026-12-16T10:00:07.000Z [INFO] crlf line\r\n');

// 6. Syslog (sans année ni fuseau)
const f6 = write('syslog.log', ['Dec 16 10:00:08 host app[42]: req-abc123 syslog line'].join('\n'));

// 7. Ligne vide finale + lignes vides internes
const f7 = write('blanks.log', ['2026-12-16T10:00:09.000Z [INFO] req-abc123 after blank', '', '', ''].join('\n'));

// 8. .gz corrompu (doit être intercepté, pas planter)
const f8 = path.join(tmp, 'broken.log.gz');
fs.writeFileSync(f8, Buffer.from('not a gzip stream'));

const results = [];
const check = (name, cond, detail) => {
  results.push({ name, ok: !!cond, detail });
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${cond || !detail ? '' : ' — ' + detail}`);
};

(async () => {
  const tracer = new LogTrace({ timezone: 'UTC' });
  const paris = new LogTrace({ timezone: 'Europe/Paris' });

  // A. Fusion de tous les fichiers valides
  const all = await tracer.mergeFiles([f1, f2, f3, f4, f5, f6, f7]);
  const expected = 3 + 2 + 1 + 2 + 1 + 1 + 1; // 11
  check('A1 tous fichiers lus (11 lignes)', all.length === expected, `obtenu ${all.length} attendu ${expected}`);
  check('A2 .gz décompressé', all.some(r => r.line.includes('retried 1/3')));
  check('A3 lignes vides ignorées', all.every(r => r.line.trim().length > 0));
  check('A4 source = nom de fichier', all.every(r => !r.source.includes('/')));

  // B. Tri chronologique réel (pas lexicographique) : offsets différents
  const stamped = all.filter(r => r.timestamp !== '???');
  const epochs = stamped.map(r => new Date(r.timestamp).getTime());
  check('B1 tri chronologique (instants UTC croissants)',
    epochs.every((e, i) => i === 0 || epochs[i - 1] <= e),
    JSON.stringify(stamped.map(r => r.timestamp)));
  check('B2 non horodaté en dernier', all.slice(-2).every(r => r.timestamp === '???'));

  // C. Filtre par request id (cas d'usage central)
  const traced = await tracer.mergeFiles([f1, f2, f3, f4, f5, f6, f7], 'req-abc123');
  const expectTraced = 2 + 2 + 1 + 1 + 0 + 1 + 1; // 8 (crlf.log ne contient pas req-abc123)
  check('C1 filtre req-abc123 = 8 lignes', traced.length === expectTraced, `obtenu ${traced.length} attendu ${expectTraced}`);
  check('C2 toutes les lignes filtrées contiennent le motif', traced.every(r => r.line.includes('req-abc123')));
  const none = await tracer.mergeFiles([f1, f2], 'req-inexistant');
  check('C3 filtre sans résultat → 0', none.length === 0, `obtenu ${none.length}`);

  // D. Format de sortie ISO 8601 + offset
  check('D1 format timestamp ISO+offset',
    stamped.every(r => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(r.timestamp)),
    JSON.stringify(stamped.map(r => r.timestamp)));

  // E. Fuseau horaire : même instant, offsets différents, et tri préservé
  const trailing = await paris.mergeFiles([f1]);
  const first = trailing.find(r => r.timestamp !== '???');
  check('E1 Europe/Paris → offset +01:00', first && first.timestamp.endsWith('+01:00'), first && first.timestamp);
  check('E2 même instant quel que soit le fuseau d\'affichage',
    trailing.filter(r => r !== first).every(r => r.timestamp.endsWith('+01:00')));

  // F. Robustesse : fichier absent, .gz corrompu → pas de crash, le reste est lu
  const withMissing = await tracer.mergeFiles([f1, path.join(tmp, 'nope.log')]);
  check('F1 fichier manquant ignoré', withMissing.length === 3, `obtenu ${withMissing.length}`);
  const withBroken = await tracer.mergeFiles([f1, f8]);
  check('F2 .gz corrompu ignoré', withBroken.length === 3, `obtenu ${withBroken.length}`);

  // G. CRLF et Syslog
  const crlf = await tracer.mergeFiles([f5]);
  check('G1 CRLF nettoyé', crlf.length === 1 && !crlf[0].line.includes('\r'), JSON.stringify(crlf[0]));
  const syslog = await tracer.mergeFiles([f6]);
  check('G2 syslog horodaté (pas ???)', syslog.length === 1 && syslog[0].timestamp !== '???', JSON.stringify(syslog[0]));

  const failures = results.filter(r => !r.ok);
  const lines = [];
  lines.push('# Résultat des tests — ' + new Date().toISOString());
  lines.push('');
  lines.push(`Node ${process.version} — ${results.length - failures.length}/${results.length} tests passés`);
  lines.push('');
  for (const r of results) lines.push(`- ${r.ok ? 'PASS' : 'FAIL'} — ${r.name}${r.detail ? ` (${r.detail})` : ''}`);
  fs.writeFileSync(path.join(__dirname, 'TESTS-RESULTAT.md'), lines.join('\n') + '\n');

  console.log(failures.length === 0 ? '\nRESULTAT: TOUS LES TESTS PASSENT' : `\nRESULTAT: ${failures.length} ECHEC(S)`);
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(failures.length === 0 ? 0 : 1);
})();
