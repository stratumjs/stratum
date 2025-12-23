import { existsSync, mkdirSync, readdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Template directory path
 * In development: ../templates/base (relative to src/)
 * In production: ../templates/base (relative to dist/)
 */
const TEMPLATE_DIR = resolve(__dirname, '../templates/base');

/**
 * Create a new StratumJS application.
 */
export async function createStratumApp(projectName: string, packageManager: 'pnpm' | 'npm' | 'yarn'): Promise<void> {
  const targetDir = resolve(process.cwd(), projectName);

  // Check if directory exists and is not empty
  if (existsSync(targetDir)) {
    const files = readdirSync(targetDir);
    if (files.length > 0) {
      throw new Error(`Directory "${projectName}" already exists and is not empty.`);
    }
  }

  // Show welcome message
  console.log(chalk.cyan('\n  Creating StratumJS application...\n'));

  // Create target directory
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  // Copy template files
  await copyTemplate(TEMPLATE_DIR, targetDir, {
    APP_NAME: projectName,
    PACKAGE_NAME: toPackageName(projectName),
  });

  // Show success message
  console.log(chalk.green('  ✔ Stratum app created\n'));

  // Show next steps
  console.log(chalk.cyan('  Next steps:\n'));
  console.log(chalk.gray(`    cd ${projectName}`));
  console.log(chalk.gray(`    ${packageManager} install`));
  console.log(chalk.gray('    cp .env.example .env'));
  console.log(chalk.gray('    # Edit .env and add your Discord token'));
  console.log(chalk.gray(`    ${packageManager} dev\n`));
}

/**
 * Copy template files recursively, replacing placeholders.
 */
async function copyTemplate(
  sourceDir: string,
  targetDir: string,
  replacements: Record<string, string>,
): Promise<void> {
  const entries = readdirSync(sourceDir, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name);
    const targetPath = join(targetDir, entry.name);

    if (entry.isDirectory()) {
      // Skip .gitkeep files in directory listings, but still create directories
      if (entry.name === '.git' || entry.name === 'node_modules') {
        continue;
      }
      mkdirSync(targetPath, { recursive: true });
      await copyTemplate(sourcePath, targetPath, replacements);
    } else if (entry.isFile()) {
      // Skip .gitkeep files
      if (entry.name === '.gitkeep') {
        continue;
      }

      let content = readFileSync(sourcePath, 'utf-8');

      // Replace placeholders
      for (const [key, value] of Object.entries(replacements)) {
        content = content.replace(new RegExp(`__${key}__`, 'g'), value);
      }

      writeFileSync(targetPath, content, 'utf-8');
    }
  }
}

/**
 * Convert project name to valid package name.
 */
function toPackageName(name: string): string {
  // Convert to kebab-case and ensure it's a valid package name
  return name
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
