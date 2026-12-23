#!/usr/bin/env node
// Falla solo si el lockfile actual trae avisos high/critical que el de la base
// (main) no tenía. Un aviso nuevo en una dependencia transitiva aparece en main
// y en todos los PRs a la vez; exigir un `npm audit` limpio bloqueaba así cada
// PR de Dependabot, incluido el que lo arreglaba. Los avisos que ya están en
// main los cierran los PRs de seguridad de Dependabot, que este gate deja pasar.
//
// Uso: node scripts/audit-new-advisories.mjs <directorio con el package.json y
//      el package-lock.json de la base>
import { execFileSync } from 'node:child_process';

const BLOCKING = new Set(['high', 'critical']);

function advisories(cwd) {
  let out;
  try {
    out = execFileSync('npm', ['audit', '--package-lock-only', '--json'], { cwd, encoding: 'utf8' });
  } catch (error) {
    // npm audit sale con código 1 cuando hay avisos; el JSON sigue en stdout.
    if (!error.stdout) throw error;
    out = error.stdout;
  }
  const found = new Map();
  for (const vuln of Object.values(JSON.parse(out).vulnerabilities ?? {})) {
    for (const via of vuln.via) {
      if (typeof via === 'object' && BLOCKING.has(via.severity)) found.set(via.url, `${via.name}: ${via.title}`);
    }
  }
  return found;
}

const baseDir = process.argv[2];
if (!baseDir) {
  console.error('Uso: node scripts/audit-new-advisories.mjs <directorio-base>');
  process.exit(2);
}

const base = advisories(baseDir);
const current = advisories(process.cwd());
const introduced = [...current].filter(([url]) => !base.has(url));

console.log(`Avisos high/critical — base: ${base.size}, este cambio: ${current.size}`);
if (introduced.length > 0) {
  console.error('Este cambio introduce avisos nuevos:');
  for (const [url, label] of introduced) console.error(`  - ${label} (${url})`);
  process.exit(1);
}
console.log('Sin avisos nuevos respecto a la base.');
