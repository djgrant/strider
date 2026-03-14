import { useState } from 'react'
import { useConnection } from '../../../src/index.js'
import { PostCreateRoute } from '../strider'
import { PostCreateWebMcp } from '../webmcp'

export function PostCreate() {
  const { create } = PostCreateRoute.useActions()
  const { back } = PostCreateRoute.useConnections()
  const backLink = useConnection(back)
  const mutation = create.use()

  const [title, setTitle] = useState('A new post')
  const [body, setBody] = useState('Draft content for a brand-new blog post.')
  const [tags, setTags] = useState('agents,webmcp')

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <PostCreateWebMcp />

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>New Post</h1>
        <button type="button" onClick={backLink.navigate}>
          Back to Posts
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
            title,
            body,
            tags: tags
              .split(',')
              .map((tag) => tag.trim())
              .filter(Boolean),
          })
        }
      >
        {mutation.isPending ? 'Creating…' : 'Create Draft'}
      </button>
    </main>
  )
}
