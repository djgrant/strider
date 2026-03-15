import type { ZodTypeAny } from 'zod'
import type {
  ConnectionDefinition,
  DecoratedRoute,
  RouteActionsShape,
  RouteConnectionConfig,
  RouteConnectionConfigShape,
  RouteConnectionsShape,
  RouteSemantics,
  StriderRouteLike,
  WithStriderRouteOptions,
} from './types.js'

interface StriderRouteMetadata<
  TRoute extends StriderRouteLike = StriderRouteLike,
  TActions extends RouteActionsShape = RouteActionsShape,
  TConnectionsConfig extends RouteConnectionConfigShape = RouteConnectionConfigShape,
> {
  route: DecoratedRoute<TRoute, TActions, RouteConnectionsShape>
  actions: TActions
  connectionsConfig: TConnectionsConfig
  description?: string
  cache?: {
    routeIdentity?: string
    semantics?: RouteSemantics
    connections?: RouteConnectionsShape
  }
}

const routeMetadata = new WeakMap<object, StriderRouteMetadata>()

function tryGetRouteIdentity(route: StriderRouteLike | string): string | undefined {
  if (typeof route === 'string') {
    return route
  }

  const routeId =
    route.id ??
    route.options?.id ??
    route.fullPath ??
    route.options?.fullPath ??
    route.path ??
    route.options?.path

  if (!routeId) {
    return undefined
  }

  return routeId
}

function getRouteIdentity(route: StriderRouteLike | string): string {
  const identity = tryGetRouteIdentity(route)
  if (!identity) {
    throw new Error(
      'Strider could not derive a route identity. Expected route.id/options.id, route.fullPath/options.fullPath, or route.path/options.path.'
    )
  }
  return identity
}

function tryGetRoutePath(route: StriderRouteLike | string): string | undefined {
  if (typeof route === 'string') {
    return route.startsWith('/') ? route : undefined
  }

  return route.fullPath ?? route.options?.fullPath ?? route.path ?? route.options?.path
}

function getRoutePath(route: StriderRouteLike | string): string | undefined {
  return tryGetRoutePath(route)
}

function normalizeConnection<TParams extends ZodTypeAny>(
  from: StriderRouteLike,
  fromIdentity: string,
  connection: RouteConnectionConfig<TParams>
): ConnectionDefinition<TParams> {
  const toPath = getRoutePath(connection.to)

  return {
    id: connection.id,
    from: fromIdentity,
    to: getRouteIdentity(connection.to),
    ...(toPath !== undefined ? { toPath } : {}),
    relation: connection.relation,
    ...(connection.description !== undefined ? { description: connection.description } : {}),
    ...(connection.params !== undefined ? { params: connection.params } : {}),
  }
}

function normalizeConnections<TConnections extends RouteConnectionConfigShape>(
  route: StriderRouteLike,
  routeIdentity: string,
  connections?: TConnections,
): RouteConnectionsShape {
  if (!connections) {
    return {}
  }

  return Object.fromEntries(
    Object.entries(connections).map(([key, connection]) => [
      key,
      normalizeConnection(route, routeIdentity, connection),
    ])
  ) as RouteConnectionsShape
}

function defineRouteMethod<TRoute extends StriderRouteLike, TValue>(
  route: TRoute,
  name: string,
  getValue: () => TValue
): void {
  Object.defineProperty(route, name, {
    value: getValue,
    configurable: true,
    enumerable: false,
    writable: false,
  })
}

export function withStriderRoute<
  TRoute extends StriderRouteLike,
  TActions extends RouteActionsShape,
  TConnections extends RouteConnectionConfigShape,
>(
  route: TRoute,
  options: WithStriderRouteOptions<TActions, TConnections>
): DecoratedRoute<TRoute, TActions, { [K in keyof TConnections]: ConnectionDefinition }> {
  const actions = (options.actions ?? {}) as TActions
  const connectionsConfig = (options.connections ?? {}) as TConnections

  const decoratedRoute = route as unknown as DecoratedRoute<
    TRoute,
    TActions,
    { [K in keyof TConnections]: ConnectionDefinition }
  >

  defineRouteMethod(route, 'useActions', () => actions)
  defineRouteMethod(route, 'useConnections', () => {
    const meta = routeMetadata.get(route as object)
    const routeIdentity = getRouteIdentity(route)

    if (meta?.cache?.connections && meta.cache.routeIdentity === routeIdentity) {
      return meta.cache.connections as { [K in keyof TConnections]: ConnectionDefinition }
    }

    const normalized = normalizeConnections(route, routeIdentity, connectionsConfig) as {
      [K in keyof TConnections]: ConnectionDefinition
    }

    if (meta) {
      meta.cache ??= {}
      meta.cache.routeIdentity = routeIdentity
      meta.cache.connections = normalized
      delete meta.cache.semantics
    }

    return normalized
  })

  routeMetadata.set(route as object, {
    route: decoratedRoute,
    actions,
    connectionsConfig,
    ...(options.description !== undefined ? { description: options.description } : {}),
    cache: {},
  })

  return decoratedRoute
}

export function getRouteSemantics(route: StriderRouteLike): RouteSemantics | undefined {
  const meta = routeMetadata.get(route as object)
  if (!meta) return undefined

  const routeIdentity = getRouteIdentity(route)
  const path = getRoutePath(route)

  if (meta.cache?.semantics && meta.cache.routeIdentity === routeIdentity) {
    return meta.cache.semantics
  }

  const connections = normalizeConnections(route, routeIdentity, meta.connectionsConfig)

  const semantics: RouteSemantics = {
    routeId: routeIdentity,
    ...(path !== undefined ? { path } : {}),
    ...(meta.description !== undefined ? { description: meta.description } : {}),
    actions: Object.values(meta.actions),
    connections: Object.values(connections),
  }

  meta.cache ??= {}
  meta.cache.routeIdentity = routeIdentity
  meta.cache.connections = connections
  meta.cache.semantics = semantics

  return semantics
}

export function getRouteIdentityKey(route: StriderRouteLike | string): string {
  return getRouteIdentity(route)
}

export function getRoutePathKey(route: StriderRouteLike | string): string | undefined {
  return getRoutePath(route)
}
