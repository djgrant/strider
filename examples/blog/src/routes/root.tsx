import { createRootRoute } from '@tanstack/react-router'
import { BlogAppShell } from '../app-shell'

export const rootRoute = createRootRoute({
  component: BlogAppShell,
})

