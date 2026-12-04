/** Remembers recent failed logins per address, so the admin password cannot be guessed at speed. */
export class LoginLimiter {
  private readonly failures = new Map<string, number[]>();

  constructor(
    private readonly maxAttempts = 5,
    private readonly windowMs = 15 * 60_000,
    private readonly now: () => number = Date.now,
    private readonly maxKeys = 10_000,
  ) {}

  get size(): number {
    return this.failures.size;
  }

  /** Drops expired addresses, then the oldest ones, so a flood of one-off failures cannot grow memory forever. */
  private makeRoom(): void {
    if (this.failures.size < this.maxKeys) return;
    for (const key of [...this.failures.keys()]) this.recent(key);
    for (const key of this.failures.keys()) {
      if (this.failures.size < this.maxKeys) return;
      this.failures.delete(key);
    }
  }

  private recent(key: string): number[] {
    const cutoff = this.now() - this.windowMs;
    const kept = (this.failures.get(key) ?? []).filter((at) => at > cutoff);
    if (kept.length) this.failures.set(key, kept);
    else this.failures.delete(key);
    return kept;
  }

  isBlocked(key: string): boolean {
    return this.recent(key).length >= this.maxAttempts;
  }

  recordFailure(key: string): void {
    const kept = this.recent(key);
    if (!this.failures.has(key)) this.makeRoom();
    this.failures.set(key, [...kept, this.now()]);
  }

  reset(key: string): void {
    this.failures.delete(key);
  }

  retryAfterSeconds(key: string): number {
    const [oldest] = this.recent(key);
    if (oldest === undefined) return 0;
    return Math.max(0, Math.ceil((oldest + this.windowMs - this.now()) / 1000));
  }
}
