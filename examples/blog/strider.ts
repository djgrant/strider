import { z } from 'zod'
import { defineAction, defineConnection, globalRegistry } from '@strider/core'

// — Routes —

globalRegistry.registerRoute('post-list', 'Browse and search all posts')
globalRegistry.registerRoute('post-detail', 'Read a post and perform post-level actions')
globalRegistry.registerRoute('post-edit', 'Edit an existing post')
globalRegistry.registerRoute('post-create', 'Write a new post')

// — Actions —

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
  handler: async (input) => {
    return fetch('/api/posts', {
      method: 'POST',
      body: JSON.stringify(input),
    }).then((r) => r.json())
  },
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
  handler: async ({ postId, ...body }) => {
    await fetch(`/api/posts/${postId}`, { method: 'PUT', body: JSON.stringify(body) })
  },
})

export const deletePost = defineAction({
  id: 'posts.delete',
  description: 'Permanently delete a post',
  input: z.object({ postId: z.string() }),
  output: z.void(),
  handler: async ({ postId }) => {
    await fetch(`/api/posts/${postId}`, { method: 'DELETE' })
  },
})

export const publishPost = defineAction({
  id: 'posts.publish',
  description: 'Publish a draft post',
  input: z.object({ postId: z.string() }),
  output: z.object({
    publishedAt: z.string().datetime().describe('When the post went live'),
  }),
  handler: async ({ postId }) => {
    return fetch(`/api/posts/${postId}/publish`, { method: 'POST' }).then((r) => r.json())
  },
})

// — Connections —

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

// — Register —

globalRegistry.registerAction('post-create', createPost)
globalRegistry.registerAction('post-edit', updatePost)
globalRegistry.registerAction('post-detail', deletePost)
globalRegistry.registerAction('post-detail', publishPost)

globalRegistry.registerConnection(listToDetail)
globalRegistry.registerConnection(listToCreate)
globalRegistry.registerConnection(detailToEdit)
globalRegistry.registerConnection(detailToList)

export const registry = globalRegistry
