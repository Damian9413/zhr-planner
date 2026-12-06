import { describe, expect, it } from 'vitest'
import { emptyTask, formToTaskRequest, taskSchema } from './schema'

describe('taskSchema', () => {
  it('needs a text up to 300 characters and a person', () => {
    expect(taskSchema.safeParse({ text: 'Kupić kompasy', staffMemberId: '4', activityId: '' }).success).toBe(true)
    expect(taskSchema.safeParse({ text: ' ', staffMemberId: '4', activityId: '' }).success).toBe(false)
    expect(taskSchema.safeParse({ text: 'x'.repeat(301), staffMemberId: '4', activityId: '' }).success).toBe(false)
    expect(taskSchema.safeParse(emptyTask()).success).toBe(false)
  })

  it('sends numbers and an empty activity as null', () => {
    expect(formToTaskRequest({ text: ' Mapy ', staffMemberId: '4', activityId: '' })).toEqual({ text: 'Mapy', staffMemberId: 4, activityId: null })
    expect(formToTaskRequest({ text: 'Mapy', staffMemberId: '4', activityId: '7' }).activityId).toBe(7)
  })
})
