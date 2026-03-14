import type { ZodTypeAny } from 'zod'
import { zodToJsonSchema } from 'zod-to-json-schema'

const JSON_SCHEMA_DRAFT_07 = 'http://json-schema.org/draft-07/schema#'

function isVoidSchema(schema: ZodTypeAny): boolean {
  const schemaAsObject = schema as { _def?: { typeName?: string } }
  return schemaAsObject._def?.typeName === 'ZodVoid'
}

export function serializeZodSchema(schema: ZodTypeAny): Record<string, unknown> {
  if (isVoidSchema(schema)) {
    return {
      $schema: JSON_SCHEMA_DRAFT_07,
      type: 'object',
      properties: {},
      additionalProperties: false,
    }
  }

  return zodToJsonSchema(schema, {
    target: 'jsonSchema7',
    $refStrategy: 'none',
  }) as Record<string, unknown>
}
