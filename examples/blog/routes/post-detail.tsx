import { useAction, useConnection } from '@strider/core'
import { deletePost, publishPost, detailToEdit, detailToList } from '../strider'

export function PostDetail({ postId }: { postId: string }) {
  const del = useAction(deletePost)
  const publish = useAction(publishPost)
  const edit = useConnection(detailToEdit, { postId })
  const back = useConnection(detailToList)

  return (
    <article style={{ display: 'grid', gap: 16 }}>
      <header>
        <h1>Strider Design Notes</h1>
        <p>How to make semantic interfaces feel native in React apps.</p>
      </header>

      <section>
        <p>
          This route demonstrates action consumption from definitions directly. The mutation input
          shape comes from Zod, so <code>del.mutate({'{'} postId {'}'})</code> is fully typed.
        </p>
      </section>

      <footer style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={back.navigate}>
          Back to list
        </button>

        <button type="button" onClick={edit.navigate}>
          Edit
        </button>

        <button
          type="button"
          disabled={publish.isPending}
          onClick={() => {
            publish.mutate({ postId })
          }}
        >
          {publish.isPending ? 'Publishing…' : 'Publish'}
        </button>

        <button
          type="button"
          disabled={del.isPending}
          onClick={() => {
            del.mutate({ postId })
          }}
        >
          {del.isPending ? 'Deleting…' : 'Delete'}
        </button>
      </footer>
    </article>
  )
}
