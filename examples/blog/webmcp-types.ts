export {}

type JsonSchema = Record<string, unknown>

declare global {
  interface ModelContextClient {
    requestUserInteraction?: (callback: () => unknown | Promise<unknown>) => Promise<unknown>
  }

  interface ModelContextTool {
    name: string
    description: string
    inputSchema: JsonSchema
    annotations?: {
      readOnlyHint?: boolean
    }
    execute: (args: unknown, client?: ModelContextClient) => unknown | Promise<unknown>
  }

  interface ModelContext {
    registerTool: (tool: ModelContextTool) => void
    unregisterTool: (toolName: string) => void
  }

  interface Navigator {
    modelContext?: ModelContext
  }
}

