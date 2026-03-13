import type { ZodTypeAny } from 'zod'
import type {
  ActionDefinition,
  ConnectionDefinition,
  RouteSemantics,
} from './types.js'

export class StriderRegistry {
  private readonly routes = new Map<string, RouteSemantics>()
  private readonly actions = new Map<string, ActionDefinition<ZodTypeAny, ZodTypeAny>>()

  registerRoute(routeId: string, description?: string): RouteSemantics {
    const existing = this.routes.get(routeId)

    if (existing) {
      if (description !== undefined) {
        existing.description = description
      }

      return existing
    }

    const semantics: RouteSemantics = {
      routeId,
      ...(description !== undefined ? { description } : {}),
      actions: [],
      connections: [],
    }

    this.routes.set(routeId, semantics)

    return semantics
  }

  registerAction<TInput extends ZodTypeAny, TOutput extends ZodTypeAny>(
    routeId: string,
    action: ActionDefinition<TInput, TOutput>
  ): void {
    const semantics = this.routes.get(routeId) ?? this.registerRoute(routeId)
    semantics.actions.push(action)
    this.actions.set(action.id, action as ActionDefinition<ZodTypeAny, ZodTypeAny>)
  }

  registerConnection(connection: ConnectionDefinition): void {
    const semantics = this.routes.get(connection.from) ?? this.registerRoute(connection.from)
    semantics.connections.push(connection)
  }

  getAction<TInput extends ZodTypeAny, TOutput extends ZodTypeAny>(
    actionId: string
  ): ActionDefinition<TInput, TOutput> | undefined {
    return this.actions.get(actionId) as ActionDefinition<TInput, TOutput> | undefined
  }

  getSemantics(routeId: string): RouteSemantics | undefined {
    return this.routes.get(routeId)
  }

  getAllSemantics(): RouteSemantics[] {
    return Array.from(this.routes.values())
  }
}

export const globalRegistry = new StriderRegistry()
