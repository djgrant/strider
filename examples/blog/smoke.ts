import assert from 'node:assert/strict'
import { getMcpResource } from './mcp-endpoint'
import { getStriderMapJson } from './strider-endpoint'

const mapResponse = getStriderMapJson()
const map = JSON.parse(mapResponse.body) as {
  routes: Array<{
    routeId: string
    actions: Array<{ id: string }>
    connections: Array<{ id: string }>
  }>
}

assert.equal(mapResponse.status, 200)
assert.ok(map.routes.find((route) => route.routeId === '/posts'))
assert.ok(map.routes.find((route) => route.routeId === '/posts/$postId'))
assert.ok(map.routes.some((route) => route.actions.some((action) => action.id === 'posts.publish')))
assert.ok(
  map.routes.some((route) =>
    route.connections.some((connection) => connection.id === 'post-list.to-post-detail')
  )
)

const resource = getMcpResource()
assert.equal(resource.schema, '1.0')
assert.ok(resource.routes.some((route) => route.id === '/posts/$postId'))
assert.ok(resource.routes.some((route) => route.actions.some((action) => action.id === 'posts.delete')))

console.log('blog example smoke test passed')
