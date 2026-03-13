# Strider

`@strider/core` is a TypeScript companion library for TanStack Router apps.

It makes **navigation intent** and **state-changing operations** first-class and generates a machine-readable semantic interface that AI agents can use to understand and operate your app safely.

## Why Strider?

UI trees are great for humans, but AI agents need a stable semantic model:

- What routes exist?
- Where can I navigate from here?
- What actions can I execute, and with what input/output shape?

Strider gives you that model through three concepts:

## Core concepts

### 1) Actions

**Actions** are typed contracts between a trigger (button/form/etc.) and a handler (mutation/server action/etc.).

The contract itself is what an AI reads:

- id / name / description
- input schema
- output schema
- optional handler

### 2) Connections

**Connections** model semantic navigation relationships between routes.

They are more than links—they encode intent and meaning:

- `view`, `edit`, `create`, `delete`, `navigate`, `back`, etc.
- source route (`from`) and destination route (`to`)
- parameter descriptions

### 3) StriderMap

**StriderMap** is the generated, machine-readable overlay of your app surface:

- all routes
- actions per route
- connections per route
- flat indexes for fast lookup by action/connection id

## Quick start

```ts
import {
  defineAction,
  defineConnection,
  StriderRegistry,
  generateStriderMap,
} from '@strider/core'

const registry = new StriderRegistry()

registry.registerRoute('post-list', 'Browse all blog posts')
registry.registerRoute('post-detail', 'Read a single blog post')

const createPostAction = defineAction<{ title: string; body: string }, { postId: string }>({
  id: 'posts.create',
  name: 'Create post',
  description: 'Create a new blog post',
  input: {
    properties: {
      title: { type: 'string', description: 'Post title' },
      body: { type: 'string', description: 'Post body markdown' },
    },
    required: ['title', 'body'],
  },
  output: {
    properties: {
      postId: { type: 'string', description: 'Created post id' },
    },
    required: ['postId'],
  },
})

const viewPostConnection = defineConnection({
  id: 'post-list.to-post-detail',
  from: 'post-list',
  to: 'post-detail',
  relation: 'view',
  description: 'Open a post from the list',
  params: {
    postId: 'The id of the post to open',
  },
})

registry.registerAction('post-list', createPostAction)
registry.registerConnection(viewPostConnection)

const striderMap = generateStriderMap(registry)
```

## Conceptual output

`generateStriderMap(registry)` returns JSON shaped like:

```json
{
  "version": "0.1.0",
  "generatedAt": "2026-01-01T00:00:00.000Z",
  "routes": [
    {
      "routeId": "post-list",
      "description": "Browse all blog posts",
      "actions": [
        {
          "id": "posts.create",
          "name": "Create post",
          "description": "Create a new blog post"
        }
      ],
      "connections": [
        {
          "id": "post-list.to-post-detail",
          "from": "post-list",
          "to": "post-detail",
          "relation": "view"
        }
      ]
    }
  ],
  "actionIndex": {
    "posts.create": { "id": "posts.create" }
  },
  "connectionIndex": {
    "post-list.to-post-detail": { "id": "post-list.to-post-detail" }
  }
}
```

## Agent use case

Expose a map endpoint (or generate at runtime/build time), then let agents:

1. Query the map to discover the full traversable app surface.
2. Follow semantic route connections with known intent.
3. Execute structured actions with validated input/output contracts.

This turns your TanStack Router app into a predictable semantic interface for humans and AI systems.
