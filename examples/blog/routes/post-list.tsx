import { useAction, useConnection } from '@strider/core'
import { createPost, listToCreate, listToDetail } from '../strider'

type PostSummary = {
  id: string
  title: string
  excerpt: string
}

const mockPosts: PostSummary[] = [
  { id: 'p1', title: 'Semantic Routing for Agents', excerpt: 'A quick introduction...' },
  { id: 'p2', title: 'Typed Action Contracts', excerpt: 'Designing safe mutations...' },
  { id: 'p3', title: 'StriderMap in Production', excerpt: 'Publishing semantic app maps...' },
]

function PostRow({ post }: { post: PostSummary }) {
  const view = useConnection(listToDetail, { postId: post.id })

  return (
    <li style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
      <h2 style={{ marginTop: 0 }}>{post.title}</h2>
      <p>{post.excerpt}</p>
      <a
        href={view.href}
        onClick={(event) => {
          event.preventDefault()
          view.navigate()
        }}
      >
        View
      </a>
    </li>
  )
}

export function PostList() {
  const createRoute = useConnection(listToCreate)
  const createMutation = useAction(createPost)

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Posts</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" onClick={createRoute.navigate}>
            New Post
          </button>
          <button
            type="button"
            disabled={createMutation.isPending}
            onClick={() => {
              createMutation.mutate({
                title: 'Untitled draft',
                body: '# New post',
                tags: ['draft'],
              })
            }}
          >
            {createMutation.isPending ? 'Creating…' : 'Quick Draft'}
          </button>
        </div>
      </header>

      <ul style={{ display: 'grid', gap: 12, listStyle: 'none', padding: 0, margin: 0 }}>
        {mockPosts.map((post) => (
          <PostRow key={post.id} post={post} />
        ))}
      </ul>
    </main>
  )
}
