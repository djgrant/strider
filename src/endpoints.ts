import type { AnyRouter } from '@tanstack/react-router'
import { generateStriderMap } from './map.js'
import { toMcpResource } from './mcp.js'

export function createMcpResourceResponse(
  router: AnyRouter
): { status: number; headers: Record<string, string>; body: string } {
  const map = generateStriderMap(router)
  const resource = toMcpResource(map)

  return {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(resource, null, 2),
  }
}

