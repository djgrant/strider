import type { ZodTypeAny, z } from 'zod'

export interface WebMcpToolAnnotations {
  readOnlyHint?: boolean
}

// Typed identity — injected into hook, threads z.infer<TInput> into callbacks
export type FnHelper<TInput extends ZodTypeAny> = <TReturn>(
  cb: (input: z.infer<TInput>) => TReturn
) => (input: z.infer<TInput>) => TReturn

export interface ActionDefinition<
  TInput extends ZodTypeAny,
  TOutput extends ZodTypeAny,
  THookResult = unknown,
  TAgent = never,
> {
  id: string
  description: string
  annotations?: WebMcpToolAnnotations
  input: TInput
  output: TOutput
  key: readonly [string]
  // use() returns hook result merged with { agent } when agent is defined
  use: () => [TAgent] extends [never] ? THookResult : THookResult & { agent: TAgent }
}
export interface ConnectionDefinition<TParams extends ZodTypeAny = ZodTypeAny> {
  id: string
  from: string
  to: string
  toPath?: string
  relation: string
  description?: string
  params?: TParams
}

export interface StriderRouteLike {
  id?: string
  path?: string
  fullPath?: string
  options?: {
    id?: string
    path?: string
    fullPath?: string
  }
}

export type RouteActionsShape = Record<
  string,
  ActionDefinition<ZodTypeAny, ZodTypeAny, unknown, unknown>
>

export type RouteConnectionsShape = Record<string, ConnectionDefinition<ZodTypeAny>>

export interface RouteConnectionConfig<TParams extends ZodTypeAny = ZodTypeAny> {
  id: string
  to: StriderRouteLike | string
  relation: string
  description?: string
  params?: TParams
}

export type RouteConnectionConfigShape = Record<
  string,
  RouteConnectionConfig<ZodTypeAny>
>

export interface WithStriderRouteOptions<
  TActions extends RouteActionsShape = RouteActionsShape,
  TConnections extends RouteConnectionConfigShape = RouteConnectionConfigShape,
> {
  description?: string
  actions?: TActions
  connections?: TConnections
}

export type DecoratedRoute<
  TRoute extends StriderRouteLike = StriderRouteLike,
  TActions extends RouteActionsShape = RouteActionsShape,
  TConnections extends RouteConnectionsShape = RouteConnectionsShape,
> = TRoute & {
  useActions(): TActions
  useConnections(): TConnections
}

export interface RouteSemantics {
  routeId: string
  path?: string
  description?: string
  actions: ActionDefinition<ZodTypeAny, ZodTypeAny, unknown, unknown>[]
  connections: ConnectionDefinition[]
}

export interface StriderAction {
  id: string
  description: string
  key: readonly [string]
  input: Record<string, unknown>
  output: Record<string, unknown>
}

export interface StriderConnection {
  id: string
  from: string
  to: string
  toPath?: string
  relation: string
  description?: string
  params?: Record<string, unknown>
}

export interface StriderRoute {
  routeId: string
  path?: string
  description?: string
  actions: StriderAction[]
  connections: StriderConnection[]
}

export interface StriderMap {
  version: string
  generatedAt: string
  routes: StriderRoute[]
  actionIndex: Record<string, StriderAction>
  connectionIndex: Record<string, StriderConnection>
}
