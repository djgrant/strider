import { Outlet } from '@tanstack/react-router'
import { BlogWebMcpResources } from './webmcp'

export function BlogAppShell() {
  return (
    <>
      <BlogWebMcpResources />
      <Outlet />
    </>
  )
}
