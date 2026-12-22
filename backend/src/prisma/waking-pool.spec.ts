import { Pool } from 'pg';
import { WakingPool } from './waking-pool';

const refused = () =>
  Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' });

describe('WakingPool', () => {
  const client = { release: jest.fn() };
  let open: jest.SpyInstance;
  let pool: WakingPool;

  beforeEach(() => {
    jest.useFakeTimers();
    open = jest.spyOn(Pool.prototype, 'connect');
    pool = new WakingPool();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('waits for a sleeping database', async () => {
    open
      .mockRejectedValueOnce(refused())
      .mockRejectedValueOnce(
        Object.assign(new Error('starting up'), { code: '57P03' }),
      )
      .mockRejectedValueOnce(new Error('Connection terminated unexpectedly'))
      .mockRejectedValueOnce(
        Object.assign(new Error('timed out'), { code: 'ETIMEDOUT' }),
      )
      .mockResolvedValue(client);

    const connected = pool.connect();
    await jest.advanceTimersByTimeAsync(2_000);

    await expect(connected).resolves.toBe(client);
    expect(open).toHaveBeenCalledTimes(5);
  });

  it('reports other errors straight away', async () => {
    const wrongPassword = Object.assign(new Error('bad password'), {
      code: '28P01',
    });
    open.mockRejectedValue(wrongPassword);

    await expect(pool.connect()).rejects.toBe(wrongPassword);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('gives up when the database stays down', async () => {
    open.mockRejectedValue(refused());

    const result = expect(pool.connect()).rejects.toThrow('ECONNREFUSED');
    await jest.advanceTimersByTimeAsync(16_000);

    await result;
  });

  it('supports the callback form that pool.query uses', async () => {
    open.mockRejectedValueOnce(refused()).mockResolvedValue(client);

    const callback = jest.fn();
    pool.connect(callback);
    await jest.advanceTimersByTimeAsync(1_000);

    expect(callback).toHaveBeenCalledWith(
      undefined,
      client,
      expect.any(Function),
    );
  });
});
