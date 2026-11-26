/**
 * Limits how many requests one visitor can send in a period of time, so a
 * script cannot fill the leaderboard. The counters are kept in memory only
 * (the address is never saved in the database), so each running instance of
 * the function has its own counters. This is enough for a school project.
 */
export class RateLimiter {
  private readonly maxRequests: number
  private readonly windowMs: number
  private readonly now: () => number
  private readonly hits = new Map<string, number[]>()

  constructor(maxRequests: number, windowMs: number, now: () => number = () => Date.now()) {
    this.maxRequests = maxRequests
    this.windowMs = windowMs
    this.now = now
  }

  /** Records a request and returns false when the visitor has sent too many. */
  allow(key: string): boolean {
    const time = this.now()
    const recent = (this.hits.get(key) ?? []).filter((hit) => time - hit < this.windowMs)
    if (recent.length >= this.maxRequests) {
      this.hits.set(key, recent)
      return false
    }
    recent.push(time)
    this.hits.set(key, recent)
    return true
  }
}