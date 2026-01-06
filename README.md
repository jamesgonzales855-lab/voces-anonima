````markdown
# Voces Anónimas — Deploy notes

This branch adds:
- Public feed for approved posts
- Submission forms for stories and advice
- Netlify Functions to accept submissions and to provide a public posts endpoint
- Admin endpoints to list pending posts and approve them
- SQL schema for a `posts` table

Recommended stack
- Hosting: Netlify (functions) or Vercel (adapt functions if needed)
- Database: Supabase (Postgres)

Environment variables (Netlify site settings / Vercel env):
- SUPABASE_URL -> https://xyz.supabase.co
- SUPABASE_ANON_KEY -> Supabase anon public key (read-only)
- SUPABASE_SERVICE_ROLE_KEY -> Supabase service_role key (server-only, used by functions)
- MODERATION -> "moderated" (default) or "auto" (auto-publish)
- ADMIN_KEY -> secret admin header value for protected admin endpoints

Setup steps (Netlify + Supabase)
1. Create a Supabase project and apply `db/schema.sql` to create the `posts` table.
2. In Supabase -> Authentication -> Policies: enable RLS and create a policy that allows `SELECT` only for `published = true` for anon role.
3. In Netlify, create a new site and connect the repo.
4. Add environment variables listed above in Netlify site settings. Ensure SUPABASE_SERVICE_ROLE_KEY is deployed only to server (Netlify functions) and not exposed to the client.
5. Deploy the site. The Netlify functions are under `netlify/functions/` and will be available at `/.netlify/functions/<name>`.
6. To moderate posts: call `/.netlify/functions/admin/list-pending` with header `x-admin-key: <ADMIN_KEY>` to list, and POST to `/.netlify/functions/admin/approve` with JSON `{ "id": <post id> }` and same header to approve.

Security notes
- Never expose SUPABASE_SERVICE_ROLE_KEY in client-side code or public repos.
- Consider adding rate-limiting / captcha to reduce spam.
- Do not log or store IP addresses or other PII. Encourage users not to post names or identifying details.

````
