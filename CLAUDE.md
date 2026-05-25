# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (http://localhost:3000)
npm run build      # Production build
npm run lint       # ESLint
npm run db:push    # Apply Prisma schema changes to SQLite
npm run db:studio  # Open Prisma Studio (DB browser)
```

## Architecture

**Next.js 16 App Router** + **Tailwind CSS** + **NextAuth.js** + **Prisma + SQLite**

Private two-person dashboard. Authentication uses a hardcoded two-user credentials list in `src/lib/auth.ts` — no registration flow. Credentials are read from `.env.local`.

```
src/app/
  page.tsx                    # Dashboard home (grid of tool blocks)
  login/page.tsx              # Login page
  tools/
    accounting/page.tsx       # 記帳 tool (client component, full featured)
    todo/page.tsx             # 待辦清單 (placeholder)
    calendar/page.tsx         # 共同行事曆 (placeholder)
    wishlist/page.tsx         # 願望清單 (placeholder)
  api/
    auth/[...nextauth]/       # NextAuth handler
    transactions/             # GET (by month) + POST
    transactions/[id]/        # DELETE

src/lib/
  auth.ts       # NextAuth config + hardcoded user list
  prisma.ts     # Singleton Prisma client

src/components/
  SessionProvider.tsx   # Client wrapper for next-auth
  SignOutButton.tsx      # Client sign-out button
```

## Key Patterns

- **Auth guard**: `getServerSession(authOptions)` at the top of every server page; client pages use `useSession` + `useEffect` redirect.
- **API auth**: every API route calls `getServerSession` and returns 401 if unauthenticated.
- **DB**: SQLite at `prisma/dev.db`. Schema is in `prisma/schema.prisma`. Run `npm run db:push` after schema changes.
- **User identity in records**: `createdBy` field stores `session.user.name` (set in `USER1_NAME` / `USER2_NAME` env vars).

## Environment Variables (`.env.local`)

```
DATABASE_URL=file:./prisma/dev.db
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
USER1_NAME / USER1_EMAIL / USER1_PASSWORD
USER2_NAME / USER2_EMAIL / USER2_PASSWORD
```
