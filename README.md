This is a [Next.js](https://nextjs.org) project for a teacher-only feedback tool. It uses synthetic data until Canvas, IT, and privacy approvals are confirmed.

## Canvas access modes

Copy `.env.example` to `.env.local` for local development. The default `CANVAS_AUTH_MODE=mock` uses synthetic teacher accounts and the local mock API.

- `GET /api/v1/courses?enrollment_type=teacher&page=1&per_page=10` returns the authenticated teacher's courses, including completed enrollments, with Canvas-style pagination links.
- `GET /api/v1/courses/{course_id}/assignments?page=1&per_page=10` returns assignments only when the course belongs to that teacher.
- `getRecentTeacherAssignments()` in `src/lib/canvas/server.ts` aggregates the teacher's assignments and sorts by `updated_at` (falling back to `created_at`).

`CANVAS_AUTH_MODE=personal` skips login and uses the server-only `CANVAS_ACCESS_TOKEN` for a single local operator. Keep the app on localhost; this mode is rejected in production.

`CANVAS_AUTH_MODE=oauth` uses Canvas OAuth2. Configure `API_URL` to the Canvas origin and set `CANVAS_CLIENT_ID`, `CANVAS_CLIENT_SECRET`, and `CANVAS_REDIRECT_URI` from an approved Developer Key. OAuth sessions are currently held in process memory for local proof-of-concept use only; server restarts clear sessions, and production mode is rejected until persistent session storage and production access controls are implemented.

All Canvas API access stays server-side. The mock API is request-time and `no-store`; Canvas data is not fetched from Client Components. Do not use real student data or enable live Canvas access until the required Canvas, IT, and privacy approvals are confirmed. Never commit or share access tokens.

The overview caches course/favorite responses for five minutes and assignment-list responses for two minutes in a per-process memory cache scoped by Canvas origin and a one-way hash of the current access token. “Opnieuw inladen” bypasses that cache and refreshes both datasets; opening a course still rechecks the teacher course list. This cache is lost on server restart and is not shared across instances, so it is only suitable for the local proof of concept. Use a user-isolated persistent store before a multi-instance pilot.

## Next.js

This project uses Next.js. For local development, run:

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
