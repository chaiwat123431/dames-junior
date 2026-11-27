import { describe, expect, it } from 'vitest'
import { RateLimiter } from './RateLimiter'

describe('RateLimiter', () => {
  it('refuses the request that goes over the limit', () => {
    const limiter = new RateLimiter(2, 60_000, () => 0)
    expect(limiter.allow('1.2.3.4')).toBe(true)
    expect(limiter.allow('1.2.3.4')).toBe(true)
    expect(limiter.allow('1.2.3.4')).toBe(false)
  })

  it('counts each visitor separately', () => {
    const limiter = new RateLimiter(1, 60_000, () => 0)
    expect(limiter.allow('1.2.3.4')).toBe(true)
    expect(limiter.allow('5.6.7.8')).toBe(true)
  })

  it('allows the visitor again when the period is over', () => {
    let time = 0
    const limiter = new RateLimiter(1, 60_000, () => time)
    expect(limiter.allow('1.2.3.4')).toBe(true)
    time = 30_000
    expect(limiter.allow('1.2.3.4')).toBe(false)
    time = 60_000
    expect(limiter.allow('1.2.3.4')).toBe(true)
  })
})