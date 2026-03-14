import './webmcp-types'

import { useCallback, useEffect, useSyncExternalStore } from 'react'
import type { z } from 'zod'
import type { ActionDefinition, ConnectionDefinition } from '../../src/index'
import {
  generateStriderMap,
  resolveConnectionHref,
  toMcpResource,
} from '../../src/index'
import {
  PostCreateRoute,
  PostDetailRoute,
  PostEditRoute,
  PostListRoute,
  registry,
} from './strider'
import {
  createBlogPost,
  deleteBlogPost,
  publishBlogPost,
  updateBlogPost,
} from './store'
import { navigateTo } from './navigation'

const EMPTY_OBJECT_SCHEMA = {
  type: 'object',
  properties: {},
  additionalProperties: false,
} as const

type JsonSchema = Record<string, unknown>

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
  return typeof navigator !== 'undefined' && typeof navigator.modelContext?.registerTool === 'function'
}

function useWebMcpTool(
  tool: ModelContextTool,
  deps: readonly unknown[]
): void {
  useEffect(() => {
    const modelContext = navigator.modelContext

    if (!modelContext) {
      return
    }

    modelContext.registerTool(tool)
    registeredToolNames.add(tool.name)
    emitToolChange()

    return () => {
      try {
        modelContext.unregisterTool(tool.name)
      } catch {
        // ignore
      }

      registeredToolNames.delete(tool.name)
      emitToolChange()
    }
  }, deps)
}

function getCurrentMap() {
  return generateStriderMap(registry)
}

function getActionSchema(actionId: string): JsonSchema {
  return (getCurrentMap().actionIndex[actionId]?.input ?? EMPTY_OBJECT_SCHEMA) as JsonSchema
}

function getConnectionInputSchema(connectionId: string): JsonSchema {
  return (getCurrentMap().connectionIndex[connectionId]?.params ?? EMPTY_OBJECT_SCHEMA) as JsonSchema
}

function emptyObjectSchema(): JsonSchema {
  return EMPTY_OBJECT_SCHEMA as unknown as JsonSchema
}

function useStriderActionTool<TInput extends z.ZodTypeAny, TOutput extends z.ZodTypeAny>(
  action: ActionDefinition<
    TInput,
    TOutput,
    unknown,
    { execute: (input: z.infer<TInput>) => Promise<z.infer<TOutput>> }
  >,
  execute: (input: z.infer<TInput>, client?: ModelContextClient) => Promise<unknown>
): void {
  useWebMcpTool(
    {
      name: action.id,
      description: action.description,
      inputSchema: getActionSchema(action.id),
      execute: async (args, client) => execute(args as z.infer<TInput>, client),
    },
    [action.id, action.description, execute]
  )
}

function useStriderConnectionTool<TParams extends z.ZodTypeAny>(
  connection: ConnectionDefinition<TParams>
): void {
  useWebMcpTool(
    {
      name: connection.id,
      description: connection.description ?? `${connection.relation} to ${connection.to}`,
      inputSchema: getConnectionInputSchema(connection.id),
      execute: async (args) => {
        const href = resolveConnectionHref(
          connection,
          args as Record<string, string | number | boolean>
        )

        await navigateTo(href)

        return {
          href,
          routeId: connection.to,
          relation: connection.relation,
        }
      },
    },
    [connection.id]
  )
}

export function BlogWebMcpGlobals() {
  useWebMcpTool(
    {
      name: 'strider.blog.get_map',
      description: 'Get the generated Strider map for this demo',
      inputSchema: emptyObjectSchema(),
      execute: async () => getCurrentMap(),
    },
    []
  )

  useWebMcpTool(
    {
      name: 'strider.blog.get_mcp_resource',
      description: 'Get the MCP resource view of the generated Strider map',
      inputSchema: emptyObjectSchema(),
      execute: async () => toMcpResource(getCurrentMap()),
    },
    []
  )

  useWebMcpTool(
    {
      name: 'strider.blog.get_route',
      description: 'Get route-local Strider semantics by route id',
      inputSchema: {
        type: 'object',
        properties: {
          routeId: { type: 'string', description: 'A route id like /posts or /posts/$postId' },
        },
        required: ['routeId'],
        additionalProperties: false,
      },
      execute: async (args) => {
        const input = args as { routeId: string }
        const route = getCurrentMap().routes.find((candidate) => candidate.routeId === input.routeId)
        return route ?? { error: `Unknown route: ${input.routeId}` }
      },
    },
    []
  )

  return null
}

export function PostListWebMcp() {
  const { viewPost, createPost } = PostListRoute.useConnections()

  useStriderConnectionTool(viewPost)
  useStriderConnectionTool(createPost)

  return null
}

export function PostCreateWebMcp() {
  const { create } = PostCreateRoute.useActions()
  const { back } = PostCreateRoute.useConnections()

  const executeCreate = useCallback(async (input: z.infer<typeof create.input>) => {
    return createBlogPost(input)
  }, [])

  useStriderActionTool(create, executeCreate)
  useStriderConnectionTool(back)

  return null
}

export function PostDetailWebMcp() {
  const { publish, remove } = PostDetailRoute.useActions()
  const { edit, back } = PostDetailRoute.useConnections()

  const executeRemove = useCallback(async (input: { postId: string }, client?: ModelContextClient) => {
    const postId = (input as { postId: string }).postId

    const perform = async () => {
      const ok = typeof window === 'undefined' ? true : window.confirm(`Delete post "${postId}"?`)
      if (!ok) {
        throw new Error('Cancelled')
      }
      await deleteBlogPost(postId)
      return { ok: true }
    }

    if (client?.requestUserInteraction) {
      await client.requestUserInteraction(perform)
      return { ok: true }
    }

    return perform()
  }, [])

  const executePublish = useCallback(async (input: { postId: string }) => {
    return publishBlogPost(input.postId)
  }, [])

  useStriderActionTool(remove, executeRemove)
  useStriderActionTool(publish, executePublish)
  useStriderConnectionTool(edit)
  useStriderConnectionTool(back)

  return null
}

export function PostEditWebMcp() {
  const { update } = PostEditRoute.useActions()
  const { back } = PostEditRoute.useConnections()

  const executeUpdate = useCallback(async (input: z.infer<typeof update.input>) => {
    await updateBlogPost(input)
    return { ok: true }
  }, [])

  useStriderActionTool(update, executeUpdate)
  useStriderConnectionTool(back)

  return null
}
