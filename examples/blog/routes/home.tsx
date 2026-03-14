import { Link } from '@tanstack/react-router'
import { useRegisteredWebMcpToolNames, useWebMcpAvailable } from '../webmcp'

export function Home() {
  const isAvailable = useWebMcpAvailable()
  const tools = useRegisteredWebMcpToolNames()

  return (
    <main className="container">
      <div className="card">
        <h1>Strider WebMCP Demo</h1>
        <p className="muted">
          A minimal TanStack Router app that registers route-local WebMCP tools so agents can
          navigate and mutate state.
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
            <p className="muted">
              If unavailable, follow the WebMCP spec + Chrome guide you linked to enable the
              experimental API in your browser.
            </p>
          </div>

          <div className="card subtle">
            <h2>Registered Tools</h2>
            {tools.length === 0 ? (
              <p className="muted">No tools registered yet. Navigate into the app routes.</p>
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
          <Link to="/posts" className="button primary">
            Open Posts
          </Link>
        </div>
      </div>
    </main>
  )
}

