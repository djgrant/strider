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
- `generateStriderMap(registry)`
- `toMcpResource(map)`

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
  StriderRegistry,
  defineAction,
  generateStriderMap,
  toMcpResource,
  withStriderRoute,
} from '@strider/core'

const postListRoute = { fullPath: '/posts' }
const postDetailRoute = { fullPath: '/posts/$postId' }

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

export const PostListRoute = withStriderRoute(postListRoute, {
  description: 'Browse all blog posts',
  connections: {
    viewPost: {
      id: 'post-list.to-post-detail',
      to: postDetailRoute,
      relation: 'view',
      params: z.object({
        postId: z.string(),
      }),
    },
  },
})

export const PostDetailRoute = withStriderRoute(postDetailRoute, {
  description: 'Read a single post',
  actions: {
    publish: publishPost,
  },
})

const { publish } = PostDetailRoute.useActions()
const { viewPost } = PostListRoute.useConnections()

const registry = new StriderRegistry()
registry.registerRoute(PostListRoute)
registry.registerRoute(PostDetailRoute)

const striderMap = generateStriderMap(registry)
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

`generateStriderMap(registry)` returns a fully serialized structure:

```json
{
  "version": "0.6.0",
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

- [strider.ts](/Users/coder/Repos/ai-experiments/strider/examples/blog/strider.ts) decorates route objects with actions and connections
- [webmcp.tsx](/Users/coder/Repos/ai-experiments/strider/examples/blog/webmcp.tsx) registers global, domain-focused WebMCP tools (using `navigator.modelContext`)
- [post-list.tsx](/Users/coder/Repos/ai-experiments/strider/examples/blog/routes/post-list.tsx), [post-detail.tsx](/Users/coder/Repos/ai-experiments/strider/examples/blog/routes/post-detail.tsx), [post-create.tsx](/Users/coder/Repos/ai-experiments/strider/examples/blog/routes/post-create.tsx), and [post-edit.tsx](/Users/coder/Repos/ai-experiments/strider/examples/blog/routes/post-edit.tsx) consume `Route.useActions()` and `Route.useConnections()` directly

The WebMCP layer exposes:

- `blog.posts.list` and `blog.posts.get` for minimal post discovery
- `blog.posts.open_list`, `blog.posts.open`, and `blog.posts.open_editor` for in-app navigation
- `blog.posts.create`, `blog.posts.update`, `blog.posts.set_status`, and `blog.posts.delete` for post mutations

### Run the demo

```sh
npm install
npm run dev:blog
```

Then open the URL Vite prints (typically `http://localhost:5173`).

If your browser does not expose `navigator.modelContext`, enable WebMCP using the spec + the Chrome 146 guide you linked in the prompt.

## Repo Commands

```sh
npm install
npm run typecheck
npm run build
npm run smoke:blog
npm run dev:blog
```

`smoke:blog` verifies that the example map and MCP resource generate successfully.
