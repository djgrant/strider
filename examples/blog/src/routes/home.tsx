import { createRoute } from '@tanstack/react-router'
import { withStriderRoute } from '../../../../src/index'
import { HomePage } from '../pages/HomePage'
import { rootRoute } from './root'
import { postListRouteBase } from './posts'

function HomeRouteComponent() {
  const connections = homeRoute.useConnections()
  return <HomePage connections={connections} />
}

const homeRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomeRouteComponent,
})

export const homeRoute = withStriderRoute(homeRouteBase, {
  description: 'Landing page for the demo app',
  connections: {
    openPosts: {
      id: 'posts.open_list',
      to: postListRouteBase,
      relation: 'open',
      description: 'Open the posts list page in the UI.',
    },
  },
})

