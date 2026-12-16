# Claude Instructions

## General
- Treat this file as the primary instruction source in every conversation; follow it by default.
- Modify this file only when an update is necessary and I explicitly give permission. Never update it on your own.
- Do not create any `.md`, `.txt`, or other documentation/information files unless I explicitly ask.
- Use as few tokens as possible. Respond quickly and keep answers concise.

## Git
- **During work**: commit changes locally only — do NOT push unless told.
- When I say **"good"**: review changes, commit any uncommitted work, then **push** to the current branch. If nothing to push, say so.
- End every commit message with: `Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>`
- Never commit `.env` or `.env.local`. Always commit `.env.example` and `.env.local.example`.

## Next.js 16 (App Router)
- `useSearchParams()`, `useParams()`, and `usePathname()` in Client Components **must** be inside `<Suspense>`.
- Pattern: rename the page component to `XxxContent`, move all hook logic into it, then `export default function XxxPage() { return <Suspense><XxxContent /></Suspense>; }`.
- Apply this to every new page that uses these hooks — do not wait for a build failure.

## Vercel Deployment
- **Frontend** (Next.js): root directory = `frontend`, framework = Next.js.
- **Backend** (Express): root directory = `backend`. `vercel.json` must use `rewrites`, not `builds`+`functions` together.
- Express: `module.exports = app` at the bottom; wrap `app.listen()` in `if (process.env.NODE_ENV !== 'production')`.

## TypeScript
- Do not rely on DOM globals that may be absent in older TS lib versions (e.g. `SpeechRecognition`). Define minimal interfaces inline instead.
- Fix all TypeScript errors before committing — Vercel fails the build on type errors.

## Project Structure
- Frontend: `d:\Project\unilever\frontend` (Next.js 16, App Router, Tailwind, TypeScript)
- Backend: `d:\Project\unilever\backend` (Express, MongoDB, Node.js)
- Dynamic role data comes from `useRoles()` hook (`frontend/hooks/useRoles.ts`) — never hardcode roles/labels.
