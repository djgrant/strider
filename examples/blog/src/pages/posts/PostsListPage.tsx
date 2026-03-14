import type { MouseEvent } from 'react'
import { useConnection } from '../../../../../src/index'
import type { ConnectionDefinition } from '../../../../../src/types'
import { usePostSummariesQuery, type BlogPostSummary } from '../../features/posts/queries'

function PostRow({
  post,
  openPost,
}: {
  post: BlogPostSummary
  openPost: ConnectionDefinition
}) {
  const view = useConnection(openPost, { postId: post.id })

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

export function PostsListPage({
  connections,
}: {
  connections: { openPost: ConnectionDefinition; openCreate: ConnectionDefinition }
}) {
  const posts = usePostSummariesQuery()
  const createRoute = useConnection(connections.openCreate)

  return (
    <main className="container">
      <div className="card">
        <div className="row">
          <h1>Posts</h1>
          <button type="button" className="button primary" onClick={createRoute.navigate}>
            New Post
          </button>
        </div>

        {posts.isPending ? <p className="muted">Loading…</p> : null}
        {posts.error ? <p className="muted">Failed to load posts.</p> : null}

        <ul className="posts">
          {(posts.data ?? []).map((post) => (
            <PostRow key={post.id} post={post} openPost={connections.openPost} />
          ))}
        </ul>
      </div>
    </main>
  )
}

