import { createRoute, useRouter } from '@tanstack/react-router'
import { generateStriderMap, toMcpResource } from '../../../../src/index'
import { JsonPage } from '../pages/JsonPage'
import { rootRoute } from './root'

function StriderMapRouteComponent() {
  const router = useRouter()
  const map = generateStriderMap(router)
  return <JsonPage title="Strider Map" data={map} />
}

export const striderMapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/__strider/map',
  component: StriderMapRouteComponent,
})

function McpResourceRouteComponent() {
  const router = useRouter()
  const resource = toMcpResource(generateStriderMap(router))
  return <JsonPage title="MCP Resource" data={resource} />
}

export const mcpResourceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/__strider/mcp',
  component: McpResourceRouteComponent,
})

