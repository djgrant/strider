import { createFileRoute, useRouter } from '@tanstack/react-router'
import { generateStriderMap, toMcpResource } from '../../../../src/index'
import { JsonPage } from '../components/JsonPage'

export const Route = createFileRoute('/__strider/mcp')({
  component: McpResourceRoute,
})

function McpResourceRoute() {
  const router = useRouter()
  const resource = toMcpResource(generateStriderMap(router))
  return <JsonPage title="MCP Resource" data={resource} />
}

