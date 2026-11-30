# NextCRM docs

Source of [docs.nextcrm.app](https://docs.nextcrm.app), built with [Fumadocs](https://fumadocs.dev) on Next.js.

```bash
cd apps/docs
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
```

Pages live in `content/docs/` as MDX, one folder per audience (`users/`, `admins/`, `developers/`). Each folder's `meta.json` sets the sidebar order.

**Vercel (multi-service):** This app is the `docs` service in the repo-root `vercel.json`. Assign **`docs.nextcrm.app`** (or your docs hostname) to the **docs** service in the Vercel project. The CRM `app` service uses a `DOCS_URL` binding for server-side calls only. Set `NEXT_PUBLIC_DOCS_SITE_URL` on the docs service to that public docs URL.

The site can also deploy from its own `Dockerfile` in this folder (build context `apps/docs`).
