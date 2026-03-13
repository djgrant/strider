import type { ZodTypeAny, z } from 'zod'
import type { UseMutationResult } from '@tanstack/react-query'

export interface ActionDefinition<
  TInput extends ZodTypeAny,
  TOutput extends ZodTypeAny,
> {
  id: string
  description: string
  input: TInput
  output: TOutput
  handler: (input: z.infer<TInput>) => Promise<z.infer<TOutput>>
}

export interface ConnectionDefinition<TParams extends ZodTypeAny = ZodTypeAny> {
  id: string
  from: string
  to: string
  relation: string
  description?: string
  params?: TParams
}

export interface RouteSemantics {
  routeId: string
  description?: string
  // Store the raw definitions so the map generator can serialize them
  actions: ActionDefinition<ZodTypeAny, ZodTypeAny>[]
  connections: ConnectionDefinition[]
}

export interface StriderMap {
  version: string
  generatedAt: string
  routes: RouteSemantics[]
  actionIndex: Record<string, ActionDefinition<ZodTypeAny, ZodTypeAny>>
  connectionIndex: Record<string, ConnectionDefinition>
}
