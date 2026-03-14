import type {
  BlogPost,
  BlogPostSummary,
  CreatePostInput,
  UpdatePostInput,
} from './types'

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

function toSummary(post: BlogPost): BlogPostSummary {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.body.slice(0, 72),
    status: post.status,
    tags: post.tags,
  }
}

function requirePost(postId: string): BlogPost {
  const post = posts.find((candidate) => candidate.id === postId)
  if (!post) {
    throw new Error(`Post "${postId}" was not found`)
  }
  return post
}

export async function listPostSummaries(): Promise<BlogPostSummary[]> {
  return posts.map(toSummary)
}

export async function listPostSummariesFiltered(input: {
  query?: string | undefined
  status?: BlogPost['status'] | undefined
  tag?: string | undefined
  limit?: number | undefined
}): Promise<BlogPostSummary[]> {
  const query = input.query?.trim().toLowerCase()
  const status = input.status
  const tag = input.tag?.trim().toLowerCase()
  const limit = Number.isFinite(input.limit) ? Math.max(1, Math.floor(input.limit as number)) : 50

  const all = await listPostSummaries()
  const filtered = all.filter((post) => {
    if (status && post.status !== status) return false
    if (query && !post.title.toLowerCase().includes(query)) return false
    if (tag && !post.tags.some((t) => t.toLowerCase() === tag)) return false
    return true
  })

  return filtered.slice(0, limit)
}

export async function getBlogPost(postId: string): Promise<BlogPost> {
  return requirePost(postId)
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

  return { publishedAt }
}

export async function deleteBlogPost(postId: string): Promise<void> {
  requirePost(postId)
  posts = posts.filter((post) => post.id !== postId)
}
