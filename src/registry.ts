import type { ZodTypeAny } from 'zod'
import type {
  ActionDefinition,
  ConnectionDefinition,
  RouteSemantics,
} from './types.js'

export class StriderRegistry {
  private readonly routes = new Map<string, RouteSemantics>()
  private readonly actions = new Map<
    string,
    ActionDefinition<ZodTypeAny, ZodTypeAny, unknown, unknown>
  >()

  private syncConnectionPaths(routeId: string, path?: string): void {
    for (const route of this.routes.values()) {
      for (const connection of route.connections) {
        if (connection.to !== routeId) {
          continue
        }

        if (path) {
          connection.toPath = path
          continue
        }

        delete connection.toPath
      }
    }
  }

  registerRoute(
    routeId: string,
    options?: string | { description?: string; path?: string }
  ): RouteSemantics {
    const existing = this.routes.get(routeId)
    const normalized = typeof options === 'string' ? { description: options } : options

    if (existing) {
      if (normalized?.description !== undefined) {
        existing.description = normalized.description
      }

      if (normalized?.path !== undefined) {
        existing.path = normalized.path
        this.syncConnectionPaths(routeId, normalized.path)
      }

      return existing
    }

    const semantics: RouteSemantics = {
      routeId,
      ...(normalized?.description !== undefined ? { description: normalized.description } : {}),
      ...(normalized?.path !== undefined ? { path: normalized.path } : {}),
      actions: [],
      connections: [],
    }

    this.routes.set(routeId, semantics)
    this.syncConnectionPaths(routeId, semantics.path)

    return semantics
  }

  registerAction<
    TInput extends ZodTypeAny,
    TOutput extends ZodTypeAny,
    THookResult,
    TAgent,
  >(
    routeId: string,
    action: ActionDefinition<TInput, TOutput, THookResult, TAgent>
  ): void {
    const semantics = this.routes.get(routeId) ?? this.registerRoute(routeId)
    semantics.actions.push(action)
    this.actions.set(
      action.id,
      action as ActionDefinition<ZodTypeAny, ZodTypeAny, unknown, unknown>
    )
  }

  registerConnection(connection: ConnectionDefinition): void {
    const semantics = this.routes.get(connection.from) ?? this.registerRoute(connection.from)
    const destination = this.routes.get(connection.to) ?? this.registerRoute(connection.to)

    semantics.connections.push({
      ...connection,
      ...(destination.path ? { toPath: destination.path } : {}),
    })
  }

  getAction<
    TInput extends ZodTypeAny,
    TOutput extends ZodTypeAny,
    THookResult,
    TAgent,
  >(
    actionId: string
  ): ActionDefinition<TInput, TOutput, THookResult, TAgent> | undefined {
    return this.actions.get(actionId) as
      | ActionDefinition<TInput, TOutput, THookResult, TAgent>
      | undefined
  }

  getSemantics(routeId: string): RouteSemantics | undefined {
    return this.routes.get(routeId)
  }

  getAllSemantics(): RouteSemantics[] {
    return Array.from(this.routes.values())
  }
}

export const globalRegistry = new StriderRegistry()
