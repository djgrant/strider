import { createRouter } from '@tanstack/react-router'
import { rootRoute } from './routes/root'
import { homeRoute } from './routes/home'
import {
  postCreateRoute,
  postDetailRoute,
  postEditRoute,
  postListRoute,
} from './routes/posts'
import { mcpResourceRoute, striderMapRoute } from './routes/strider'

const routeTree = rootRoute.addChildren([
  homeRoute,
  postListRoute,
  postCreateRoute,
  postDetailRoute,
  postEditRoute,
  striderMapRoute,
  mcpResourceRoute,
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

