import type {
  StriderAction,
  StriderConnection,
  StriderRoute,
  StriderMap,
} from './types.js'
import type { StriderRegistry } from './registry.js'
import { serializeZodSchema } from './schema.js'

export function generateStriderMap(registry: StriderRegistry): StriderMap {
  const routes = registry.getAllSemantics()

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
    version: '0.6.0',
    generatedAt: new Date().toISOString(),
    routes: serializedRoutes,
    actionIndex,
    connectionIndex,
  }

  return map
}
