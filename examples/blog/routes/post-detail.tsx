import { useConnection } from '../../../src/index'
import { useBlogPost } from '../store'
import { PostDetailRoute } from '../strider'
import { PostDetailWebMcp } from '../webmcp'

export function PostDetail({ postId }: { postId: string }) {
  const post = useBlogPost(postId)
  const { publish, remove } = PostDetailRoute.useActions()
  const { edit, back } = PostDetailRoute.useConnections()

  const editLink = useConnection(edit, { postId })
  const backLink = useConnection(back)

  const del = remove.use()
  const publishMutation = publish.use()

  if (!post) {
    return <p>Post not found.</p>
  }

  return (
    <main className="container">
      <PostDetailWebMcp />

      <article className="card" style={{ display: 'grid', gap: 14 }}>
        <header>
          <h1 style={{ margin: 0 }}>{post.title}</h1>
          <div className="meta">
            <span>Status: {post.status}</span>
            <span>Tags: {post.tags.join(', ')}</span>
          </div>
        </header>

        <p style={{ margin: 0 }}>{post.body}</p>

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
            onClick={() => del.mutate({ postId })}
          >
            {del.isPending ? 'Deleting…' : 'Delete'}
          </button>
        </footer>
      </article>
    </main>
  )
}
