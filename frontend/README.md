# folios-web

Next.js 16 frontend for harashish.in, with Sherdil the chat mascot.

## Run
```bash
npm install
npm run dev        # http://localhost:3000
```
Without `NEXT_PUBLIC_API_URL` the chat runs in **mock mode** (canned answers). To use the backend, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:8080`.

## Layout
| Path | What |
|---|---|
| `src/app/page.tsx` | Home page |
| `src/components/chat/ChatWidget.tsx` | Floating chat: messages, suggestions, streaming |
| `src/components/sherdil/` | Sherdil sprite component (`idle` = resting loop / `thinking` / `answering`) |
| `src/lib/chat.ts` | SSE client for `POST /api/chat`, plus the mock |
| `public/mascot/` | Sprite sheets (192px frames) cut from the Masko clips "Resting" and "Think then answer" |

## Chat API contract
`POST {NEXT_PUBLIC_API_URL}/api/chat` with `{ "message": string, "history": [{ "role", "content" }] }`, answered as `text/event-stream`:

| Event | Data | Meaning |
|---|---|---|
| `token` | `{"text": "..."}` | Next piece of the answer |
| `tired` | `{"text": "..."}` | Daily limit hit; the whole reply, no model call |
| `error` | `{"text": "..."}` | Something failed; shown as is |
| `done` | `{}` | End of the reply |

HTTP 429 is shown as a "slow down" message.

## Note
CSS Modules don't work with the Tailwind turbopack loader in `next.config.ts` (it treats every `*.css` as global), so component styles use plain global class names.
