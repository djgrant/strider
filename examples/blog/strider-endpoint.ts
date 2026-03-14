import { generateStriderMap } from '../../src/index.js'
import { registry } from './strider'

// Wire this up to any server route: Express, Hono, TanStack Start, etc.
export function getStriderMapJson(): {
  status: number
  headers: Record<string, string>
  body: string
} {
  const map = generateStriderMap(registry)

  return {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(map, null, 2),
  }
}
