import { Link } from '@tanstack/react-router'
import type { ConnectionDefinition } from '../../../../src/types'
import { useConnection } from '../../../../src/index'
import { useRegisteredWebMcpToolNames, useWebMcpAvailable } from '../../../../src/index'

export function HomePage({ connections }: { connections: { openPosts: ConnectionDefinition } }) {
  const isAvailable = useWebMcpAvailable()
  const tools = useRegisteredWebMcpToolNames()
  const openPosts = useConnection(connections.openPosts)

  return (
    <main className="container">
      <div className="card">
        <h1>Strider WebMCP Demo</h1>
        <p className="muted">
          A minimal TanStack Router app that decorates routes with Strider semantics and exposes them to WebMCP.
        </p>

        <div className="grid">
          <div className="card subtle">
            <h2>WebMCP Status</h2>
            <p>
              {isAvailable ? (
                <span className="status ok">Available</span>
              ) : (
                <span className="status warn">Unavailable</span>
              )}
            </p>
          </div>

          <div className="card subtle">
            <h2>Registered Tools</h2>
            {tools.length === 0 ? (
              <p className="muted">No tools registered yet.</p>
            ) : (
              <ul className="list">
                {tools.map((name) => (
                  <li key={name}>
                    <code>{name}</code>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="actions">
          <button type="button" className="button primary" onClick={openPosts.navigate}>
            Open Posts
          </button>
          <Link to="/__strider/map" className="button">
            Strider Map
          </Link>
          <Link to="/__strider/mcp" className="button">
            MCP Resource
          </Link>
        </div>
      </div>
    </main>
  )
}

