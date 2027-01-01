const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

export class GroqError extends Error {}

// Thin wrapper — no SDK dependency, just the OpenAI-compatible REST call.
// The key never leaves the server: this module is only ever imported from
// app/api routes.
export async function callGroqJson(
  systemPrompt: string,
  userPrompt: string,
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new GroqError("GROQ_API_KEY is not set on the server.");
  }
  const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

  const res = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
      // gpt-oss models spend tokens on hidden reasoning before the visible
      // JSON. Without these, a long/complex message could let the reasoning
      // phase eat the completion budget and truncate the JSON mid-object —
      // which parses "successfully" as valid-but-incomplete JSON (Groq's
      // JSON mode force-closes the object), so it fails Zod validation
      // rather than erroring outright. reasoning_format "hidden" keeps
      // reasoning out of the budget accounting for JSON mode, low effort
      // minimizes how much it does in the first place, and an explicit
      // max_completion_tokens leaves generous headroom for the full shape.
      reasoning_effort: "low",
      reasoning_format: "hidden",
      max_completion_tokens: 8192,
    }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new GroqError(`Groq API responded ${res.status}: ${body.slice(0, 300)}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new GroqError("Groq API returned an empty response.");
  }
  return content;
}
