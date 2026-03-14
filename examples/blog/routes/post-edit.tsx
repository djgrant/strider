import { useEffect, useState } from 'react'
import { useConnection } from '../../../src/index.js'
import { useBlogPost } from '../store'
import { PostEditRoute } from '../strider'
import { PostEditWebMcp } from '../webmcp'

export function PostEdit({ postId }: { postId: string }) {
  const post = useBlogPost(postId)
  const { update } = PostEditRoute.useActions()
  const { back } = PostEditRoute.useConnections()
  const detailLink = useConnection(back, { postId })
  const mutation = update.use()

  const [title, setTitle] = useState(post?.title ?? '')
  const [body, setBody] = useState(post?.body ?? '')
  const [tags, setTags] = useState(post?.tags.join(',') ?? '')

  useEffect(() => {
    if (!post) {
      return
    }

    setTitle(post.title)
    setBody(post.body)
    setTags(post.tags.join(','))
  }, [post])

  if (!post) {
    return <p>Post not found.</p>
  }

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <PostEditWebMcp />

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Edit Post</h1>
        <button type="button" onClick={detailLink.navigate}>
          Back to Post
        </button>
      </header>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Title</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Body</span>
        <textarea
          rows={8}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>

      <label style={{ display: 'grid', gap: 6 }}>
        <span>Tags</span>
        <input value={tags} onChange={(event) => setTags(event.target.value)} />
      </label>

      <button
        type="button"
        disabled={mutation.isPending}
        onClick={() =>
          mutation.mutate({
            postId,
            title,
            body,
            tags: tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean),
          })
        }
      >
        {mutation.isPending ? 'Saving…' : 'Save Changes'}
      </button>
    </main>
  )
}
