import { generateStriderMap, toMcpResource } from '../../src/index'
import { router } from './src/router'

const map = generateStriderMap(router)
const mcp = toMcpResource(map)

if (map.routes.length === 0) {
  throw new Error('Expected decorated routes to produce a non-empty Strider map.')
}

if (mcp.schema !== '1.0') {
  throw new Error(`Expected MCP schema 1.0, got "${mcp.schema}".`)
}

console.log(
  JSON.stringify(
    {
      routes: map.routes.length,
      actions: Object.keys(map.actionIndex).length,
      connections: Object.keys(map.connectionIndex).length,
      mcpRoutes: mcp.routes.length,
    },
    null,
    2
  )
)

