import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const COMMAND_TEMPLATE = resolve(__dirname, '../../templates/command/Command.ts.tpl');
const SERVICE_TEMPLATE = resolve(__dirname, '../../templates/service/Service.ts.tpl');

/**
 * Generate a command + service and wire them into CommandServiceProvider.
 * Opinionated: commands orchestrate; services own business logic.
 */
export async function makeCommand(rawName: string | undefined): Promise<void> {
  if (!rawName) {
    throw new Error('Missing command name. Usage: stratumjs make:command <Name>');
  }

  const base = normalizeBaseName(rawName);
  const commandClass = `${base}Command`;
  const serviceClass = `${base}Service`;
  const commandName = toKebabCase(base);

  const cwd = process.cwd();
  const commandsDir = resolve(cwd, 'app', 'commands');
  const servicesDir = resolve(cwd, 'app', 'services');

  mkdirSync(commandsDir, { recursive: true });
  mkdirSync(servicesDir, { recursive: true });

  const commandPath = resolve(commandsDir, `${commandClass}.ts`);
  const servicePath = resolve(servicesDir, `${serviceClass}.ts`);

  ensureDoesNotExist(commandPath);
  ensureDoesNotExist(servicePath);

  // Write service
  const serviceTpl = readFileSync(SERVICE_TEMPLATE, 'utf-8');
  const serviceContent = serviceTpl.replace(/__SERVICE_CLASS__/g, serviceClass);
  writeFileSync(servicePath, serviceContent, 'utf-8');
  console.log(`✔ Created ${rel(cwd, servicePath)}`);

  // Write command
  const commandTpl = readFileSync(COMMAND_TEMPLATE, 'utf-8');
  const commandContent = commandTpl
    .replace(/__SERVICE_CLASS__/g, serviceClass)
    .replace(/__SERVICE_FILE__/g, serviceClass)
    .replace(/__COMMAND_CLASS__/g, commandClass)
    .replace(/__COMMAND_NAME__/g, commandName)
    .replace(/__COMMAND_DESCRIPTION__/g, humanize(base))
    .replace(/__COMMAND_REPLY__/g, `${humanize(base)} completed.`);
  writeFileSync(commandPath, commandContent, 'utf-8');
  console.log(`✔ Created ${rel(cwd, commandPath)}`);

  // Wire provider
  wireCommandProvider({
    commandClass,
    serviceClass,
    commandFile: commandClass,
    serviceFile: serviceClass,
  });

  // DX reminder
  console.log('\nArchitecture reminder:');
  console.log('  Commands orchestrate.');
  console.log('  Services own business logic.\n');
}

function wireCommandProvider(opts: {
  commandClass: string;
  serviceClass: string;
  commandFile: string;
  serviceFile: string;
}): void {
  const cwd = process.cwd();
  const providerPath = resolve(cwd, 'app', 'providers', 'CommandServiceProvider.ts');
  const providerDir = dirname(providerPath);
  mkdirSync(providerDir, { recursive: true });
  let content: string;

  try {
    content = readFileSync(providerPath, 'utf-8');
  } catch {
    content = createDefaultProvider();
  }

  const serviceImport = `import { ${opts.serviceClass} } from '../services/${opts.serviceFile}.js';`;
  const commandImport = `import { ${opts.commandClass} } from '../commands/${opts.commandFile}.js';`;

  if (!content.includes(serviceImport)) {
    content = insertImport(content, serviceImport);
  }
  if (!content.includes(commandImport)) {
    content = insertImport(content, commandImport);
  }

  const registrationLines = [
    `    this.service(${opts.serviceClass});`,
    `    this.command(${opts.commandClass});`,
  ];

  content = insertIntoRegister(content, registrationLines);

  writeFileSync(providerPath, content, 'utf-8');
  console.log(`✔ Updated ${rel(cwd, providerPath)}`);
}

function insertImport(content: string, importLine: string): string {
  const lines = content.split(/\r?\n/);
  let lastImport = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('import ')) {
      lastImport = i;
    }
  }
  const at = lastImport >= 0 ? lastImport + 1 : 0;
  lines.splice(at, 0, importLine);
  return lines.join('\n');
}

function insertIntoRegister(content: string, linesToAdd: string[]): string {
  const marker = 'register(): void {';
  const idx = content.indexOf(marker);
  if (idx === -1) {
    throw new Error('Could not find register() in CommandServiceProvider');
  }

  // Avoid duplicates
  if (linesToAdd.every((l) => content.includes(l.trim()))) {
    return content;
  }

  const insertPos = idx + marker.length;
  const before = content.slice(0, insertPos);
  const after = content.slice(insertPos);
  const insertion = '\n' + linesToAdd.join('\n') + '\n';
  return before + insertion + after;
}

function createDefaultProvider(): string {
  return [
    `import { ServiceProvider } from '@stratumjs/core';`,
    ``,
    `export class CommandServiceProvider extends ServiceProvider {`,
    `  register(): void {`,
    `    // commands will be registered here`,
    `  }`,
    ``,
    `  async boot(): Promise<void> {`,
    `    // boot logic`,
    `  }`,
    `}`,
    ``,
  ].join('\n');
}

function normalizeBaseName(raw: string): string {
  let name = raw.replace(/\.[tj]s$/, '');
  name = name.replace(/(Command|Service)$/i, '');
  const parts = name.split(/[-_\/\s]+/).filter(Boolean);
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
}

function toKebabCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
}

function ensureDoesNotExist(path: string): void {
  if (existsSync(path)) {
    throw new Error(`File already exists: ${path}`);
  }
}

function humanize(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
}

function rel(from: string, to: string): string {
  return relative(from, to) || to;
}
