export type {
  ActionDefinition,
  DecoratedRoute,
  ConnectionDefinition,
  FnHelper,
  RouteActionsShape,
  RouteConnectionConfig,
  RouteConnectionConfigShape,
  RouteConnectionsShape,
  RouteSemantics,
  StriderRouteLike,
  StriderAction,
  StriderConnection,
  StriderMap,
  StriderRoute,
  WithStriderRouteOptions,
} from './types.js'
export type {
  McpActionMap,
  McpRoute,
  McpAction,
  McpConnection,
} from './mcp.js'

export { defineAction } from './define-action.js'
export { defineConnection } from './define-connection.js'
export { StriderRegistry, globalRegistry } from './registry.js'
export {
  getRouteIdentityKey,
  getRoutePathKey,
  getRouteSemantics,
  withStriderRoute,
} from './route.js'
export { generateStriderMap } from './map.js'
export { toMcpResource } from './mcp.js'
export { resolveConnectionHref, useConnection } from './hooks.js'
