import { describe, expect, it } from 'vitest'
import { patrolSchema } from '../patrols/schema'
import { emptyGoal, goalSchema } from './schema'

function paths(result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) {
  return result.success ? [] : (result.error?.issues ?? []).map((issue) => issue.path.join('.'))
}

describe('goalSchema', () => {
  it('uses the dto limits', () => {
    expect(paths(goalSchema.safeParse({ ...emptyGoal, name: 'Samodzielność' }))).toEqual([])
    expect(paths(goalSchema.safeParse({ ...emptyGoal, name: ' ' }))).toEqual(['name'])
    expect(paths(goalSchema.safeParse({ ...emptyGoal, name: 'x', description: 'x'.repeat(1001) }))).toEqual(['description'])
  })
})

describe('patrolSchema', () => {
  it('keeps the member count between 1 and 100', () => {
    expect(paths(patrolSchema.safeParse({ name: 'Wilki', memberCount: '6', leaderName: '', notes: '' }))).toEqual([])
    expect(paths(patrolSchema.safeParse({ name: 'Wilki', memberCount: '0', leaderName: '', notes: '' }))).toEqual(['memberCount'])
    expect(paths(patrolSchema.safeParse({ name: 'Wilki', memberCount: '101', leaderName: '', notes: '' }))).toEqual(['memberCount'])
    expect(paths(patrolSchema.safeParse({ name: 'Wilki', memberCount: '6', leaderName: 'x'.repeat(51), notes: '' }))).toEqual(['leaderName'])
  })
})
