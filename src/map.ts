import type { ZodTypeAny } from 'zod'
import type {
  ActionDefinition,
  ConnectionDefinition,
  RouteSemantics,
  StriderMap,
} from './types.js'
import type { StriderRegistry } from './registry.js'

// NOTE: For production-grade schema serialization, use `zod-to-json-schema`.
// This lightweight serializer keeps the output machine-readable for examples and early iteration.
function serializeSchema(schema: ZodTypeAny): Record<string, unknown> {
  const schemaAsObject = schema as {
    shape?: Record<string, unknown>
    _def?: { typeName?: string }
    description?: string
  }

  if (schemaAsObject.shape) {
    return {
      type: 'object',
      shape: Object.keys(schemaAsObject.shape),
      ...(schemaAsObject.description ? { description: schemaAsObject.description } : {}),
    }
  }

  return {
    type: schemaAsObject._def?.typeName ?? 'unknown',
    ...(schemaAsObject.description ? { description: schemaAsObject.description } : {}),
  }
}

type SerializedAction = Omit<ActionDefinition<ZodTypeAny, ZodTypeAny>, 'input' | 'output'> & {
  input: Record<string, unknown>
  output: Record<string, unknown>
}

type SerializedConnection = Omit<ConnectionDefinition, 'params'> & {
  params?: Record<string, unknown>
}

type SerializedRouteSemantics = Omit<RouteSemantics, 'actions' | 'connections'> & {
  actions: SerializedAction[]
  connections: SerializedConnection[]
}

type SerializedStriderMap = Omit<StriderMap, 'routes' | 'actionIndex' | 'connectionIndex'> & {
  routes: SerializedRouteSemantics[]
  actionIndex: Record<string, SerializedAction>
  connectionIndex: Record<string, SerializedConnection>
}

export function generateStriderMap(registry: StriderRegistry): StriderMap {
  const routes = registry.getAllSemantics()

  const actionIndex: Record<string, SerializedAction> = {}
  const connectionIndex: Record<string, SerializedConnection> = {}

  const serializedRoutes: SerializedRouteSemantics[] = routes.map((route) => {
    const serializedActions: SerializedAction[] = route.actions.map((action) => {
      const serialized: SerializedAction = {
        id: action.id,
        description: action.description,
        handler: action.handler,
        input: serializeSchema(action.input),
        output: serializeSchema(action.output),
      }
      actionIndex[action.id] = serialized
      return serialized
    })

    const serializedConnections: SerializedConnection[] = route.connections.map((connection) => {
      const serialized: SerializedConnection = {
        ...connection,
        ...(connection.params ? { params: serializeSchema(connection.params) } : {}),
      }
      connectionIndex[connection.id] = serialized
      return serialized
    })

    return {
      routeId: route.routeId,
      ...(route.description ? { description: route.description } : {}),
      actions: serializedActions,
      connections: serializedConnections,
    }
  })

  const map: SerializedStriderMap = {
    version: '0.2.0',
    generatedAt: new Date().toISOString(),
    routes: serializedRoutes,
    actionIndex,
    connectionIndex,
  }

  return map as unknown as StriderMap
}
