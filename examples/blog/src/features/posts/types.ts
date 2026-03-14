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
  tags: string[]
}

export interface CreatePostInput {
  title: string
  body: string
  tags: string[]
}

export interface UpdatePostInput extends CreatePostInput {
  postId: string
}

