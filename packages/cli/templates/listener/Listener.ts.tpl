import type { Listener } from '@stratumjs/core';
import { __SERVICE_CLASS__ } from '../services/__SERVICE_FILE__.js';

export class __LISTENER_CLASS__ implements Listener<'__EVENT_NAME__'> {
  static inject = [__SERVICE_CLASS__];

  constructor(private readonly service: __SERVICE_CLASS__) {}

  handle(payload: any): void {
    this.service.handle(payload);
  }
}

