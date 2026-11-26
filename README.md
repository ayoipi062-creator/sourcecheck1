# SourceCheck

SourceCheck is a research assistant for verifying academic and public sources. It combines source discovery, citation checking, citation generation, project organization, and AI-assisted summaries.

> User projects and saved sources are stored locally in the browser. Supabase is used for shared search/cache data and AI usage limits.

## Features

- Search and verify academic sources
- Check citations by DOI, title, or URL
- Generate APA, MLA, Chicago, Harvard, and Vancouver citations
- Save verified sources to local research projects
- Summarize source metadata with Google Gemini
- Use light and dark themes

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Supabase Edge Functions
- Supabase PostgreSQL
- Google Gemini

## Prerequisites

- Node.js 20 or later
- npm
- A Supabase project
- A Google Gemini API key for AI summaries
- Optional: a CORE API key for additional academic search results

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file:

```bash
cp .env.example .env
```

3. Fill in the required values in `.env`.

4. Start the development server:

```bash
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

## Environment Variables

### Frontend variables

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

These values identify the Supabase project and are safe for use in the browser as public client configuration.

### Supabase Edge Function secrets

Set these with the Supabase CLI or in the Supabase dashboard:

```bash
supabase secrets set SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
supabase secrets set CORE_API_KEY=YOUR_CORE_API_KEY
```

`SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security and must only be stored as a server-side Edge Function secret. Never place it in Vite environment variables or browser code.

`CORE_API_KEY` is optional. `GEMINI_API_KEY` is required for AI summaries.

## Supabase Setup

1. Install and authenticate the Supabase CLI:

```bash
npm install --global supabase
supabase login
supabase link --project-ref YOUR_PROJECT_ID
```

2. Apply database migrations:

```bash
supabase db push
```

This creates the `source_cache` and `ai_usage` tables and their RLS policies.

3. Set Edge Function secrets:

```bash
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
supabase secrets set CORE_API_KEY=YOUR_CORE_API_KEY
```

Supabase normally provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to deployed functions automatically.

4. Deploy all functions:

```bash
supabase functions deploy ai-summary --no-verify-jwt
supabase functions deploy check-reference --no-verify-jwt
supabase functions deploy search-sources --no-verify-jwt
```

## npm Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |

## Project Structure

```text
src/
├── components/   # Reusable UI components
├── lib/          # API, storage, citation, and type helpers
├── screens/      # Application screens
├── App.tsx       # App shell and navigation
└── main.tsx      # Application entry point

supabase/
├── functions/    # Search, verification, and AI Edge Functions
├── migrations/   # PostgreSQL migrations
└── config.toml   # Supabase Edge Function configuration
```

## Data and Privacy

- Projects, saved sources, notes, and summaries are stored in `localStorage`.
- Clearing browser storage removes local research data.
- Source search and verification results may be cached in Supabase for seven days.
- AI usage is limited per anonymous browser-generated device ID.
- The device ID is not linked to a name, account, or personal profile.

## Deployment

Build the frontend with:

```bash
npm run build
```

The generated `dist/` directory can be hosted by Vite-compatible static hosting providers. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment.

For SPA routing to work, configure the host to rewrite all routes to `index.html`.

Deploy the Supabase functions and migrations separately from the frontend.

## Security Notes

- Do not commit `.env` or real API keys.
- Never expose the Supabase service-role key to browser code.
- Rotate keys if they are committed or exposed.
- Edge Functions currently have JWT verification disabled in `supabase/config.toml`; keep abuse prevention and usage limits in mind before public deployment.

## License

Add a license before publishing or distributing this project.
