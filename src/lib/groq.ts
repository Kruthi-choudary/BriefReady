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
