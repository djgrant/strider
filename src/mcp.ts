import type { StriderMap } from './types.js'

export interface McpActionMap {
  schema: '1.0'
  routes: McpRoute[]
}

export interface McpRoute {
  id: string
  path?: string
  description?: string
  actions: McpAction[]
  connections: McpConnection[]
}

export interface McpAction {
  id: string
  description: string
  input: Record<string, unknown>
  output: Record<string, unknown>
}

export interface McpConnection {
  id: string
  to: string
  toPath?: string
  relation: string
  description?: string
  params?: Record<string, unknown>
}

export function toMcpResource(map: StriderMap): McpActionMap {
  return {
    schema: '1.0',
    routes: map.routes.map((route) => ({
      id: route.routeId,
      ...(route.path ? { path: route.path } : {}),
      ...(route.description ? { description: route.description } : {}),
      actions: route.actions.map((action) => ({
        id: action.id,
        description: action.description,
        input: action.input,
        output: action.output,
      })),
      connections: route.connections.map((conn) => ({
        id: conn.id,
        to: conn.to,
        relation: conn.relation,
        ...(conn.toPath ? { toPath: conn.toPath } : {}),
        ...(conn.description ? { description: conn.description } : {}),
        ...(conn.params ? { params: conn.params } : {}),
      })),
    })),
  }
}
