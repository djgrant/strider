import type { MouseEvent } from 'react'
import { useConnection } from '../../../src/index.js'
import { useBlogPosts, type BlogPostSummary } from '../store'
import { PostListRoute } from '../strider'
import { PostListWebMcp } from '../webmcp'

function PostRow({ post }: { post: BlogPostSummary }) {
  const { viewPost } = PostListRoute.useConnections()
  const view = useConnection(viewPost, { postId: post.id })

  return (
    <li style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
      <h2 style={{ marginTop: 0 }}>{post.title}</h2>
      <p>{post.excerpt}</p>
      <p>Status: {post.status}</p>
      <a
        href={view.href}
        onClick={(event: MouseEvent<HTMLAnchorElement>) => {
          event.preventDefault()
          view.navigate()
        }}
      >
        View
      </a>
    </li>
  )
}

export function PostList() {
  const posts = useBlogPosts()
  const { createPost } = PostListRoute.useConnections()
  const createRoute = useConnection(createPost)

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <PostListWebMcp />

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Posts</h1>
        <button type="button" onClick={createRoute.navigate}>
          New Post
        </button>
      </header>

      <ul style={{ display: 'grid', gap: 12, listStyle: 'none', padding: 0, margin: 0 }}>
        {posts.map((post) => (
          <PostRow key={post.id} post={post} />
        ))}
      </ul>
    </main>
  )
}
