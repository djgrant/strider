# Strider

`@strider/core` is a TypeScript companion library for TanStack Router apps that want a machine-readable semantic layer.

It lets you define:

- typed actions with Zod input/output schemas
- semantic route connections like `view`, `edit`, `create`, and `back`
- a generated Strider map that can be exposed to agents or bridged into WebMCP

## Current API

Strider currently exports:

- `defineAction`
- `defineConnection`
- `StriderRegistry`
- `globalRegistry`
- `generateStriderMap`
- `toMcpResource`
- `useConnection`
- `resolveConnectionHref`

`generateStriderMap` serializes Zod schemas to JSON Schema draft-07 using `zod-to-json-schema`.

## Install

```sh
npm install @strider/core zod
```

If you use `useConnection`, you also need TanStack Router and React in your app.

## Quick Start

```ts
import { z } from 'zod'
import {
  StriderRegistry,
  defineAction,
  defineConnection,
  generateStriderMap,
  toMcpResource,
} from '@strider/core'

const registry = new StriderRegistry()

registry.registerRoute('post-list', {
  description: 'Browse all blog posts',
  path: '/posts',
})

registry.registerRoute('post-detail', {
  description: 'Read a single post',
  path: '/posts/:postId',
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
    mutateAsync: fn(async ({ postId }) => {
      return {
        publishedAt: new Date().toISOString(),
      }
    }),
  }),
  agent: (hook) => ({
    execute: hook.mutateAsync,
  }),
})

const listToDetail = defineConnection({
  id: 'post-list.to-post-detail',
  from: 'post-list',
  to: 'post-detail',
  relation: 'view',
  description: 'Open a post from the list',
  params: z.object({
    postId: z.string(),
  }),
})

registry.registerAction('post-detail', publishPost)
registry.registerConnection(listToDetail)

const striderMap = generateStriderMap(registry)
const mcpResource = toMcpResource(striderMap)
```

## Generated Map Shape

`generateStriderMap(registry)` returns a serialized structure with routes, actions, and connections:

```json
{
  "version": "0.6.0",
  "generatedAt": "2026-03-14T12:00:00.000Z",
  "routes": [
    {
      "routeId": "post-detail",
      "path": "/posts/:postId",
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
          },
          "output": {
            "type": "object",
            "properties": {
              "publishedAt": {
                "type": "string",
                "format": "date-time"
              }
            },
            "required": ["publishedAt"],
            "additionalProperties": false
          }
        }
      ],
      "connections": []
    }
  ]
}
```

Connections also carry `toPath` when the destination route has a registered `path`, which is what `useConnection` and `resolveConnectionHref` use to build real URLs.

## WebMCP Example

The repo includes a full blog example under [`examples/blog`](./examples/blog) that shows three layers working together:

1. `examples/blog/strider.ts`
   Defines routes, actions, and semantic connections.
2. `examples/blog/webmcp.tsx`
   Bridges those definitions into WebMCP with `@mcp-b/global` and `@mcp-b/react-webmcp`.
3. `examples/blog/routes/*`
   Uses the same Strider definitions from normal React route components.

The example registers:

- WebMCP tools for route-local actions like `posts.publish`, `posts.delete`, `posts.create`, and `posts.update`
- WebMCP tools for semantic navigation connections like `post-list.to-post-detail`
- WebMCP resources at `strider://blog/map`, `strider://blog/mcp`, and `strider://routes/{routeId}`

## Repo Commands

```sh
npm install
npm run typecheck
npm run build
npm run smoke:blog
```

`smoke:blog` verifies that the example map and MCP resource are generated successfully.
