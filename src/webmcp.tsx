import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { useNavigate, useRouter } from '@tanstack/react-router'
import type { ActionDefinition, ConnectionDefinition, RouteSemantics } from './types.js'
import { serializeZodSchema } from './schema.js'
import { resolveConnectionHref } from './hooks.js'
import { generateStriderMap } from './map.js'
import { toMcpResource } from './mcp.js'
import { getRouteSemantics } from './route.js'

export type WebMcpToolSchema = Record<string, unknown>

export interface WebMcpClient {
  requestUserInteraction?: (callback: () => unknown | Promise<unknown>) => Promise<unknown>
}

export interface WebMcpTool {
  name: string
  description: string
  inputSchema: WebMcpToolSchema
  annotations?: {
    readOnlyHint?: boolean
  }
  execute: (args: unknown, client?: WebMcpClient) => unknown | Promise<unknown>
}

interface ModelContextLike {
  registerTool: (tool: WebMcpTool) => void
  unregisterTool: (toolName: string) => void
}

function getModelContext(): ModelContextLike | null {
  const navigatorLike = typeof navigator === 'undefined' ? null : (navigator as unknown as { modelContext?: unknown })
  const modelContext = navigatorLike && (navigatorLike.modelContext as ModelContextLike | undefined)
  return modelContext ?? null
}

const toolListeners = new Set<() => void>()
const registeredToolNames = new Set<string>()
let toolSnapshot: string[] = []

function recomputeToolSnapshot(): void {
  toolSnapshot = Array.from(registeredToolNames).sort((a, b) => a.localeCompare(b))
}

function emitToolChange(): void {
  recomputeToolSnapshot()
  for (const listener of toolListeners) {
    listener()
  }
}

function subscribeTools(listener: () => void): () => void {
  toolListeners.add(listener)
  return () => toolListeners.delete(listener)
}

function getToolSnapshot(): string[] {
  return toolSnapshot
}

export function useRegisteredWebMcpToolNames(): string[] {
  return useSyncExternalStore(subscribeTools, getToolSnapshot, getToolSnapshot)
}

export function useWebMcpAvailable(): boolean {
  return Boolean(getModelContext())
}

export function useWebMcpTool(tool: WebMcpTool): void
export function useWebMcpTool(tool: WebMcpTool, deps: readonly unknown[]): void
export function useWebMcpTool(tool: WebMcpTool, _deps?: readonly unknown[]): void {
  const executeRef = useRef(tool.execute)
  executeRef.current = tool.execute

  const stableToolRef = useRef<WebMcpTool | null>(null)

  if (!stableToolRef.current || stableToolRef.current.name !== tool.name) {
    stableToolRef.current = {
      ...tool,
      execute: async (args, client) => executeRef.current(args, client),
    }
  } else {
    stableToolRef.current.description = tool.description
    stableToolRef.current.inputSchema = tool.inputSchema
    if (tool.annotations) {
      stableToolRef.current.annotations = tool.annotations
    } else {
      delete stableToolRef.current.annotations
    }
  }

  useEffect(() => {
    const modelContext = getModelContext()

    if (!modelContext) {
      return
    }

    const stableTool = stableToolRef.current
    if (!stableTool) {
      return
    }

    modelContext.registerTool(stableTool)
    registeredToolNames.add(stableTool.name)
    emitToolChange()

    return () => {
      try {
        modelContext.unregisterTool(stableTool.name)
      } catch {
        // ignore
      }

      registeredToolNames.delete(stableTool.name)
      emitToolChange()
    }
  }, [tool.name])
}

function emptyObjectSchema(): WebMcpToolSchema {
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    type: 'object',
    properties: {},
    additionalProperties: false,
  }
}

function getStriderSemanticsFromRouter(router: unknown): RouteSemantics[] {
  const routesById = (router as { routesById?: Record<string, unknown> }).routesById

  if (!routesById) {
    return []
  }

  return Object.values(routesById)
    .map((route) => getRouteSemantics(route as object))
    .filter((route): route is RouteSemantics => Boolean(route))
}

