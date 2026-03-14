import {
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { BlogAppShell } from './app-shell'
import { Home } from './routes/home'
import { PostCreate } from './routes/post-create'
import { PostDetail } from './routes/post-detail'
import { PostEdit } from './routes/post-edit'
import { PostList } from './routes/post-list'

const rootRoute = createRootRoute({
  component: BlogAppShell,
})

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Home,
})

const postListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts',
  component: PostList,
})

const postCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/new',
  component: PostCreate,
})

const postDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/$postId',
  component: () => <PostDetail postId={postDetailRoute.useParams().postId} />,
})

const postEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/$postId/edit',
  component: () => <PostEdit postId={postEditRoute.useParams().postId} />,
})

const routeTree = rootRoute.addChildren([
  homeRoute,
  postListRoute,
  postCreateRoute,
  postDetailRoute,
  postEditRoute,
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  defaultNotFoundComponent: () => (
    <main className="container">
      <div className="card">
        <h1>Not Found</h1>
        <p>That page does not exist.</p>
      </div>
    </main>
  ),
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

