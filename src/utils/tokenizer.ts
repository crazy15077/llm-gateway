/**
 * Simple token estimation for request budgeting.
 * Uses the ~4 chars per token heuristic for English text.
 * For production, swap with tiktoken or similar.
 */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

export function estimateMessagesTokens(messages: Array<{ role: string; content: string }>): number {
  let total = 0;
  for (const msg of messages) {
    total += 4; // role overhead
    total += estimateTokens(msg.content);
  }
  return total;
}

export function fitsContextWindow(
  messages: Array<{ role: string; content: string }>,
  maxTokens: number,
  contextWindow: number
): boolean {
  const estimated = estimateMessagesTokens(messages) + maxTokens;
  return estimated <= contextWindow;
}
