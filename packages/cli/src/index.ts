#!/usr/bin/env node

/**
 * StratumJS CLI
 * Command-line tooling for the StratumJS framework.
 */

import { deployCommand } from './commands/deploy.js';
import { makeCommand } from './commands/makeCommand.js';
import { makeService } from './commands/makeService.js';
import { makeListener } from './commands/makeListener.js';
import { makeProvider } from './commands/makeProvider.js';

const command = process.argv[2];
const args = process.argv.slice(3);

async function main() {
  try {
    switch (command) {
      case 'deploy': {
        const appEntry = args[0] || 'src/index.ts';
        await deployCommand(appEntry);
        break;
      }

      case 'make:command': {
        const name = args[0];
        await makeCommand(name);
        break;
      }

      case 'make:service': {
        const name = args[0];
        await makeService(name);
        break;
      }

      case 'make:listener': {
        const name = args[0];
        await makeListener(name);
        break;
      }

      case 'make:provider': {
        const name = args[0];
        await makeProvider(name);
        break;
      }

      default:
        if (!command) {
          console.error('Error: No command specified');
          console.log('\nUsage: stratumjs <command> [options]');
          console.log('\nCommands:');
          console.log('  deploy [app-entry]      Deploy commands to Discord');
          console.log('  make:command <Name>     Generate a command + service and wire provider');
          console.log('  make:service <Name>     Generate a service');
          console.log('  make:listener <Name>    Generate a listener scaffold');
          console.log('  make:provider <Name>    Generate a service provider scaffold');
          process.exit(1);
        } else {
          console.error(`Error: Unknown command "${command}"`);
          console.log('\nAvailable commands:');
          console.log('  deploy [app-entry]      Deploy commands to Discord');
          console.log('  make:command <Name>     Generate a command + service and wire provider');
          console.log('  make:service <Name>     Generate a service');
          console.log('  make:listener <Name>    Generate a listener scaffold');
          console.log('  make:provider <Name>    Generate a service provider scaffold');
          process.exit(1);
        }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error: ${message}`);
    process.exit(1);
  }
}

main();
