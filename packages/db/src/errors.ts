import { MongoServerError } from 'mongodb'
import type { z } from 'zod'
import { fieldErrors } from '@crumbini/core'

/** A problem the person can fix. Its message is safe to show them. */
export class InputError extends Error {
  readonly fields: Record<string, string>

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message)
    this.name = 'InputError'
    this.fields = fields
  }
}

export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input)
  if (result.success) return result.data
  const fields = fieldErrors(result.error)
  throw new InputError(Object.values(fields)[0] ?? 'Please check the details.', fields)
}

/** Whether a write failed because a unique index already holds this value. */
export function isDuplicate(error: unknown, field?: string): boolean {
  if (!(error instanceof MongoServerError) || error.code !== 11000) return false
  if (!field) return true
  const pattern = error.keyPattern as Record<string, unknown> | undefined
  return pattern !== undefined && field in pattern
}
