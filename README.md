This is a [Next.js](https://nextjs.org) project for a teacher-only feedback tool. It uses synthetic data until Canvas, IT, and privacy approvals are confirmed.

## Canvas API mock

Copy `.env.example` to `.env.local` for local development. The mock API is available only outside production and accepts synthetic teacher tokens.

- `GET /api/v1/courses?enrollment_type=teacher&page=1&per_page=10` returns the authenticated teacher's courses, including completed enrollments, with Canvas-style pagination links.
- `GET /api/v1/courses/{course_id}/assignments?page=1&per_page=10` returns assignments only when the course belongs to that teacher.
- `getRecentTeacherAssignments()` in `src/lib/canvas/server.ts` aggregates the teacher's assignments and sorts by `updated_at` (falling back to `created_at`).

Use the server-only Canvas client from Server Components or other server code; do not fetch teacher data from Client Components. To connect to Canvas later, set `API_URL` to the Canvas instance origin and pass the current teacher's server-held access token. Changing the URL alone does not provide Canvas authentication.

The mock login and mock API do not implement real authentication. The app must not be considered teacher-restricted until Canvas sign-in and server-verified authorization are implemented.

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
