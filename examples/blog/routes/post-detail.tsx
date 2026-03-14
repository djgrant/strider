import { useConnection } from '../../../src/index.js'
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
    <article style={{ display: 'grid', gap: 16 }}>
      <PostDetailWebMcp />

      <header>
        <h1>{post.title}</h1>
        <p>Status: {post.status}</p>
        <p>Tags: {post.tags.join(', ')}</p>
      </header>

      <p>{post.body}</p>

      <footer style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={backLink.navigate}>
          Back
        </button>
        <button type="button" onClick={editLink.navigate}>
          Edit
        </button>

        <button
          type="button"
          disabled={publishMutation.isPending}
          onClick={() => publishMutation.mutate({ postId })}
        >
          {publishMutation.isPending ? 'Publishing…' : 'Publish'}
        </button>

        <button type="button" disabled={del.isPending} onClick={() => del.mutate({ postId })}>
          {del.isPending ? 'Deleting…' : 'Delete'}
        </button>
      </footer>
    </article>
  )
}
