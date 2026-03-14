import { useConnection } from '../../../src/index.js'
import { useBlogPost } from '../store'
import { deletePost, publishPost, detailToEdit, detailToList } from '../strider'
import { PostDetailWebMcp } from '../webmcp'

export function PostDetail({ postId }: { postId: string }) {
  const post = useBlogPost(postId)
  const edit = useConnection(detailToEdit, { postId })
  const back = useConnection(detailToList)

  const del = deletePost.use()
  const publish = publishPost.use()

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
        <button type="button" onClick={back.navigate}>
          Back
        </button>
        <button type="button" onClick={edit.navigate}>
          Edit
        </button>

        <button
          type="button"
          disabled={publish.isPending}
          onClick={() => publish.mutate({ postId })}
        >
          {publish.isPending ? 'Publishing…' : 'Publish'}
        </button>

        <button type="button" disabled={del.isPending} onClick={() => del.mutate({ postId })}>
          {del.isPending ? 'Deleting…' : 'Delete'}
        </button>
      </footer>
    </article>
  )
}
