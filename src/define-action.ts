import type { ZodTypeAny } from 'zod'
import type { ActionDefinition, FnHelper } from './types.js'

export function defineAction<
  TInput extends ZodTypeAny,
  TOutput extends ZodTypeAny,
  THookResult,
  TAgent = never,
>(definition: {
  id: string
  description: string
  annotations?: ActionDefinition<TInput, TOutput, THookResult, TAgent>['annotations']
  input: TInput
  output: TOutput
  hook: (fn: FnHelper<TInput>) => THookResult
  agent?: (hook: THookResult) => TAgent
}): ActionDefinition<TInput, TOutput, THookResult, TAgent> {
  // fn is the typed identity — injected into hook at call time
  const fn: FnHelper<TInput> = (cb) => cb

  return {
    id: definition.id,
    description: definition.description,
    ...(definition.annotations ? { annotations: definition.annotations } : {}),
    input: definition.input,
    output: definition.output,
    key: [definition.id] as const,
    use() {
      const hookResult = definition.hook(fn)

      if (definition.agent) {
        const agent = definition.agent(hookResult)
        return { ...(hookResult as object), agent } as unknown as [TAgent] extends [never]
          ? THookResult
          : THookResult & { agent: TAgent }
      }

      return hookResult as unknown as [TAgent] extends [never]
        ? THookResult
        : THookResult & { agent: TAgent }
    },
  }
}
