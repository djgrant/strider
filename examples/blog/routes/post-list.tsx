import type { MouseEvent } from 'react'
import { useConnection } from '../../../src/index'
import { useBlogPosts, type BlogPostSummary } from '../store'
import { PostListRoute } from '../strider'
import { PostListWebMcp } from '../webmcp'

function PostRow({ post }: { post: BlogPostSummary }) {
  const { viewPost } = PostListRoute.useConnections()
  const view = useConnection(viewPost, { postId: post.id })

  return (
    <li className="post">
      <h2>{post.title}</h2>
      <p style={{ margin: 0 }}>{post.excerpt}</p>
      <div className="meta">
        <span>Status: {post.status}</span>
        <span>Id: {post.id}</span>
      </div>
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
    <main className="container">
      <PostListWebMcp />

      <div className="card">
        <div className="row">
          <h1>Posts</h1>
          <button type="button" className="button primary" onClick={createRoute.navigate}>
          New Post
          </button>
        </div>

        <ul className="posts">
        {posts.map((post) => (
          <PostRow key={post.id} post={post} />
        ))}
        </ul>
      </div>
    </main>
  )
}
