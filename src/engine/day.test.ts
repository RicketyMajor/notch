import { describe, expect, it } from 'vitest'
import { addDays, trainingDate, weekdayOf } from './day'

describe('dates', () => {
  it('counts 01:30 as the previous training day', () => {
    expect(trainingDate(new Date(2026, 11, 8, 1, 30))).toBe('2026-12-07')
    expect(trainingDate(new Date(2026, 11, 8, 4, 30))).toBe('2026-12-08')
  })
  it('knows the weekday and adds days across months', () => {
    expect(weekdayOf('2026-12-07')).toBe(1) // lunes
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
  })
})
