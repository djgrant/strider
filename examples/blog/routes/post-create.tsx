import { useState } from 'react'
import { useConnection } from '../../../src/index'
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
    <main className="container">
      <PostCreateWebMcp />

      <div className="card">
        <div className="row">
        <h1>New Post</h1>
        <button type="button" className="button" onClick={backLink.navigate}>
          Back to Posts
        </button>
        </div>

      <label className="field">
        <span>Title</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>

      <label className="field">
        <span>Body</span>
        <textarea
          rows={8}
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>

      <label className="field">
        <span>Tags</span>
        <input value={tags} onChange={(event) => setTags(event.target.value)} />
      </label>

      <button
        type="button"
        className="button primary"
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
      </div>
    </main>
  )
}
