#!/usr/bin/env node

/**
 * StratumJS Application Installer
 * Creates a new StratumJS application with opinionated structure.
 */

import { createStratumApp } from './createApp.js';

const args = process.argv.slice(2);

// Parse arguments
let projectName: string | undefined;
let packageManager: 'pnpm' | 'npm' | 'yarn' = 'pnpm';

for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  
  if (arg === '--pnpm' || arg === '--npm' || arg === '--yarn') {
    packageManager = arg.slice(2) as 'pnpm' | 'npm' | 'yarn';
  } else if (arg === '--pm' && i + 1 < args.length) {
    const pm = args[i + 1];
    if (pm === 'pnpm' || pm === 'npm' || pm === 'yarn') {
      packageManager = pm;
      i++; // Skip next arg
    }
  } else if (!arg.startsWith('--') && !projectName) {
    projectName = arg;
  }
}

// If no project name provided, use current directory name
if (!projectName) {
  const path = await import('node:path');
  const cwd = process.cwd();
  projectName = path.basename(cwd);
}

// Run installer
createStratumApp(projectName, packageManager).catch((error) => {
  console.error('Error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
