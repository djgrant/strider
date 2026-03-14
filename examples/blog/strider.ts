import { useState } from 'react'
import { z } from 'zod'
import {
  defineAction,
  StriderRegistry,
  withStriderRoute,
} from '../../src/index.js'
import {
  createBlogPost,
  deleteBlogPost,
  publishBlogPost,
  updateBlogPost,
} from './store'

type AsyncActionResult<TInput, TOutput> = {
  data: TOutput | null
  error: Error | null
  isPending: boolean
  mutate: (input: TInput) => void
  mutateAsync: (input: TInput) => Promise<TOutput>
}

function useAsyncAction<TInput, TOutput>(
  execute: (input: TInput) => Promise<TOutput>
): AsyncActionResult<TInput, TOutput> {
  const [data, setData] = useState<TOutput | null>(null)
  const [error, setError] = useState<Error | null>(null)
  const [isPending, setIsPending] = useState(false)

  async function mutateAsync(input: TInput): Promise<TOutput> {
    setIsPending(true)
    setError(null)

    try {
      const result = await execute(input)
      setData(result)
      return result
    } catch (cause) {
      const nextError = cause instanceof Error ? cause : new Error('Action failed')
      setError(nextError)
      throw nextError
    } finally {
      setIsPending(false)
    }
  }

  return {
    data,
    error,
    isPending,
    mutate(input) {
      void mutateAsync(input)
    },
    mutateAsync,
  }
}

const postListRoute = { fullPath: '/posts' }
const postDetailRoute = { fullPath: '/posts/$postId' }
const postEditRoute = { fullPath: '/posts/$postId/edit' }
const postCreateRoute = { fullPath: '/posts/new' }

const createPostAction = defineAction({
  id: 'posts.create',
  description: 'Create a new blog post draft',
  input: z.object({
    title: z.string().describe('Post title'),
    body: z.string().describe('Post content as markdown'),
    tags: z.array(z.string()).describe('List of tag slugs'),
  }),
  output: z.object({
    postId: z.string().describe('The created post id'),
  }),
  hook: (fn) =>
    useAsyncAction(
      fn(async (input) => {
        return createBlogPost(input)
      })
    ),
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
})

const updatePostAction = defineAction({
  id: 'posts.update',
  description: 'Persist edits to an existing post',
  input: z.object({
    postId: z.string(),
    title: z.string().describe('Updated title'),
    body: z.string().describe('Updated markdown content'),
    tags: z.array(z.string()),
  }),
  output: z.void(),
  hook: (fn) =>
    useAsyncAction(
      fn(async (input) => {
        await updateBlogPost(input)
      })
    ),
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
})

const deletePostAction = defineAction({
  id: 'posts.delete',
  description: 'Permanently delete a post',
  input: z.object({ postId: z.string() }),
  output: z.void(),
  hook: (fn) =>
    useAsyncAction(
      fn(async ({ postId }) => {
        await deleteBlogPost(postId)
      })
    ),
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
})

const publishPostAction = defineAction({
  id: 'posts.publish',
  description: 'Publish a draft post',
  input: z.object({ postId: z.string() }),
  output: z.object({
    publishedAt: z.string().datetime().describe('When the post went live'),
  }),
  hook: (fn) =>
    useAsyncAction(
      fn(async ({ postId }) => {
        return publishBlogPost(postId)
      })
    ),
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
})

export const PostListRoute = withStriderRoute(postListRoute, {
  description: 'Browse and search all posts',
  connections: {
    viewPost: {
      id: 'post-list.to-post-detail',
      to: postDetailRoute,
      relation: 'view',
      description: 'Open an individual post from the list',
      params: z.object({
        postId: z.string().describe('The post to view'),
      }),
    },
    createPost: {
      id: 'post-list.to-post-create',
      to: postCreateRoute,
      relation: 'create',
      description: 'Navigate to the create post form',
    },
  },
})

export const PostDetailRoute = withStriderRoute(postDetailRoute, {
  description: 'Read a post and perform post-level actions',
  actions: {
    publish: publishPostAction,
    remove: deletePostAction,
  },
  connections: {
    edit: {
      id: 'post-detail.to-post-edit',
      to: postEditRoute,
      relation: 'edit',
      description: 'Open the editor for this post',
      params: z.object({
        postId: z.string().describe('The post to edit'),
      }),
    },
    back: {
      id: 'post-detail.to-post-list',
      to: postListRoute,
      relation: 'back',
      description: 'Return to the post list',
    },
  },
})

export const PostEditRoute = withStriderRoute(postEditRoute, {
  description: 'Edit an existing post',
  actions: {
    update: updatePostAction,
  },
  connections: {
    back: {
      id: 'post-edit.to-post-detail',
      to: postDetailRoute,
      relation: 'back',
      description: 'Return to the post detail view',
      params: z.object({
        postId: z.string().describe('The post to reopen'),
      }),
    },
  },
})

export const PostCreateRoute = withStriderRoute(postCreateRoute, {
  description: 'Write a new post',
  actions: {
    create: createPostAction,
  },
  connections: {
    back: {
      id: 'post-create.to-post-list',
      to: postListRoute,
      relation: 'back',
      description: 'Return to the post list without creating a draft',
    },
  },
})

export const routes = [PostListRoute, PostDetailRoute, PostEditRoute, PostCreateRoute] as const

export const registry = new StriderRegistry()

for (const route of routes) {
  registry.registerRoute(route)
}
