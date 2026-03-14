import { useNavigate } from '@tanstack/react-router'
import type { ZodTypeAny, z } from 'zod'
import type { ConnectionDefinition } from './types.js'

export function useConnection<TParams extends ZodTypeAny>(
  connection: ConnectionDefinition<TParams>,
  ...args: [params: z.infer<TParams>]
): { navigate: () => void; href: string }
export function useConnection(
  connection: ConnectionDefinition<ZodTypeAny>
): { navigate: () => void; href: string }
export function useConnection<TParams extends ZodTypeAny>(
  connection: ConnectionDefinition<TParams>,
  ...args: [params: z.infer<TParams>] | []
): { navigate: () => void; href: string } {
  const navigate = useNavigate()
  const params = args[0] as Record<string, string | number | boolean> | undefined
  const href = resolveConnectionHref(connection, params)

  return {
    href,
    navigate: () => {
      void navigate({
        to: href,
      })
    },
  }
}

export function resolveConnectionHref(
  connection: Pick<ConnectionDefinition, 'to' | 'toPath'>,
  params?: Record<string, string | number | boolean>
): string {
  return buildHref(connection.toPath ?? connection.to, params)
}

function buildHref(to: string, params?: Record<string, string | number | boolean>): string {
  const normalizedPath = to.startsWith('/') ? to : `/${to}`

  if (!params) {
    return normalizedPath
  }

  return Object.entries(params).reduce(
    (acc, [key, value]) =>
      acc.replaceAll(`:${key}`, encodeURIComponent(String(value))).replaceAll(
        `$${key}`,
        encodeURIComponent(String(value))
      ),
    normalizedPath
  )
}
