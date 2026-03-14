import { useState } from 'react'
import { z } from 'zod'
import {
  defineAction,
  defineConnection,
  globalRegistry,
} from '../../src/index.js'
import {
  createBlogPost,
  deleteBlogPost,
  publishBlogPost,
  updateBlogPost,
} from './store'

globalRegistry.registerRoute('post-list', {
  description: 'Browse and search all posts',
  path: '/posts',
})
globalRegistry.registerRoute('post-detail', {
  description: 'Read a post and perform post-level actions',
  path: '/posts/:postId',
})
globalRegistry.registerRoute('post-edit', {
  description: 'Edit an existing post',
  path: '/posts/:postId/edit',
})
globalRegistry.registerRoute('post-create', {
  description: 'Write a new post',
  path: '/posts/new',
})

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

export const deletePost = defineAction({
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

export const publishPost = defineAction({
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

export const createPost = defineAction({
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

export const updatePost = defineAction({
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

export const listToDetail = defineConnection({
  id: 'post-list.to-post-detail',
  from: 'post-list',
  to: 'post-detail',
  relation: 'view',
  description: 'Open an individual post from the list',
  params: z.object({
    postId: z.string().describe('The post to view'),
  }),
})

export const listToCreate = defineConnection({
  id: 'post-list.to-post-create',
  from: 'post-list',
  to: 'post-create',
  relation: 'create',
  description: 'Navigate to the create post form',
})

export const detailToEdit = defineConnection({
  id: 'post-detail.to-post-edit',
  from: 'post-detail',
  to: 'post-edit',
  relation: 'edit',
  description: 'Open the editor for this post',
  params: z.object({
    postId: z.string().describe('The post to edit'),
  }),
})

export const detailToList = defineConnection({
  id: 'post-detail.to-post-list',
  from: 'post-detail',
  to: 'post-list',
  relation: 'back',
  description: 'Return to the post list',
})

export const createToList = defineConnection({
  id: 'post-create.to-post-list',
  from: 'post-create',
  to: 'post-list',
  relation: 'back',
  description: 'Return to the post list without creating a draft',
})

export const editToDetail = defineConnection({
  id: 'post-edit.to-post-detail',
  from: 'post-edit',
  to: 'post-detail',
  relation: 'back',
  description: 'Return to the post detail view',
  params: z.object({
    postId: z.string().describe('The post to reopen'),
  }),
})

globalRegistry.registerAction('post-create', createPost)
globalRegistry.registerAction('post-edit', updatePost)
globalRegistry.registerAction('post-detail', deletePost)
globalRegistry.registerAction('post-detail', publishPost)

globalRegistry.registerConnection(listToDetail)
globalRegistry.registerConnection(listToCreate)
globalRegistry.registerConnection(detailToEdit)
globalRegistry.registerConnection(detailToList)
globalRegistry.registerConnection(createToList)
globalRegistry.registerConnection(editToDetail)

export const registry = globalRegistry
