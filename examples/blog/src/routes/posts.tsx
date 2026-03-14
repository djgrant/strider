import { createRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { withStriderRoute } from '../../../../src/index'
import { rootRoute } from './root'
import { PostCreatePage } from '../pages/posts/PostCreatePage'
import { PostDetailPage } from '../pages/posts/PostDetailPage'
import { PostEditPage } from '../pages/posts/PostEditPage'
import { PostsListPage } from '../pages/posts/PostsListPage'
import {
  createPostAction,
  deletePostAction,
  getPostAction,
  listPostsAction,
  publishPostAction,
  updatePostAction,
} from '../features/posts/strider-actions'

function PostListRouteComponent() {
  const connections = postListRoute.useConnections()
  return <PostsListPage connections={connections} />
}

export const postListRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts',
  component: PostListRouteComponent,
})

function PostCreateRouteComponent() {
  const actions = postCreateRoute.useActions()
  const connections = postCreateRoute.useConnections()
  return <PostCreatePage actions={actions} connections={connections} />
}

const postCreateRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/new',
  component: PostCreateRouteComponent,
})

function PostEditRouteComponent() {
  const { postId } = postEditRoute.useParams()
  const actions = postEditRoute.useActions()
  const connections = postEditRoute.useConnections()
  return <PostEditPage postId={postId} actions={actions} connections={connections} />
}

const postEditRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/$postId/edit',
  component: PostEditRouteComponent,
})

function PostDetailRouteComponent() {
  const { postId } = postDetailRoute.useParams()
  const actions = postDetailRoute.useActions()
  const connections = postDetailRoute.useConnections()
  return <PostDetailPage postId={postId} actions={actions} connections={connections} />
}

const postDetailRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/$postId',
  component: PostDetailRouteComponent,
})

export const postListRoute = withStriderRoute(postListRouteBase, {
  description: 'Browse and search all posts',
  actions: {
    list: listPostsAction,
  },
  connections: {
    openPost: {
      id: 'posts.open',
      to: postDetailRouteBase,
      relation: 'view',
      description: 'Open a specific post in the UI by id.',
      params: z.object({
        postId: z.string().describe('The post to view'),
      }),
    },
    openCreate: {
      id: 'posts.open_create',
      to: postCreateRouteBase,
      relation: 'create',
      description: 'Navigate to the create post form',
    },
  },
})

export const postCreateRoute = withStriderRoute(postCreateRouteBase, {
  description: 'Write a new post',
  actions: {
    create: createPostAction,
  },
  connections: {
    back: {
      id: 'posts.back_to_list',
      to: postListRouteBase,
      relation: 'back',
      description: 'Return to the post list without creating a draft',
    },
  },
})

export const postEditRoute = withStriderRoute(postEditRouteBase, {
  description: 'Edit an existing post',
  actions: {
    update: updatePostAction,
  },
  connections: {
    back: {
      id: 'posts.back_to_detail',
      to: postDetailRouteBase,
      relation: 'back',
      description: 'Return to the post detail view',
      params: z.object({
        postId: z.string().describe('The post to reopen'),
      }),
    },
  },
})

export const postDetailRoute = withStriderRoute(postDetailRouteBase, {
  description: 'Read a post and perform post-level actions',
  actions: {
    get: getPostAction,
    publish: publishPostAction,
    remove: deletePostAction,
  },
  connections: {
    edit: {
      id: 'posts.open_editor',
      to: postEditRouteBase,
      relation: 'edit',
      description: 'Open the editor for this post',
      params: z.object({
        postId: z.string().describe('The post to edit'),
      }),
    },
    back: {
      id: 'posts.back_to_list_from_detail',
      to: postListRouteBase,
      relation: 'back',
      description: 'Return to the post list',
    },
  },
})
