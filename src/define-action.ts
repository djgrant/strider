import type { ZodTypeAny } from 'zod'
import type { ActionDefinition } from './types.js'

export function defineAction<
  TInput extends ZodTypeAny,
  TOutput extends ZodTypeAny,
>(definition: ActionDefinition<TInput, TOutput>): ActionDefinition<TInput, TOutput> {
  return definition
}
