# Strider

`@strider/core` gives TanStack-style routes a semantic surface that agents can inspect and operate.

The core idea is:

- attach actions directly to a route
- attach semantic connections directly to a route
- generate a JSON-schema-backed Strider map from those decorated routes
- optionally project that map into WebMCP

## Current API

The route-facing primitives are:

- `defineAction(...)`
- `withStriderRoute(route, { actions, connections, description })`
- `Route.useActions()`
- `Route.useConnections()`
- `useConnection(connection, params?)`
- `generateStriderMap(router)`
- `toMcpResource(map)`
- `StriderWebMcp({ namespace })`

Strider derives route identity from the route object itself, using `route.id`, `route.fullPath`, or `route.path`.

## Install

```sh
npm install @strider/core zod
```

If you use `useConnection`, you also need React and `@tanstack/react-router`.

## Quick Start

```ts
import { z } from 'zod'
import {
  defineAction,
  generateStriderMap,
  toMcpResource,
  withStriderRoute,
} from '@strider/core'
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'

const rootRoute = createRootRoute()
const postListRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts',
})
const postDetailRouteBase = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/$postId',
})

const publishPost = defineAction({
  id: 'posts.publish',
  description: 'Publish a draft post',
  input: z.object({
    postId: z.string().describe('The post to publish'),
  }),
  output: z.object({
    publishedAt: z.string().datetime(),
  }),
  hook: (fn) => ({
    mutateAsync: fn(async ({ postId }) => ({
      publishedAt: new Date().toISOString(),
    })),
  }),
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
})

export const PostListRoute = withStriderRoute(postListRouteBase, {
  description: 'Browse all blog posts',
  connections: {
    viewPost: {
      id: 'post-list.to-post-detail',
      to: postDetailRouteBase,
      relation: 'view',
      params: z.object({
        postId: z.string(),
      }),
    },
  },
})

export const PostDetailRoute = withStriderRoute(postDetailRouteBase, {
  description: 'Read a single post',
  actions: {
    publish: publishPost,
  },
})

const { publish } = PostDetailRoute.useActions()
const { viewPost } = PostListRoute.useConnections()

const router = createRouter({
  routeTree: rootRoute.addChildren([PostListRoute, PostDetailRoute]),
})

const striderMap = generateStriderMap(router)
const mcpResource = toMcpResource(striderMap)
```

## Route-Attached Semantics

The main ergonomic win is that semantics live on the route object:

```ts
const { publish, remove } = PostDetailRoute.useActions()
const { edit, back } = PostDetailRoute.useConnections()

const publishMutation = publish.use()
```

This keeps the usage shape close to TanStack Router APIs like `Route.useLoaderData()` without requiring Strider to patch TanStack Router itself.

## Generated Map

`generateStriderMap(router)` returns a fully serialized structure:

```json
{
  "version": "0.7.0",
  "generatedAt": "2026-03-14T12:00:00.000Z",
  "routes": [
    {
      "routeId": "/posts/$postId",
      "path": "/posts/$postId",
      "description": "Read a single post",
      "actions": [
        {
          "id": "posts.publish",
          "description": "Publish a draft post",
          "key": ["posts.publish"],
          "input": {
            "type": "object",
            "properties": {
              "postId": { "type": "string" }
            },
            "required": ["postId"],
            "additionalProperties": false
          }
        }
      ]
    }
  ]
}
```

Zod input/output schemas are serialized to JSON Schema draft-07 with `zod-to-json-schema`.

Connections include a resolved `toPath` when Strider can derive the destination path from the target route object. `useConnection(...)` and `resolveConnectionHref(...)` use that to build concrete URLs.

## WebMCP Example

The repo includes a runnable example in [`examples/blog`](/Users/coder/Repos/ai-experiments/strider/examples/blog):

- [`examples/blog/vite.config.ts`](/Users/coder/Repos/ai-experiments/strider/examples/blog/vite.config.ts) enables TanStack Router file-based routing and generates [`examples/blog/src/routeTree.gen.ts`](/Users/coder/Repos/ai-experiments/strider/examples/blog/src/routeTree.gen.ts)
- [`examples/blog/src/routes/posts.index.tsx`](/Users/coder/Repos/ai-experiments/strider/examples/blog/src/routes/posts.index.tsx) (and friends in `examples/blog/src/routes/`) decorate file-routes with actions and connections
- [`examples/blog/src/app-shell.tsx`](/Users/coder/Repos/ai-experiments/strider/examples/blog/src/app-shell.tsx) mounts `StriderWebMcp({ namespace: 'blog' })` to register tools via `navigator.modelContext`
- route components consume actions/connections directly via `Route.useActions()` / `Route.useConnections()` (no prop drilling)

The WebMCP layer exposes one tool per Strider action/connection:

- actions: `blog.<action.id>` (e.g. `blog.posts.list`, `blog.posts.create`)
- connections: `blog.<connection.id>` (e.g. `blog.posts.open_list`, `blog.posts.open_editor`)

### Run the demo

```sh
npm install
npm run dev:blog
```

Then open the URL Vite prints (typically `http://localhost:5173`).

If your browser does not expose `navigator.modelContext`, enable WebMCP in your browser runtime.

## Repo Commands

```sh
npm install
npm run typecheck
npm run build
npm run smoke:blog
npm run dev:blog
```

`smoke:blog` verifies that the example map and MCP resource generate successfully.
