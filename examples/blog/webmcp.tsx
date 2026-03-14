import '@mcp-b/global'

import { useNavigate } from '@tanstack/react-router'
import { useWebMCP, useWebMCPResource } from '@mcp-b/react-webmcp'
import type { InputSchema, JsonSchemaObject } from '@mcp-b/webmcp-types'
import type { z } from 'zod'
import type { ActionDefinition, ConnectionDefinition } from '../../src/index.js'
import {
  generateStriderMap,
  resolveConnectionHref,
  toMcpResource,
} from '../../src/index.js'
import {
  PostCreateRoute,
  PostDetailRoute,
  PostEditRoute,
  PostListRoute,
  registry,
} from './strider'

const EMPTY_OBJECT_SCHEMA = {
  type: 'object',
  properties: {},
  additionalProperties: false,
} as const

const NAVIGATION_OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    href: { type: 'string', description: 'The concrete URL that was opened' },
    routeId: { type: 'string', description: 'The destination route identity' },
    relation: { type: 'string', description: 'The connection relation that was followed' },
  },
  required: ['href', 'routeId', 'relation'],
  additionalProperties: false,
} as const

function toToolName(id: string): string {
  return id.replaceAll('.', '_').replaceAll('-', '_').replaceAll('/', '_').replaceAll('$', '')
}

function getCurrentMap() {
  return generateStriderMap(registry)
}

function isVoidSchema(schema: z.ZodTypeAny): boolean {
  const schemaAsObject = schema as { _def?: { typeName?: string } }
  return schemaAsObject._def?.typeName === 'ZodVoid'
}

function getActionSchema(actionId: string): InputSchema {
  return (getCurrentMap().actionIndex[actionId]?.input ?? EMPTY_OBJECT_SCHEMA) as InputSchema
}

function getActionOutputSchema(actionId: string): JsonSchemaObject {
  return (getCurrentMap().actionIndex[actionId]?.output ?? EMPTY_OBJECT_SCHEMA) as JsonSchemaObject
}

function getConnectionInputSchema(connectionId: string): InputSchema {
  return (getCurrentMap().connectionIndex[connectionId]?.params ?? EMPTY_OBJECT_SCHEMA) as InputSchema
}

function useStriderActionTool<TInput extends z.ZodTypeAny, TOutput extends z.ZodTypeAny>(
  action: ActionDefinition<
    TInput,
    TOutput,
    unknown,
    { execute: (input: z.infer<TInput>) => Promise<z.infer<TOutput>> }
  >
): void {
  const { agent } = action.use()
  const outputSchema = isVoidSchema(action.output) ? undefined : getActionOutputSchema(action.id)

  useWebMCP(
    {
      name: toToolName(action.id),
      description: action.description,
      inputSchema: getActionSchema(action.id),
      ...(outputSchema ? { outputSchema } : {}),
      handler: async (input) => agent.execute(input as z.infer<TInput>),
    },
    [agent]
  )
}

function useStriderConnectionTool<TParams extends z.ZodTypeAny>(
  connection: ConnectionDefinition<TParams>
): void {
  const navigate = useNavigate()

  useWebMCP(
    {
      name: toToolName(connection.id),
      description: connection.description ?? `${connection.relation} to ${connection.to}`,
      inputSchema: getConnectionInputSchema(connection.id),
      outputSchema: NAVIGATION_OUTPUT_SCHEMA,
      handler: async (input) => {
        const href = resolveConnectionHref(
          connection,
          input as Record<string, string | number | boolean>
        )

        await navigate({ to: href })

        return {
          href,
          routeId: connection.to,
          relation: connection.relation,
        }
      },
    },
    [navigate]
  )
}

export function BlogWebMcpResources() {
  useWebMCPResource({
    uri: 'strider://blog/map',
    name: 'Strider blog map',
    description: 'The generated Strider map for the blog example',
    mimeType: 'application/json',
    read: async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(getCurrentMap(), null, 2),
        },
      ],
    }),
  })

  useWebMCPResource({
    uri: 'strider://blog/mcp',
    name: 'Strider blog MCP resource',
    description: 'The WebMCP-friendly view of the blog Strider map',
    mimeType: 'application/json',
    read: async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(toMcpResource(getCurrentMap()), null, 2),
        },
      ],
    }),
  })

  useWebMCPResource({
    uri: 'strider://routes/{routeId}',
    name: 'Strider route semantics',
    description: 'Route-local Strider semantics by route id',
    mimeType: 'application/json',
    read: async (uri, params) => {
      const route = getCurrentMap().routes.find((candidate) => candidate.routeId === params?.routeId)

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(route ?? { error: `Unknown route: ${params?.routeId ?? ''}` }, null, 2),
          },
        ],
      }
    },
  })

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

  useStriderActionTool(create)
  useStriderConnectionTool(back)

  return null
}

export function PostDetailWebMcp() {
  const { publish, remove } = PostDetailRoute.useActions()
  const { edit, back } = PostDetailRoute.useConnections()

  useStriderActionTool(remove)
  useStriderActionTool(publish)
  useStriderConnectionTool(edit)
  useStriderConnectionTool(back)

  return null
}

export function PostEditWebMcp() {
  const { update } = PostEditRoute.useActions()
  const { back } = PostEditRoute.useConnections()

  useStriderActionTool(update)
  useStriderConnectionTool(back)

  return null
}
