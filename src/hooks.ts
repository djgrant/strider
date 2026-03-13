import { useMutation, type UseMutationResult } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import type { ZodTypeAny, z } from 'zod'
import type { ActionDefinition, ConnectionDefinition } from './types.js'

// useAction — wraps the action's handler in useMutation. Types flow from the action definition.
export function useAction<TInput extends ZodTypeAny, TOutput extends ZodTypeAny>(
  action: ActionDefinition<TInput, TOutput>
): UseMutationResult<z.infer<TOutput>, Error, z.infer<TInput>> {
  return useMutation({
    mutationKey: [action.id],
    mutationFn: action.handler,
  })
}

// useConnection — returns a typed navigate fn and href string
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
  const params = args[0] as Record<string, string> | undefined

  return {
    href: buildHref(connection.to, params),
    navigate: () => {
      void navigate({
        to: connection.to,
        ...(params ? { params } : {}),
      })
    },
  }
}

function buildHref(to: string, params?: Record<string, string>): string {
  if (!params) {
    return `/${to}`
  }

  return Object.entries(params).reduce(
    (acc, [key, value]) => acc.replace(`:${key}`, value),
    `/${to}`
  )
}
