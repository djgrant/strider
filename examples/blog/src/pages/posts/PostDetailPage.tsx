import type { ActionDefinition, ConnectionDefinition } from '../../../../../src/types'
import { useConnection } from '../../../../../src/index'
import { usePostQuery } from '../../features/posts/queries'

export function PostDetailPage({
  postId,
  actions,
  connections,
}: {
  postId: string
  actions: {
    publish: ActionDefinition<any, any, any, any>
    remove: ActionDefinition<any, any, any, any>
  }
  connections: { edit: ConnectionDefinition; back: ConnectionDefinition }
}) {
  const post = usePostQuery(postId)
  const editLink = useConnection(connections.edit, { postId })
  const backLink = useConnection(connections.back)

  const del = actions.remove.use() as { isPending: boolean; mutate: (input: unknown) => void }
  const publishMutation = actions.publish.use() as { isPending: boolean; mutate: (input: unknown) => void }

  if (post.isPending) {
    return (
      <main className="container">
        <div className="card">
          <p className="muted">Loading…</p>
        </div>
      </main>
    )
  }

  if (post.error || !post.data) {
    return (
      <main className="container">
        <div className="card">
          <p className="muted">Post not found.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="container">
      <article className="card" style={{ display: 'grid', gap: 14 }}>
        <header>
          <h1 style={{ margin: 0 }}>{post.data.title}</h1>
          <div className="meta">
            <span>Status: {post.data.status}</span>
            <span>Tags: {post.data.tags.join(', ')}</span>
          </div>
        </header>

        <p style={{ margin: 0 }}>{post.data.body}</p>

        <footer className="actions">
          <button type="button" className="button" onClick={backLink.navigate}>
            Back
          </button>
          <button type="button" className="button" onClick={editLink.navigate}>
            Edit
          </button>

          <button
            type="button"
            className="button primary"
            disabled={publishMutation.isPending}
            onClick={() => publishMutation.mutate({ postId })}
          >
            {publishMutation.isPending ? 'Publishing…' : 'Publish'}
          </button>

          <button
            type="button"
            className="button danger"
            disabled={del.isPending}
            onClick={() => {
              const ok = typeof window === 'undefined' ? true : window.confirm(`Delete post "${postId}"?`)
              if (!ok) return
              del.mutate({ postId })
            }}
          >
            {del.isPending ? 'Deleting…' : 'Delete'}
          </button>
        </footer>
      </article>
    </main>
  )
}

