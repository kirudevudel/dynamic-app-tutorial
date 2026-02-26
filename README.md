# Poetry Share

A simple poetry sharing website built with Next.js, Tailwind CSS, and InstantDB.

## Features

- **Magic code authentication** — Sign up and log in with your email (no passwords).
- **Post poems** — Logged-in users can post poems with a title and body.
- **Home feed** — All poems from all users, newest first, with author display names.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   The app uses InstantDB with the App ID in `.env.local`:

   ```
   NEXT_PUBLIC_INSTANT_APP_ID=ca4b0dcc-5a7d-4f5d-8ba8-6a3837fb19e3
   ```

3. **Push schema to InstantDB**

   So your InstantDB app has the `profiles` and `poems` entities and links:

   - Log in to the [InstantDB dashboard](https://www.instantdb.com/dash) and select your app, or
   - From the project root, run:
     ```bash
     npx instant-cli login
     npx instant-cli push
     ```
   - Use the schema in `instant.schema.ts` (the CLI can push it, or you can copy it into the dashboard schema editor).

4. **Enable Magic Code auth**

   In the [InstantDB dashboard](https://www.instantdb.com/dash) for your app, open Auth / Authentication and enable **Magic Code** so users can sign in with email codes.

5. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Troubleshooting

### "Unauthorized" error

This usually means InstantDB is rejecting requests because **Magic Code auth is not enabled** for your app, or the **schema hasn’t been pushed** yet.

1. **Enable Magic Code**
   - Go to [InstantDB Dashboard](https://www.instantdb.com/dash).
   - Open your app (App ID: `ca4b0dcc-5a7d-4f5d-8ba8-6a3837fb19e3`).
   - Open **Auth** (or **Authentication**) in the sidebar.
   - Turn on **Magic Code** so the app can send and verify email codes.

2. **Push the schema**
   - In the same app in the dashboard, open **Schema** / **Explorer** and add the `profiles` and `poems` entities and their links (see `instant.schema.ts`), or run:
     ```bash
     npx instant-cli login
     npx instant-cli push
     ```

3. **Check App ID**
   - Ensure `.env.local` has the correct `NEXT_PUBLIC_INSTANT_APP_ID` and restart `npm run dev` after changing it.

## Project structure

- `src/app/page.tsx` — Main UI: auth gate, login (email + code), profile setup, poem list, compose form.
- `src/app/layout.tsx` — Root layout.
- `src/lib/db.ts` — InstantDB client init.
- `instant.schema.ts` — InstantDB schema (entities and links).
- `instant.perms.ts` — Optional permissions (can be pushed later with `npx instant-cli push perms`).
