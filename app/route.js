import fs from 'node:fs';
import path from 'node:path';

// bez cache - kazdy request sa vykona nanovo
export const dynamic = 'force-dynamic';

// DATA_DIR = docker volume alebo zdielany (shared) adresar; default ./data v aktualnom release
const dataDir = process.env.DATA_DIR || path.join(process.cwd(), 'data');
const counterFile = path.join(dataDir, 'counter.txt');
const logFile = path.join(dataDir, 'visits.txt');

export async function GET() {
  fs.mkdirSync(dataDir, { recursive: true });

  let count = 0;
  if (fs.existsSync(counterFile)) {
    count = parseInt(fs.readFileSync(counterFile, 'utf8').trim(), 10) || 0;
  }
  count++;
  fs.writeFileSync(counterFile, String(count));

  const now = new Date().toISOString();
  fs.appendFileSync(logFile, now + '\n');

  const envPath = path.join(process.cwd(), '.env');
  const envFile = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '(.env neexistuje)';

  const body = [
    `V3`,
    `Im running on node version: ${process.version}`,
    `cwd: ${process.cwd()}`,
    `uid: ${process.getuid?.()}`,
    `Data dir: ${dataDir}`,
    `Hit count (persisted in ${counterFile}): ${count}`,
    `Time: ${now}`,
    '',
    '--- posledne navstevy ---',
    fs.readFileSync(logFile, 'utf8').trim().split('\n').slice(-5).join('\n'),
    '',
    '--- .env subor ---',
    envFile,
    '',
    '--- process.env ---',
    JSON.stringify(process.env, null, 2),
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
