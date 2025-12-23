import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const SERVICE_TEMPLATE = resolve(__dirname, '../../templates/service/Service.ts.tpl');

/**
 * Generate a standalone service.
 * Does not modify providers (services may be internal).
 */
export async function makeService(rawName: string | undefined): Promise<void> {
  if (!rawName) {
    throw new Error('Missing service name. Usage: stratumjs make:service <Name>');
  }

  const base = normalizeBaseName(rawName);
  const serviceClass = `${base}Service`;
  const cwd = process.cwd();
  const servicesDir = resolve(cwd, 'app', 'services');
  const servicePath = resolve(servicesDir, `${serviceClass}.ts`);

  mkdirSync(servicesDir, { recursive: true });
  ensureDoesNotExist(servicePath);

  const tpl = readFileSync(SERVICE_TEMPLATE, 'utf-8');
  const content = tpl.replace(/__SERVICE_CLASS__/g, serviceClass);
  writeFileSync(servicePath, content, 'utf-8');

  console.log(`✔ Created ${rel(cwd, servicePath)}`);
}

function normalizeBaseName(raw: string): string {
  let name = raw.replace(/\.[tj]s$/, '');
  name = name.replace(/Service$/i, '');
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

