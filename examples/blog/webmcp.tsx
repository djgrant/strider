import './webmcp-types'

import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { resolveConnectionHref } from '../../src/index'
import { PostDetailRoute, PostListRoute } from './strider'
import {
  createBlogPost,
  deleteBlogPost,
  getBlogPostSnapshot,
  listPostSummariesSnapshot,
  publishBlogPost,
  setBlogPostStatus,
  updateBlogPost,
} from './store'
import { navigateTo } from './navigation'

const EMPTY_OBJECT_SCHEMA = {
  type: 'object',
  properties: {},
  additionalProperties: false,
} as const

type JsonSchema = Record<string, unknown>

function schemaObject(properties: Record<string, JsonSchema>, required: string[] = []): JsonSchema {
  return {
    type: 'object',
    properties,
    ...(required.length > 0 ? { required } : {}),
    additionalProperties: false,
  }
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

function emptyObjectSchema(): JsonSchema {
  return EMPTY_OBJECT_SCHEMA as unknown as JsonSchema
}

export function BlogWebMcp() {
  const { viewPost } = PostListRoute.useConnections()
  const { edit } = PostDetailRoute.useConnections()

  useWebMcpTool(
    {
      name: 'blog.posts.list',
      description:
        'List blog posts (id/title/status/tags) so you can choose what to open or edit.',
      inputSchema: schemaObject(
        {
          query: {
            type: 'string',
            description: 'Filter by title substring (case-insensitive).',
          },
          status: {
            type: 'string',
            enum: ['draft', 'published'],
            description: 'Filter by post status.',
          },
          tag: { type: 'string', description: 'Filter by a tag slug.' },
          limit: {
            type: 'number',
            description: 'Max number of results to return (default: 50).',
          },
        },
        []
      ),
      annotations: { readOnlyHint: true },
      execute: async (args) => {
        const input = args as {
          query?: string
          status?: 'draft' | 'published'
          tag?: string
          limit?: number
        }

        const query = input.query?.trim().toLowerCase()
        const status = input.status
        const tag = input.tag?.trim().toLowerCase()
        const limit = Number.isFinite(input.limit) ? Math.max(1, Math.floor(input.limit as number)) : 50

        const all = listPostSummariesSnapshot()
        const filtered = all.filter((post) => {
          if (status && post.status !== status) return false
          if (query && !post.title.toLowerCase().includes(query)) return false
          if (tag && !post.tags.some((t) => t.toLowerCase() === tag)) return false
          return true
        })

        return filtered.slice(0, limit).map((post) => ({
          id: post.id,
          title: post.title,
          status: post.status,
          tags: post.tags,
        }))
      },
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.get',
      description: 'Fetch a single post (including body) by id.',
      inputSchema: schemaObject(
        {
          postId: { type: 'string', description: 'Post id like "p2".' },
        },
        ['postId']
      ),
      annotations: { readOnlyHint: true },
      execute: async (args) => {
        const { postId } = args as { postId: string }
        const post = getBlogPostSnapshot(postId)
        if (!post) {
          throw new Error(`Post "${postId}" was not found`)
        }
        return post
      },
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.open_list',
      description: 'Open the posts list page in the UI.',
      inputSchema: emptyObjectSchema(),
      execute: async () => {
        const href = '/posts'
        await navigateTo(href)
        return { href }
      },
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.open',
      description: 'Open a specific post in the UI by id.',
      inputSchema: schemaObject(
        {
          postId: { type: 'string', description: 'Post id like "p2".' },
        },
        ['postId']
      ),
      execute: async (args) => {
        const { postId } = args as { postId: string }
        const href = resolveConnectionHref(viewPost, { postId })
        await navigateTo(href)
        return { href, postId }
      },
    },
    [viewPost.id]
  )

  useWebMcpTool(
    {
      name: 'blog.posts.open_editor',
      description: 'Open the edit screen for a post in the UI by id.',
      inputSchema: schemaObject(
        {
          postId: { type: 'string', description: 'Post id like "p2".' },
        },
        ['postId']
      ),
      execute: async (args) => {
        const { postId } = args as { postId: string }
        const href = resolveConnectionHref(edit, { postId })
        await navigateTo(href)
        return { href, postId }
      },
    },
    [edit.id]
  )

  const executeDelete = useCallback(
    async (input: { postId: string }, client?: ModelContextClient) => {
      const { postId } = input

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
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.create',
      description: 'Create a new draft post.',
      inputSchema: schemaObject(
        {
          title: { type: 'string', description: 'Post title.' },
          body: { type: 'string', description: 'Post content as markdown.' },
          tags: {
            type: 'array',
            items: { type: 'string' },
            description: 'List of tag slugs.',
          },
        },
        ['title', 'body', 'tags']
      ),
      execute: async (args) => {
        const input = args as { title: string; body: string; tags: string[] }
        return createBlogPost(input)
      },
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.update',
      description: 'Persist edits to an existing post.',
      inputSchema: schemaObject(
        {
          postId: { type: 'string', description: 'Post id like "p2".' },
          title: { type: 'string', description: 'Updated title.' },
          body: { type: 'string', description: 'Updated markdown content.' },
          tags: {
            type: 'array',
            items: { type: 'string' },
            description: 'Updated list of tag slugs.',
          },
        },
        ['postId', 'title', 'body', 'tags']
      ),
      execute: async (args) => {
        const input = args as { postId: string; title: string; body: string; tags: string[] }
        await updateBlogPost(input)
        return { ok: true }
      },
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.set_status',
      description: 'Change a post status to draft or published.',
      inputSchema: schemaObject(
        {
          postId: { type: 'string', description: 'Post id like "p2".' },
          status: { type: 'string', enum: ['draft', 'published'] },
        },
        ['postId', 'status']
      ),
      execute: async (args) => {
        const { postId, status } = args as { postId: string; status: 'draft' | 'published' }
        if (status === 'published') {
          return publishBlogPost(postId)
        }
        await setBlogPostStatus(postId, 'draft')
        return { ok: true }
      },
    },
    []
  )

  useWebMcpTool(
    {
      name: 'blog.posts.delete',
      description: 'Permanently delete a post.',
      inputSchema: schemaObject(
        {
          postId: { type: 'string', description: 'Post id like "p2".' },
        },
        ['postId']
      ),
      execute: async (args, client) => executeDelete(args as { postId: string }, client),
    },
    [executeDelete]
  )

  return null
}
