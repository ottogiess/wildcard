import { describe, expect, it } from 'vitest'
import { buildGreeting } from '../../src/shared/greeting'

const at = (hour: number) => new Date(2026, 0, 1, hour)

describe('buildGreeting', () => {
  it('picks the period of the day', () => {
    expect(buildGreeting('Ada', at(9))).toBe('Good morning, Ada!')
    expect(buildGreeting('Ada', at(14))).toBe('Good afternoon, Ada!')
    expect(buildGreeting('Ada', at(21))).toBe('Good evening, Ada!')
  })

  it('trims and falls back for empty names', () => {
    expect(buildGreeting('  Bob  ', at(9))).toBe('Good morning, Bob!')
    expect(buildGreeting('   ', at(9))).toBe('Good morning, stranger!')
  })

  it('caps very long names', () => {
    expect(buildGreeting('x'.repeat(500), at(9))).toHaveLength('Good morning, !'.length + 64)
  })
})
