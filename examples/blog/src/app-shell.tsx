import { Link, Outlet } from '@tanstack/react-router'
import {
  StriderWebMcp,
  useRegisteredWebMcpToolNames,
  useWebMcpAvailable,
} from '../../../src/index'

export function BlogAppShell() {
  const isAvailable = useWebMcpAvailable()
  const tools = useRegisteredWebMcpToolNames()

  return (
    <>
      <StriderWebMcp namespace="blog" />

      <header className="container">
        <div className="topbar">
          <div className="left">
            <Link to="/" className="brand">
              Strider
            </Link>
            <span className="muted">WebMCP + TanStack Router demo</span>
          </div>
          <div className="muted">
            WebMCP: {isAvailable ? <span className="status ok">On</span> : <span className="status warn">Off</span>}
            {tools.length > 0 ? <span className="muted"> · Tools: {tools.length}</span> : null}
          </div>
        </div>
      </header>

      <Outlet />
    </>
  )
}

