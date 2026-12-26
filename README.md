# My Loader

1. Push this folder to a GitHub repo.
2. Vercel: Add New Project, import the repo, preset "Other", no build command.
3. In the project, add an Upstash Redis database (Storage / Marketplace) and connect it.
4. Add env var ADMIN_PASSWORD (long and random).
5. Redeploy, open your domain, paste a script, generate.

Use your production domain. Preview URLs may require a Vercel login, which breaks HttpGet.
