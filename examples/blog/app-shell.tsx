import { Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { setNavigate } from './navigation'
import { BlogWebMcpGlobals, useRegisteredWebMcpToolNames, useWebMcpAvailable } from './webmcp'

export function BlogAppShell() {
  const navigate = useNavigate()
  const isAvailable = useWebMcpAvailable()
  const tools = useRegisteredWebMcpToolNames()

  useEffect(() => {
    setNavigate(navigate)
    return () => setNavigate(null)
  }, [navigate])

  return (
    <>
      <BlogWebMcpGlobals />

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
