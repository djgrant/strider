import { useSyncExternalStore } from 'react'

export interface BlogPost {
  id: string
  title: string
  body: string
  tags: string[]
  status: 'draft' | 'published'
  publishedAt?: string
}

export interface BlogPostSummary {
  id: string
  title: string
  excerpt: string
  status: BlogPost['status']
}

export interface CreatePostInput {
  title: string
  body: string
  tags: string[]
}

export interface UpdatePostInput extends CreatePostInput {
  postId: string
}

let nextPostId = 4

let posts: BlogPost[] = [
  {
    id: 'p1',
    title: 'Semantic Routing for Agents',
    body: 'A quick introduction to route semantics and intent-aware navigation.',
    tags: ['routing', 'agents'],
    status: 'published',
    publishedAt: '2026-03-01T12:00:00.000Z',
  },
  {
    id: 'p2',
    title: 'Typed Action Contracts',
    body: 'Designing safe mutations with explicit input and output schemas.',
    tags: ['types', 'actions'],
    status: 'draft',
  },
  {
    id: 'p3',
    title: 'WebMCP for Product UIs',
    body: 'Publishing browser-native tools and resources so agents can operate in-app.',
    tags: ['webmcp', 'browser'],
    status: 'draft',
  },
]

let postSummariesSnapshot: BlogPostSummary[] = posts.map(toSummary)

const listeners = new Set<() => void>()

function emitChange(): void {
  postSummariesSnapshot = posts.map(toSummary)
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getPostSnapshot(postId: string): BlogPost | null {
  return posts.find((post) => post.id === postId) ?? null
}

function toSummary(post: BlogPost): BlogPostSummary {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.body.slice(0, 72),
    status: post.status,
  }
}

function requirePost(postId: string): BlogPost {
  const post = getPostSnapshot(postId)

  if (!post) {
    throw new Error(`Post "${postId}" was not found`)
  }

  return post
}

export function listPostSummariesSnapshot(): BlogPostSummary[] {
  return postSummariesSnapshot
}

export function useBlogPosts(): BlogPostSummary[] {
  return useSyncExternalStore(subscribe, listPostSummariesSnapshot, listPostSummariesSnapshot)
}

export function useBlogPost(postId: string): BlogPost | null {
  return useSyncExternalStore(
    subscribe,
    () => getPostSnapshot(postId),
    () => getPostSnapshot(postId)
  )
}

export async function createBlogPost(input: CreatePostInput): Promise<{ postId: string }> {
  const postId = `p${nextPostId}`
  nextPostId += 1

  posts = [
    ...posts,
    {
      id: postId,
      title: input.title,
      body: input.body,
      tags: input.tags,
      status: 'draft',
    },
  ]

  emitChange()
  return { postId }
}

export async function updateBlogPost(input: UpdatePostInput): Promise<void> {
  requirePost(input.postId)

  posts = posts.map((post) =>
    post.id === input.postId
      ? {
          ...post,
          title: input.title,
          body: input.body,
          tags: input.tags,
        }
      : post
  )

  emitChange()
}

export async function publishBlogPost(postId: string): Promise<{ publishedAt: string }> {
  const post = requirePost(postId)
  const publishedAt = post.publishedAt ?? new Date().toISOString()

  posts = posts.map((currentPost) =>
    currentPost.id === postId
      ? {
          ...currentPost,
          status: 'published',
          publishedAt,
        }
      : currentPost
  )

  emitChange()
  return { publishedAt }
}

export async function deleteBlogPost(postId: string): Promise<void> {
  requirePost(postId)
  posts = posts.filter((post) => post.id !== postId)
  emitChange()
}
