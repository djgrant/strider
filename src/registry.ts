import type { ZodTypeAny } from 'zod'
import type {
  ActionDefinition,
  ConnectionDefinition,
  RouteSemantics,
  StriderRouteLike,
} from './types.js'
import {
  getRouteIdentityKey,
  getRoutePathKey,
  getRouteSemantics,
} from './route.js'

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
    route: string | StriderRouteLike,
    options?: string | { description?: string; path?: string }
  ): RouteSemantics {
    const routeId = getRouteIdentityKey(route)
    const routeSemantics = typeof route === 'string' ? undefined : getRouteSemantics(route)
    const existing = this.routes.get(routeId)
    const normalized = typeof options === 'string' ? { description: options } : options
    const description = normalized?.description ?? routeSemantics?.description
    const path = normalized?.path ?? routeSemantics?.path ?? getRoutePathKey(route)
    const actions = routeSemantics?.actions ?? []
    const connections = routeSemantics?.connections ?? []

    if (existing) {
      if (description !== undefined) {
        existing.description = description
      }

      if (path !== undefined) {
        existing.path = path
        this.syncConnectionPaths(routeId, path)
      }

      existing.actions = actions
      existing.connections = connections.map((connection) => ({
        ...connection,
        ...(this.routes.get(connection.to)?.path || connection.toPath
          ? { toPath: this.routes.get(connection.to)?.path ?? connection.toPath }
          : {}),
      }))

      for (const action of actions) {
        this.actions.set(
          action.id,
          action as ActionDefinition<ZodTypeAny, ZodTypeAny, unknown, unknown>
        )
      }

      return existing
    }

    const semantics: RouteSemantics = {
      routeId,
      ...(description !== undefined ? { description } : {}),
      ...(path !== undefined ? { path } : {}),
      actions,
      connections: connections.map((connection) => ({
        ...connection,
        ...(this.routes.get(connection.to)?.path || connection.toPath
          ? { toPath: this.routes.get(connection.to)?.path ?? connection.toPath }
          : {}),
      })),
    }

    this.routes.set(routeId, semantics)
    this.syncConnectionPaths(routeId, semantics.path)

    for (const action of semantics.actions) {
      this.actions.set(
        action.id,
        action as ActionDefinition<ZodTypeAny, ZodTypeAny, unknown, unknown>
      )
    }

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
