Netlify / Vercel Deployment

Quick options

- Netlify (fast): drag-and-drop the `inventory-system` folder to https://app.netlify.com/drop or connect your GitHub repo and select the folder as the publish root.
- Vercel (fast): import project from GitHub at https://vercel.com/new and select the repository; no build step required.

Netlify tips

1. If deploying via GitHub, connect the repo and set the publish directory to the repository root (or `inventory-system` if you push the folder as a subfolder).
2. Netlify will read `netlify.toml` so SPA routing works (redirects `/*` to `index.html`).
3. To set a custom domain (recommended: `inventory.yourschool.edu`):
   - In your DNS, add a CNAME for `inventory` pointing to the Netlify subdomain shown in the site dashboard (e.g. `your-site.netlify.app`).
   - In Netlify site Settings → Domain management → Add custom domain → enter `inventory.yourschool.edu` and verify.
   - Enable "Enforce HTTPS" after DNS verification.

Vercel tips

1. Vercel will use `vercel.json` to route all paths to `index.html` for SPA behavior.
2. After import, you can set a custom domain in the Vercel dashboard and follow their DNS instructions (CNAME to `cname.vercel-dns.com` or as provided).

Custom domain / DNS summary

- Subdomain (recommended): `inventory.yourschool.edu` → create a CNAME `inventory` → target = provider domain (Netlify/Vercel value).
- Root domain: requires A records or ALIAS/ANAME depending on your DNS provider — follow provider docs.

Optional: add a `CNAME` file at the repo root containing your custom domain (e.g. `inventory.yourschool.edu`) if you want GitHub Pages compatibility.

If you tell me which provider (Netlify or Vercel) and whether you want me to (a) create a `CNAME` file, (b) push these files to a GitHub repo, or (c) add a GitHub Action for one-click deploy, I can implement the next step for you.
