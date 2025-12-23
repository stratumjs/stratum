import { Command, type CommandContext } from '@stratumjs/core';
import { __SERVICE_CLASS__ } from '../services/__SERVICE_FILE__.js';

export class __COMMAND_CLASS__ extends Command {
  static inject = [__SERVICE_CLASS__];

  readonly name = '__COMMAND_NAME__';
  description = '__COMMAND_DESCRIPTION__';

  constructor(private readonly service: __SERVICE_CLASS__) {
    super();
  }

  async execute(ctx: CommandContext): Promise<void> {
    await this.service.execute({
      guildId: ctx.guildId!,
      userId: ctx.userId,
    });

    await ctx.reply('__COMMAND_REPLY__');
  }
}

