import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROVIDER_TEMPLATE = resolve(__dirname, '../../templates/provider/Provider.ts.tpl');

/**
 * Generate a ServiceProvider scaffold.
 */
export async function makeProvider(rawName: string | undefined): Promise<void> {
  if (!rawName) {
    throw new Error('Missing provider name. Usage: stratumjs make:provider <Name>');
  }

  const base = normalizeBaseName(rawName);
  const providerClass = `${base}ServiceProvider`;

  const cwd = process.cwd();
  const providersDir = resolve(cwd, 'app', 'providers');
  mkdirSync(providersDir, { recursive: true });

  const providerPath = resolve(providersDir, `${providerClass}.ts`);
  ensureDoesNotExist(providerPath);

  const tpl = readFileSync(PROVIDER_TEMPLATE, 'utf-8');
  const content = tpl.replace(/__PROVIDER_CLASS__/g, providerClass);
  writeFileSync(providerPath, content, 'utf-8');

  console.log(`✔ Created ${rel(cwd, providerPath)}`);
}

function normalizeBaseName(raw: string): string {
  let name = raw.replace(/\.[tj]s$/, '');
  name = name.replace(/ServiceProvider$/i, '');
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

