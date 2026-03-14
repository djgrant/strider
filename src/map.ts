import type {
  StriderAction,
  StriderConnection,
  StriderRoute,
  StriderMap,
} from './types.js'
import { serializeZodSchema } from './schema.js'
import { getRouteSemantics } from './route.js'
import type { RouteSemantics } from './types.js'
import type { AnyRouter } from '@tanstack/react-router'

function getStriderSemantics(router: AnyRouter): RouteSemantics[] {
  const routesById = (router as unknown as { routesById?: Record<string, unknown> }).routesById

  if (!routesById) {
    throw new Error('generateStriderMap expected a TanStack Router instance with routesById.')
  }

  const semantics = Object.values(routesById)
    .map((route) => getRouteSemantics(route as object))
    .filter((route): route is RouteSemantics => Boolean(route))

  semantics.sort((a, b) => a.routeId.localeCompare(b.routeId))

  return semantics
}

export function generateStriderMap(router: AnyRouter): StriderMap {
  const routes = getStriderSemantics(router)

  const actionIndex: Record<string, StriderAction> = {}
  const connectionIndex: Record<string, StriderConnection> = {}

  const serializedRoutes: StriderRoute[] = routes.map((route) => {
    const serializedActions: StriderAction[] = route.actions.map((action) => {
      const serialized: StriderAction = {
        id: action.id,
        description: action.description,
        key: action.key,
        input: serializeZodSchema(action.input),
        output: serializeZodSchema(action.output),
      }

      if (actionIndex[action.id]) {
        throw new Error(`Duplicate Strider action id "${action.id}" detected while generating map.`)
      }

      actionIndex[action.id] = serialized
      return serialized
    })

    const serializedConnections: StriderConnection[] = route.connections.map((connection) => {
      const serialized: StriderConnection = {
        id: connection.id,
        from: connection.from,
        to: connection.to,
        relation: connection.relation,
        ...(connection.toPath ? { toPath: connection.toPath } : {}),
        ...(connection.description ? { description: connection.description } : {}),
        ...(connection.params ? { params: serializeZodSchema(connection.params) } : {}),
      }

      if (connectionIndex[connection.id]) {
        throw new Error(
          `Duplicate Strider connection id "${connection.id}" detected while generating map.`
        )
      }

      connectionIndex[connection.id] = serialized
      return serialized
    })

    return {
      routeId: route.routeId,
      ...(route.path ? { path: route.path } : {}),
      ...(route.description ? { description: route.description } : {}),
      actions: serializedActions,
      connections: serializedConnections,
    }
  })

  const map: StriderMap = {
    version: '0.7.0',
    generatedAt: new Date().toISOString(),
    routes: serializedRoutes,
    actionIndex,
    connectionIndex,
  }

  return map
}

export function createStriderMapResponse(
  router: AnyRouter
): { status: number; headers: Record<string, string>; body: string } {
  const map = generateStriderMap(router)

  return {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(map, null, 2),
  }
}
