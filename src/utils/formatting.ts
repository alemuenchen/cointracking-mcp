/**
 * Formats a JSON-serializable value as a pretty-printed text block for MCP
 * tool responses. Keeps output deterministic and readable.
 */
export function formatJson(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

/**
 * Wraps a text payload in the MCP tool content shape.
 */
export function textResult(text: string, isError = false) {
  return {
    content: [{ type: "text" as const, text }],
    isError,
  };
}
