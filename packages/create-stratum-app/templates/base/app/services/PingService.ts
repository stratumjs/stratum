/**
 * PingService encapsulates the business logic for ping responses.
 * Commands should delegate to services for business logic.
 */
export class PingService {
  handle(): string {
    return 'Pong!';
  }
}