function assertUniqueIds(kind: string, ids: string[]): void {
  const seen = new Set<string>()
  for (const id of ids) {
    if (seen.has(id)) {
      throw new Error(`Duplicate Strider ${kind} id "${id}" detected while registering WebMCP tools.`)
    }
    seen.add(id)
  }
}

function StriderActionTool({
  namespace,
  action,
}: {
  namespace: string
  action: ActionDefinition<any, any, any, any>
}) {
  const hookResult = action.use() as unknown as { agent?: { execute?: (input: unknown) => unknown | Promise<unknown> } }
  const execute = hookResult.agent?.execute

  if (typeof execute !== 'function') {
    throw new Error(
      `Strider action "${action.id}" is missing an agent.execute() implementation required for WebMCP.`
    )
  }

  const tool = useMemo<WebMcpTool>(() => {
    return {
      name: `${namespace}.${action.id}`,
      description: action.description,
      inputSchema: serializeZodSchema(action.input),
      ...(action.annotations ? { annotations: action.annotations } : {}),
      execute: async (args, client) => (execute as unknown as (a: unknown, c?: WebMcpClient) => unknown)(args, client),
    }
  }, [namespace, action.id, action.description, action.input, action.annotations, execute])

  useWebMcpTool(tool)
  return null
}

function StriderConnectionTool({
  namespace,
  connection,
}: {
  namespace: string
  connection: ConnectionDefinition
}) {
  const navigate = useNavigate()

  const tool = useMemo<WebMcpTool>(() => {
    const inputSchema = connection.params ? serializeZodSchema(connection.params) : emptyObjectSchema()

    return {
      name: `${namespace}.${connection.id}`,
      description:
        connection.description ??
        `Navigate from "${connection.from}" to "${connection.to}" (${connection.relation}).`,
      inputSchema,
      execute: async (args) => {
        const params = (args ?? {}) as Record<string, string | number | boolean>
        const href = resolveConnectionHref(connection, params)
        await navigate({ to: href })
        return { href }
      },
    }
  }, [
    namespace,
    connection.id,
    connection.description,
    connection.from,
    connection.to,
    connection.relation,
    connection.toPath,
    connection.params,
    navigate,
  ])

  useWebMcpTool(tool)
  return null
}

function StriderMapTools({ namespace }: { namespace: string }) {
  const router = useRouter()

  const mapTool = useMemo<WebMcpTool>(() => {
    return {
      name: `${namespace}.strider.map`,
      description: 'Return the current Strider map for this TanStack Router app.',
      inputSchema: emptyObjectSchema(),
      annotations: { readOnlyHint: true },
      execute: async () => generateStriderMap(router),
    }
  }, [namespace, router])

  const mcpTool = useMemo<WebMcpTool>(() => {
    return {
      name: `${namespace}.strider.mcp`,
      description: 'Return the projected MCP resource (schema=1.0) for this app.',
      inputSchema: emptyObjectSchema(),
      annotations: { readOnlyHint: true },
      execute: async () => toMcpResource(generateStriderMap(router)),
    }
  }, [namespace, router])

  useWebMcpTool(mapTool)
  useWebMcpTool(mcpTool)

  return null
}

export function StriderWebMcp({
  namespace,
  includeMaps = true,
}: {
  namespace: string
  includeMaps?: boolean
}) {
  const router = useRouter()

  const semantics = useMemo(() => getStriderSemanticsFromRouter(router), [router])

  const actions = useMemo(() => semantics.flatMap((route) => route.actions), [semantics])
  const connections = useMemo(() => semantics.flatMap((route) => route.connections), [semantics])

  useMemo(() => {
    assertUniqueIds('action', actions.map((action) => action.id))
    assertUniqueIds('connection', connections.map((connection) => connection.id))
    return null
  }, [actions, connections])

  return (
    <>
      {includeMaps ? <StriderMapTools namespace={namespace} /> : null}
      {actions.map((action) => (
        <StriderActionTool key={action.id} namespace={namespace} action={action} />
      ))}
      {connections.map((connection) => (
        <StriderConnectionTool
          key={`${connection.from}:${connection.id}`}
          namespace={namespace}
          connection={connection}
        />
      ))}
    </>
  )
}
