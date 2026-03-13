import type { ZodTypeAny } from 'zod'
import type { ConnectionDefinition } from './types.js'

export function defineConnection<TParams extends ZodTypeAny>(
  definition: ConnectionDefinition<TParams>
): ConnectionDefinition<TParams> {
  return definition
}
