// Owner: P4. Providers: "stub" for tests, "http" for any OpenAI-compatible chat API
// (Groq, Gemini's compatibility endpoint, OpenRouter, a local server…).
// "off" never calls anything (handled in index.ts).

import type { LlmConfig } from "./config";
import type { ChatMessage } from "./prompt";

export interface Provider {
  name: string; // shown in LlmReport.provider, e.g. "http:llama-3.3-70b-versatile"
  complete(messages: ChatMessage[]): Promise<string>;
}

export function stubProvider(reply: string | ((messages: ChatMessage[]) => string), name = "stub"): Provider {
  return { name, complete: async (messages) => (typeof reply === "function" ? reply(messages) : reply) };
}

export type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

export function httpProvider(cfg: LlmConfig, fetchImpl: FetchLike = fetch as unknown as FetchLike): Provider {
  if (!cfg.baseUrl || !cfg.model) throw new Error("LLM_BASE_URL and LLM_MODEL are required for LLM_PROVIDER=http");
  const url = `${cfg.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  return {
    name: `http:${cfg.model}`,
    async complete(messages) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
        const res = await fetchImpl(url, {
          method: "POST",
          headers,
          body: JSON.stringify({ model: cfg.model, messages, temperature: 0, response_format: { type: "json_object" } }),
          signal: controller.signal,
        });
        if (!res.ok) {
          // Provider error text helps diagnose (e.g. "model ... does not exist"); the key is never in it.
          let detail = "";
          try {
            const body = (await res.json()) as { error?: { message?: unknown } | string; message?: unknown };
            const msg = typeof body?.error === "string" ? body.error : body?.error?.message ?? body?.message;
            if (typeof msg === "string") detail = `: ${msg.replace(cfg.apiKey ?? "\u0000", "[key]").slice(0, 200)}`;
          } catch {
            /* body not JSON */
          }
          throw new Error(`LLM HTTP ${res.status}${detail}`);
        }
        const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        const content = data.choices?.[0]?.message?.content;
        if (typeof content !== "string" || !content.trim()) throw new Error("LLM returned no content");
        return content;
      } catch (err) {
        if (controller.signal.aborted) throw new Error(`LLM timed out after ${cfg.timeoutMs} ms`);
        throw err instanceof Error ? err : new Error(String(err));
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
