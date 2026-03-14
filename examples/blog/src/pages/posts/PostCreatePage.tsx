import { useState } from 'react'
import type { ActionDefinition, ConnectionDefinition } from '../../../../../src/types'
import { useConnection } from '../../../../../src/index'

export function PostCreatePage({
  actions,
  connections,
}: {
  actions: { create: ActionDefinition<any, any, any, any> }
  connections: { back: ConnectionDefinition }
}) {
  const backLink = useConnection(connections.back)
  const mutation = actions.create.use() as { isPending: boolean; mutate: (input: unknown) => void }

  const [title, setTitle] = useState('A new post')
  const [body, setBody] = useState('Draft content for a brand-new blog post.')
  const [tags, setTags] = useState('agents,webmcp')

  return (
    <main className="container">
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
          <textarea rows={8} value={body} onChange={(event) => setBody(event.target.value)} />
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

