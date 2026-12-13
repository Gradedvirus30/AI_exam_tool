# AI Exam Assistant

Madhav Mohan · Manipal Institute of Technology · Cyber Physical Systems

Upload a PDF with selectable text and use it to ask questions, write summaries and revision notes, generate quizzes, and make flashcards.

The React app extracts text and ranks passages in the browser. Notes stay in memory until the page reloads or another PDF is loaded. Only the passages selected for a study request are sent to the Vercel Function and Groq. The API key is available only to the function.

## Development

1. Run `npm ci` inside `frontend`.
2. Run `npm run dev` for the UI, or `npx vercel dev` for the UI and API together.
3. For generation, configure a server-side `GROQ_API_KEY`. Optionally override the default model (`openai/gpt-oss-20b`) with `GROQ_MODEL`.

## Vercel deployment

Use the existing Vercel project to retain its production URL. Set its Root Directory to `frontend` and Framework Preset to Vite. Add `GROQ_API_KEY` under Environment Variables for Production and Preview, then deploy this revision. PDF processing requires no hosted storage.

After deploying, load a sample PDF, generate a quiz from a topic in that sample, and check that the answer toggle works.
