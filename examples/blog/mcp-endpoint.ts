import { generateStriderMap, toMcpResource } from '../../src/index'
import { registry } from './strider'

// Serve at /.well-known/mcp or /api/mcp
export function getMcpResource() {
  const map = generateStriderMap(registry)
  return toMcpResource(map)
}
