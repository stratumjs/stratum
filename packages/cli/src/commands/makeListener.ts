import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const LISTENER_TEMPLATE = resolve(__dirname, '../../templates/listener/Listener.ts.tpl');

/**
 * Generate a listener that delegates to a service.
 * Does not auto-wire providers (listeners may be registered manually).
 */
export async function makeListener(rawName: string | undefined): Promise<void> {
  if (!rawName) {
    throw new Error('Missing listener name. Usage: stratumjs make:listener <Name>');
  }

  const base = normalizeBaseName(rawName);
  const listenerClass = `${base}Listener`;
  const serviceClass = `${base}Service`;

  const cwd = process.cwd();
  const listenersDir = resolve(cwd, 'app', 'listeners');
  mkdirSync(listenersDir, { recursive: true });

  const listenerPath = resolve(listenersDir, `${listenerClass}.ts`);
  ensureDoesNotExist(listenerPath);

  const tpl = readFileSync(LISTENER_TEMPLATE, 'utf-8');
  const content = tpl
    .replace(/__LISTENER_CLASS__/g, listenerClass)
    .replace(/__SERVICE_CLASS__/g, serviceClass)
    .replace(/__SERVICE_FILE__/g, serviceClass)
    .replace(/__EVENT_NAME__/g, 'guild.member.joined');

  writeFileSync(listenerPath, content, 'utf-8');
  console.log(`✔ Created ${rel(cwd, listenerPath)}`);

  console.log('\nArchitecture reminder:');
  console.log('  Listeners should delegate to services for business logic.\n');
}

function normalizeBaseName(raw: string): string {
  let name = raw.replace(/\.[tj]s$/, '');
  name = name.replace(/Listener$/i, '');
  const parts = name.split(/[-_\/\s]+/).filter(Boolean);
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
}

function ensureDoesNotExist(path: string): void {
  if (existsSync(path)) {
    throw new Error(`File already exists: ${path}`);
  }
}

function rel(from: string, to: string): string {
  return relative(from, to) || to;
}

