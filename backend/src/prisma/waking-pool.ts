import { Pool, type PoolClient } from 'pg';

type ConnectCallback = (
  error: Error | undefined,
  client: PoolClient | undefined,
  done: (release?: unknown) => void,
) => void;

/** Errors seen while the database is asleep or still starting. */
const WAKING_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  '57P03', // Postgres: "the database system is starting up"
]);

const GIVE_UP_AFTER_MS = 15_000;
const RETRY_EVERY_MS = 300;

function isWaking(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const { code } = error as Error & { code?: string };
  // The network can accept a connection and drop it before Postgres is up; pg
  // reports that without a code.
  return code
    ? WAKING_CODES.has(code)
    : error.message === 'Connection terminated unexpectedly';
}

/**
 * Railway puts an idle Postgres to sleep and starts it again on the next
 * connection, which it refuses for a few seconds while it boots. This pool waits
 * for it. Only opening a connection is retried: no query has been sent by then,
 * so nothing can run twice.
 */
export class WakingPool extends Pool {
  override connect(): Promise<PoolClient>;
  override connect(callback: ConnectCallback): void;
  override connect(callback?: ConnectCallback): Promise<PoolClient> | void {
    const connected = this.connectOnceAwake();
    if (!callback) {
      return connected;
    }

    connected.then(
      (client) => callback(undefined, client, client.release.bind(client)),
      (error: Error) => callback(error, undefined, () => undefined),
    );
  }

  private async connectOnceAwake(): Promise<PoolClient> {
    const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;

    for (;;) {
      try {
        return await super.connect();
      } catch (error) {
        if (!isWaking(error) || Date.now() + RETRY_EVERY_MS > giveUpAt) {
          throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, RETRY_EVERY_MS));
      }
    }
  }
}
