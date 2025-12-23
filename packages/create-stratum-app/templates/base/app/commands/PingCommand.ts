import { Command, type CommandContext } from '@stratumjs/core';
import { PingService } from '../services/PingService.js';

/**
 * Ping command - responds with "pong" as a health check.
 */
export class PingCommand extends Command {
  static inject = [PingService];

  readonly name = 'ping';
  description = 'Health check command';

  constructor(private readonly ping: PingService) {
    super();
  }

  async execute(context: CommandContext): Promise<void> {
    const message = this.ping.handle();
    await context.reply(message);
  }
}
