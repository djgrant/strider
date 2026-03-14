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
  TConnections extends RouteConnectionsShape = RouteConnectionsShape,
> {
  route: DecoratedRoute<TRoute, TActions, TConnections>
  semantics: RouteSemantics
  actions: TActions
  connections: TConnections
}

const routeMetadata = new WeakMap<object, StriderRouteMetadata>()

function getRouteIdentity(route: StriderRouteLike | string): string {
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
    throw new Error(
      'Strider could not derive a route identity. Expected route.id/options.id, route.fullPath/options.fullPath, or route.path/options.path.'
    )
  }

  return routeId
}

function getRoutePath(route: StriderRouteLike | string): string | undefined {
  if (typeof route === 'string') {
    return route.startsWith('/') ? route : undefined
  }

  return route.fullPath ?? route.options?.fullPath ?? route.path ?? route.options?.path
}

function normalizeConnection<TParams extends ZodTypeAny>(
  from: StriderRouteLike,
  connection: RouteConnectionConfig<TParams>
): ConnectionDefinition<TParams> {
  const toPath = getRoutePath(connection.to)

  return {
    id: connection.id,
    from: getRouteIdentity(from),
    to: getRouteIdentity(connection.to),
    ...(toPath !== undefined ? { toPath } : {}),
    relation: connection.relation,
    ...(connection.description !== undefined ? { description: connection.description } : {}),
    ...(connection.params !== undefined ? { params: connection.params } : {}),
  }
}

function normalizeConnections<TConnections extends RouteConnectionConfigShape>(
  route: StriderRouteLike,
  connections?: TConnections
): RouteConnectionsShape {
  if (!connections) {
    return {}
  }

  return Object.fromEntries(
    Object.entries(connections).map(([key, connection]) => [key, normalizeConnection(route, connection)])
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
  const connections = normalizeConnections(route, options.connections) as {
    [K in keyof TConnections]: ConnectionDefinition
  }
  const path = getRoutePath(route)

  const semantics: RouteSemantics = {
    routeId: getRouteIdentity(route),
    ...(path !== undefined ? { path } : {}),
    ...(options.description !== undefined ? { description: options.description } : {}),
    actions: Object.values(actions),
    connections: Object.values(connections),
  }

  const decoratedRoute = route as unknown as DecoratedRoute<
    TRoute,
    TActions,
    { [K in keyof TConnections]: ConnectionDefinition }
  >

  defineRouteMethod(route, 'useActions', () => actions)
  defineRouteMethod(route, 'useConnections', () => connections)

  routeMetadata.set(route as object, {
    route: decoratedRoute,
    semantics,
    actions,
    connections,
  })

  return decoratedRoute
}

export function getRouteSemantics(route: StriderRouteLike): RouteSemantics | undefined {
  return routeMetadata.get(route as object)?.semantics
}

export function getRouteIdentityKey(route: StriderRouteLike | string): string {
  return getRouteIdentity(route)
}

export function getRoutePathKey(route: StriderRouteLike | string): string | undefined {
  return getRoutePath(route)
}
