# BriefReady

Freelancers lose time and money to vague client messages. BriefReady takes the
client's first message and turns it into a structured brief — every
requirement labeled **Confirmed**, **Unclear**, or **To be confirmed**, with
the exact quote it came from. It never presents an AI guess as a fact: every
quote is verified against the original text in code before it's shown, vague
wording is never marked Confirmed, and anything the client didn't say stays
"To be confirmed" instead of being invented.

## How it works

1. **Paste** the client's first message into the Studio.
2. Personal details (phone numbers, emails) are **masked in the browser**
   before anything is sent anywhere.
3. An LLM (Groq, `openai/gpt-oss-120b`) classifies the message against a fixed
   checklist — what's being built, pages, features, content, style, deadline,
   budget, revisions, hosting, definition of done, and who approves.
4. Every quote the model returns is **re-verified in code** against the actual
   message. Unverifiable quotes are discarded rather than trusted. Vague/
   hedged wording (and open-ended phrases like "...and the usual things") is
   demoted to Unclear even if the model marked it Confirmed. Contradictions
   demote both sides to Unclear. Nothing the client said is silently dropped —
   anything not covered by a category surfaces under "Other notes".
5. If the AI call fails or the input isn't a real project request at all, a
   deterministic rule-based fallback (or a plain "no project request was
   found" notice) takes over instead of fabricating a brief.
6. The freelancer gets an editable checklist, a prioritized list of questions
   to ask the client, a detail score with a "ready to quote" gate, and a
   private price-guide calculator — copyable as plain text for an email or
   proposal.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Zod + Vitest, with a
react-three-fiber/drei/postprocessing scene and Framer Motion/GSAP/Lenis for
the homepage. Deployed on Vercel.

## Getting started

```bash
npm install
cp .env.example .env   # fill in GROQ_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Studio lives at
`/studio`.

### Environment variables

| Variable       | Purpose                                      |
| -------------- | --------------------------------------------- |
| `GROQ_API_KEY` | Groq API key used for the analysis call       |
| `GROQ_MODEL`   | Model id (defaults to `openai/gpt-oss-120b`)  |

### Scripts

```bash
npm run dev      # dev server
npm run build    # production build
npm run lint     # eslint
npm test         # vitest
```

## Project layout

- `src/lib/` — the analysis pipeline: prompt, schema, quote verification,
  masking, scoring, and the rule-based fallback (all unit tested).
- `src/app/api/analyze/` — the API route gluing the pipeline together.
- `src/app/studio/` — the editable-brief UI.
- `src/components/story/` — the homepage's cube-companion scroll experience.
